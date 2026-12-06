import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

export interface RateLimitRule {
  name: string;
  windowSeconds: number;
  maxRequests: number;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAtEpochSec: number;
  retryAfterSec: number;
  store: 'upstash-redis' | 'local-file' | 'misconfigured';
  error?: string;
}

const RULES: RateLimitRule[] = [
  { name: 'burst', windowSeconds: 60, maxRequests: 8 },
  { name: 'quarter_hour', windowSeconds: 15 * 60, maxRequests: 25 },
  { name: 'daily', windowSeconds: 24 * 60 * 60, maxRequests: 100 },
];

function getRedisCredentials(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';

  if (url && token) {
    return { url: url.replace(/\/+$/, ''), token };
  }
  return null;
}

function hashIdentifier(rawId: string): string {
  const salt = process.env.RATE_LIMIT_SALT || 'qparche-rate-limit';
  return crypto
    .createHash('sha256')
    .update(`${salt}:${rawId}`)
    .digest('hex')
    .slice(0, 24);
}

async function checkUpstashRedis(
  clientKey: string,
  redis: { url: string; token: string }
): Promise<RateLimitResult> {
  const nowSec = Math.floor(Date.now() / 1000);
  const commands: Array<[string, ...Array<string | number>]> = [];

  for (const rule of RULES) {
    const bucket = Math.floor(nowSec / rule.windowSeconds);
    const key = `qp:rl:${rule.name}:${clientKey}:${bucket}`;
    commands.push(['INCR', key]);
    commands.push(['EXPIRE', key, rule.windowSeconds + 10]);
  }

  const response = await fetch(`${redis.url}/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${redis.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(commands),
  });

  if (!response.ok) {
    throw new Error(`Redis REST error: ${response.status}`);
  }

  const results = (await response.json()) as Array<{ result?: number; error?: string }>;
  let mostRestrictiveRemaining = Infinity;
  let primaryLimit = RULES[1].maxRequests;
  let primaryReset = (Math.floor(nowSec / RULES[1].windowSeconds) + 1) * RULES[1].windowSeconds;

  for (let i = 0; i < RULES.length; i++) {
    const rule = RULES[i];
    const count = Number(results[i * 2]?.result ?? 0);
    const bucketEnd = (Math.floor(nowSec / rule.windowSeconds) + 1) * rule.windowSeconds;
    const remaining = Math.max(0, rule.maxRequests - count);

    if (count > rule.maxRequests) {
      return {
        allowed: false,
        limit: rule.maxRequests,
        remaining: 0,
        resetAtEpochSec: bucketEnd,
        retryAfterSec: Math.max(1, bucketEnd - nowSec),
        store: 'upstash-redis',
        error:
          'Has alcanzado temporalmente el límite de consultas al asistente. Espera un momento antes de intentar nuevamente.',
      };
    }

    if (remaining < mostRestrictiveRemaining) {
      mostRestrictiveRemaining = remaining;
      primaryLimit = rule.maxRequests;
      primaryReset = bucketEnd;
    }
  }

  return {
    allowed: true,
    limit: primaryLimit,
    remaining: Number.isFinite(mostRestrictiveRemaining) ? mostRestrictiveRemaining : 0,
    resetAtEpochSec: primaryReset,
    retryAfterSec: 0,
    store: 'upstash-redis',
  };
}

interface LocalBucketEntry {
  count: number;
  resetAtEpochSec: number;
}

const LOCAL_STORE_PATH = path.join(os.tmpdir(), 'qparche-chat-ratelimit.json');
let memoryFallback = new Map<string, LocalBucketEntry>();

async function checkLocalFileStore(clientKey: string): Promise<RateLimitResult> {
  const nowSec = Math.floor(Date.now() / 1000);
  let storeData: Record<string, LocalBucketEntry> = {};

  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, 'utf8');
    storeData = JSON.parse(raw) as Record<string, LocalBucketEntry>;
  } catch {
    for (const [k, v] of memoryFallback.entries()) {
      storeData[k] = v;
    }
  }

  // Prune expired buckets
  for (const key of Object.keys(storeData)) {
    if (storeData[key].resetAtEpochSec <= nowSec) {
      delete storeData[key];
    }
  }

  let mostRestrictiveRemaining = Infinity;
  let primaryLimit = RULES[1].maxRequests;
  let primaryReset = nowSec + RULES[1].windowSeconds;

  for (const rule of RULES) {
    const bucket = Math.floor(nowSec / rule.windowSeconds);
    const key = `${rule.name}:${clientKey}:${bucket}`;
    const bucketEnd = (bucket + 1) * rule.windowSeconds;

    const current = storeData[key] || { count: 0, resetAtEpochSec: bucketEnd };
    current.count += 1;
    storeData[key] = current;

    if (current.count > rule.maxRequests) {
      memoryFallback = new Map(Object.entries(storeData));
      try {
        await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(storeData), 'utf8');
      } catch {
        // Ignore filesystem write issues in read-only environments
      }
      return {
        allowed: false,
        limit: rule.maxRequests,
        remaining: 0,
        resetAtEpochSec: current.resetAtEpochSec,
        retryAfterSec: Math.max(1, current.resetAtEpochSec - nowSec),
        store: 'local-file',
        error:
          'Has alcanzado temporalmente el límite de consultas al asistente. Espera un momento antes de intentar nuevamente.',
      };
    }

    const remaining = Math.max(0, rule.maxRequests - current.count);
    if (remaining < mostRestrictiveRemaining) {
      mostRestrictiveRemaining = remaining;
      primaryLimit = rule.maxRequests;
      primaryReset = current.resetAtEpochSec;
    }
  }

  memoryFallback = new Map(Object.entries(storeData));
  try {
    await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(storeData), 'utf8');
  } catch {
    // Ignore filesystem write issues in read-only environments
  }

  return {
    allowed: true,
    limit: primaryLimit,
    remaining: Number.isFinite(mostRestrictiveRemaining) ? mostRestrictiveRemaining : 0,
    resetAtEpochSec: primaryReset,
    retryAfterSec: 0,
    store: 'local-file',
  };
}

export async function enforceRateLimit(rawIp: string): Promise<RateLimitResult> {
  const clientKey = hashIdentifier(rawIp || 'unknown');
  const redis = getRedisCredentials();

  if (redis) {
    try {
      return await checkUpstashRedis(clientKey, redis);
    } catch (err) {
      console.error('Persistent Redis rate limiter failed:', err);
      const allowFallback = process.env.ALLOW_IN_MEMORY_RATE_LIMIT === 'true';
      if (process.env.VERCEL_ENV === 'production' && !allowFallback) {
        return {
          allowed: false,
          limit: 0,
          remaining: 0,
          resetAtEpochSec: Math.floor(Date.now() / 1000) + 60,
          retryAfterSec: 60,
          store: 'misconfigured',
          error:
            'El servicio de límites persistentes no está disponible temporalmente. Intenta de nuevo en unos segundos.',
        };
      }
    }
  }

  const isVercelProd = process.env.VERCEL_ENV === 'production';
  const allowDevFallback = process.env.ALLOW_IN_MEMORY_RATE_LIMIT === 'true';

  if (isVercelProd && !allowDevFallback) {
    return {
      allowed: false,
      limit: 0,
      remaining: 0,
      resetAtEpochSec: Math.floor(Date.now() / 1000) + 60,
      retryAfterSec: 60,
      store: 'misconfigured',
      error:
        'Configura UPSTASH_REDIS_REST_URL y UPSTASH_REDIS_REST_TOKEN para habilitar límites persistentes en producción.',
    };
  }

  return checkLocalFileStore(clientKey);
}
