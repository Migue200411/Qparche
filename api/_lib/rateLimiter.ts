import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { Redis } from '@upstash/redis';
import { cleanEnvValue, getColombiaDateKey, withTimeout } from './env.js';

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAtEpochSec: number;
  retryAfterSec: number;
  store: 'upstash-redis' | 'local-file' | 'misconfigured';
  limitType?: 'burst' | 'hourly_visitor' | 'daily_global' | 'concurrent' | 'misconfigured';
  diagCode?: string;
  error?: string;
}

interface LocalBucketEntry {
  count: number;
  resetAtEpochSec: number;
}

interface ResolvedRedisConfig {
  url: string;
  token: string;
  safeHost: string;
  source: 'upstash' | 'vercel-kv';
}

interface RedisDiagnostic {
  code:
    | 'RATE_LIMIT_MISSING_ENV'
    | 'RATE_LIMIT_INVALID_URL'
    | 'RATE_LIMIT_AUTH_FAILED'
    | 'RATE_LIMIT_TIMEOUT'
    | 'RATE_LIMIT_CONNECTION_FAILED'
    | 'RATE_LIMIT_UNAVAILABLE';
  reason: string;
  httpStatus?: number;
}

interface ResolveRedisResult {
  ok: boolean;
  config?: ResolvedRedisConfig;
  diag?: RedisDiagnostic;
}

const REDIS_TIMEOUT_MS = 4000;
const LOCAL_STORE_PATH = path.join(os.tmpdir(), 'qparche-chat-ratelimit-v2.json');
let memoryFallback = new Map<string, LocalBucketEntry>();
const localInflightLocks = new Set<string>();
let cachedRedisSignature = '';
let cachedRedisClient: Redis | null = null;

function logRateLimitDiag(payload: Record<string, unknown>): void {
  console.error('[QParche][RateLimit]', JSON.stringify(payload));
}

function resolveRedisConfig(): ResolveRedisResult {
  const upstashUrl = cleanEnvValue(process.env.UPSTASH_REDIS_REST_URL);
  const upstashToken = cleanEnvValue(process.env.UPSTASH_REDIS_REST_TOKEN);
  const kvUrl = cleanEnvValue(process.env.KV_REST_API_URL);
  const kvToken = cleanEnvValue(process.env.KV_REST_API_TOKEN);

  const hasUpstashPair = Boolean(upstashUrl && upstashToken);
  const hasKvPair = Boolean(kvUrl && kvToken);

  if (!hasUpstashPair && !hasKvPair) {
    logRateLimitDiag({
      event: 'redis_config_missing',
      vercelEnv: process.env.VERCEL_ENV || 'local',
      hasUpstashUrl: Boolean(upstashUrl),
      hasUpstashToken: Boolean(upstashToken),
      hasKvUrl: Boolean(kvUrl),
      hasKvToken: Boolean(kvToken),
    });
    return {
      ok: false,
      diag: {
        code: 'RATE_LIMIT_MISSING_ENV',
        reason: 'missing_credentials',
      },
    };
  }

  const rawUrl = hasUpstashPair ? upstashUrl : kvUrl;
  const token = hasUpstashPair ? upstashToken : kvToken;
  const source: 'upstash' | 'vercel-kv' = hasUpstashPair ? 'upstash' : 'vercel-kv';
  const normalizedUrl = rawUrl.replace(/\/+$/, '');

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(normalizedUrl);
  } catch {
    logRateLimitDiag({
      event: 'redis_invalid_url',
      source,
      vercelEnv: process.env.VERCEL_ENV || 'local',
      hasScheme: /^https?:\/\//i.test(normalizedUrl),
      length: normalizedUrl.length,
    });
    return {
      ok: false,
      diag: {
        code: 'RATE_LIMIT_INVALID_URL',
        reason: 'invalid_url_syntax',
      },
    };
  }

  const isProd = process.env.VERCEL_ENV === 'production';
  const validProtocol = isProd
    ? parsedUrl.protocol === 'https:'
    : parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:';

  if (!validProtocol || !parsedUrl.hostname) {
    logRateLimitDiag({
      event: 'redis_invalid_url_protocol',
      source,
      protocol: parsedUrl.protocol,
      hasHostname: Boolean(parsedUrl.hostname),
      vercelEnv: process.env.VERCEL_ENV || 'local',
    });
    return {
      ok: false,
      diag: {
        code: 'RATE_LIMIT_INVALID_URL',
        reason: 'invalid_url_protocol_or_host',
      },
    };
  }

  return {
    ok: true,
    config: {
      url: normalizedUrl,
      token,
      safeHost: parsedUrl.hostname,
      source,
    },
  };
}

function getRedisClient(config: ResolvedRedisConfig): Redis {
  const signature = `${config.url}::${crypto
    .createHash('sha256')
    .update(config.token)
    .digest('hex')
    .slice(0, 12)}`;

  if (!cachedRedisClient || cachedRedisSignature !== signature) {
    cachedRedisClient = new Redis({
      url: config.url,
      token: config.token,
      retry: {
        retries: 1,
        backoff: (retryCount) => retryCount * 100,
      },
    });
    cachedRedisSignature = signature;
  }

  return cachedRedisClient;
}

function classifyRedisError(err: unknown): RedisDiagnostic {
  const errObj = err as {
    name?: string;
    code?: string;
    status?: number;
    message?: string;
    cause?: { code?: string; message?: string };
  };
  const message = (errObj?.message || '').toLowerCase();
  const causeCode = (errObj?.cause?.code || errObj?.code || '').toUpperCase();
  const status = typeof errObj?.status === 'number' ? errObj.status : undefined;

  if (
    status === 401 ||
    status === 403 ||
    message.includes('unauthorized') ||
    message.includes('wrongpass') ||
    message.includes('noperm') ||
    message.includes('invalid token') ||
    message.includes('401') ||
    message.includes('403')
  ) {
    return {
      code: 'RATE_LIMIT_AUTH_FAILED',
      reason: 'auth_failed',
      httpStatus: status ?? (message.includes('403') || message.includes('noperm') ? 403 : 401),
    };
  }

  if (
    message.includes('rate_limit_timeout') ||
    errObj?.name === 'TimeoutError' ||
    errObj?.name === 'AbortError' ||
    causeCode === 'ETIMEDOUT'
  ) {
    return {
      code: 'RATE_LIMIT_TIMEOUT',
      reason: 'timeout',
    };
  }

  if (
    causeCode === 'ENOTFOUND' ||
    causeCode === 'ECONNREFUSED' ||
    causeCode === 'ECONNRESET' ||
    message.includes('fetch failed') ||
    message.includes('network')
  ) {
    return {
      code: 'RATE_LIMIT_CONNECTION_FAILED',
      reason: causeCode || 'network_error',
    };
  }

  return {
    code: 'RATE_LIMIT_UNAVAILABLE',
    reason: errObj?.name || 'unexpected_redis_error',
    httpStatus: status,
  };
}

export interface RateLimitPolicy {
  businessId: string;
  visitorHash: string;
  hourlyVisitorLimit: number;
  dailyGlobalLimit: number;
  burstMinuteLimit?: number;
}

async function checkUpstashRedis(
  policy: RateLimitPolicy,
  config: ResolvedRedisConfig
): Promise<RateLimitResult> {
  const nowSec = Math.floor(Date.now() / 1000);
  const redis = getRedisClient(config);

  const burstLimit = policy.burstMinuteLimit ?? Math.min(6, policy.hourlyVisitorLimit);
  const minuteBucket = Math.floor(nowSec / 60);
  const hourBucket = Math.floor(nowSec / 3600);
  const colombiaDay = getColombiaDateKey();

  const burstKey = `qp:rl:${policy.businessId}:burst:${policy.visitorHash}:${minuteBucket}`;
  const hourlyKey = `qp:rl:${policy.businessId}:hour:${policy.visitorHash}:${hourBucket}`;
  const globalDailyKey = `qp:rl:${policy.businessId}:global:${colombiaDay}`;

  const pipeline = redis.pipeline();
  pipeline.incr(burstKey);
  pipeline.expire(burstKey, 75);
  pipeline.incr(hourlyKey);
  pipeline.expire(hourlyKey, 3660);
  pipeline.incr(globalDailyKey);
  pipeline.expire(globalDailyKey, 90000);

  const results = await withTimeout(
    pipeline.exec<unknown[]>(),
    REDIS_TIMEOUT_MS,
    'RATE_LIMIT_TIMEOUT'
  );

  if (!Array.isArray(results) || results.length < 6) {
    throw new Error('REDIS_INVALID_PIPELINE_RESULT');
  }

  const burstCount = Number(results[0]);
  const hourlyCount = Number(results[2]);
  const globalDailyCount = Number(results[4]);

  if (
    !Number.isFinite(burstCount) ||
    !Number.isFinite(hourlyCount) ||
    !Number.isFinite(globalDailyCount)
  ) {
    throw new Error('REDIS_INVALID_COUNTER_VALUE');
  }

  const minuteEnd = (minuteBucket + 1) * 60;
  const hourEnd = (hourBucket + 1) * 3600;
  const dayEnd = nowSec + 3600;

  if (globalDailyCount > policy.dailyGlobalLimit) {
    return {
      allowed: false,
      limit: policy.dailyGlobalLimit,
      remaining: 0,
      resetAtEpochSec: dayEnd,
      retryAfterSec: 1800,
      store: 'upstash-redis',
      limitType: 'daily_global',
      error:
        'El asistente alcanzó su capacidad máxima diaria de consultas. Puedes continuar tu pedido directamente con un asesor por WhatsApp.',
    };
  }

  if (burstCount > burstLimit) {
    return {
      allowed: false,
      limit: burstLimit,
      remaining: 0,
      resetAtEpochSec: minuteEnd,
      retryAfterSec: Math.max(1, minuteEnd - nowSec),
      store: 'upstash-redis',
      limitType: 'burst',
      error:
        'Estás enviando consultas muy rápido. Espera unos segundos o continúa directamente por WhatsApp.',
    };
  }

  if (hourlyCount > policy.hourlyVisitorLimit) {
    return {
      allowed: false,
      limit: policy.hourlyVisitorLimit,
      remaining: 0,
      resetAtEpochSec: hourEnd,
      retryAfterSec: Math.max(1, hourEnd - nowSec),
      store: 'upstash-redis',
      limitType: 'hourly_visitor',
      error:
        'Has alcanzado el límite temporal de consultas al asistente. Puedes continuar ahora mismo por WhatsApp con un asesor.',
    };
  }

  const remainingHourly = Math.max(0, policy.hourlyVisitorLimit - hourlyCount);
  const remainingGlobal = Math.max(0, policy.dailyGlobalLimit - globalDailyCount);
  const effectiveRemaining = Math.min(remainingHourly, remainingGlobal);

  return {
    allowed: true,
    limit: policy.hourlyVisitorLimit,
    remaining: effectiveRemaining,
    resetAtEpochSec: hourEnd,
    retryAfterSec: 0,
    store: 'upstash-redis',
  };
}

async function checkLocalFileStore(policy: RateLimitPolicy): Promise<RateLimitResult> {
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

  for (const key of Object.keys(storeData)) {
    if (storeData[key].resetAtEpochSec <= nowSec) {
      delete storeData[key];
    }
  }

  const burstLimit = policy.burstMinuteLimit ?? Math.min(6, policy.hourlyVisitorLimit);
  const minuteBucket = Math.floor(nowSec / 60);
  const hourBucket = Math.floor(nowSec / 3600);
  const colombiaDay = getColombiaDateKey();

  const rules = [
    {
      key: `${policy.businessId}:global:${colombiaDay}`,
      max: policy.dailyGlobalLimit,
      reset: nowSec + 86400,
      type: 'daily_global' as const,
      error:
        'El asistente alcanzó su capacidad máxima diaria de consultas. Puedes continuar tu pedido directamente por WhatsApp.',
    },
    {
      key: `${policy.businessId}:burst:${policy.visitorHash}:${minuteBucket}`,
      max: burstLimit,
      reset: (minuteBucket + 1) * 60,
      type: 'burst' as const,
      error:
        'Estás enviando consultas muy rápido. Espera unos segundos o continúa directamente por WhatsApp.',
    },
    {
      key: `${policy.businessId}:hour:${policy.visitorHash}:${hourBucket}`,
      max: policy.hourlyVisitorLimit,
      reset: (hourBucket + 1) * 3600,
      type: 'hourly_visitor' as const,
      error:
        'Has alcanzado el límite temporal de consultas al asistente. Puedes continuar ahora mismo por WhatsApp con un asesor.',
    },
  ];

  for (const r of rules) {
    const cur = storeData[r.key] || { count: 0, resetAtEpochSec: r.reset };
    cur.count += 1;
    storeData[r.key] = cur;
  }

  memoryFallback = new Map(Object.entries(storeData));
  try {
    await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(storeData), 'utf8');
  } catch {
    // Ignore read-only fs errors locally
  }

  for (const r of rules) {
    const cur = storeData[r.key];
    if (cur.count > r.max) {
      return {
        allowed: false,
        limit: r.max,
        remaining: 0,
        resetAtEpochSec: cur.resetAtEpochSec,
        retryAfterSec: Math.max(1, cur.resetAtEpochSec - nowSec),
        store: 'local-file',
        limitType: r.type,
        error: r.error,
      };
    }
  }

  const hourlyRemaining = Math.max(
    0,
    policy.hourlyVisitorLimit - storeData[rules[2].key].count
  );
  const globalRemaining = Math.max(
    0,
    policy.dailyGlobalLimit - storeData[rules[0].key].count
  );

  return {
    allowed: true,
    limit: policy.hourlyVisitorLimit,
    remaining: Math.min(hourlyRemaining, globalRemaining),
    resetAtEpochSec: (hourBucket + 1) * 3600,
    retryAfterSec: 0,
    store: 'local-file',
  };
}

export async function enforceRateLimit(policy: RateLimitPolicy): Promise<RateLimitResult> {
  const isVercelProd = process.env.VERCEL_ENV === 'production';
  const resolved = resolveRedisConfig();

  if (!resolved.ok || !resolved.config) {
    const diagCode = resolved.diag?.code || 'RATE_LIMIT_MISSING_ENV';
    if (isVercelProd) {
      return {
        allowed: false,
        limit: 0,
        remaining: 0,
        resetAtEpochSec: Math.floor(Date.now() / 1000) + 60,
        retryAfterSec: 60,
        store: 'misconfigured',
        limitType: 'misconfigured',
        diagCode,
        error:
          'El servicio del asistente no está disponible temporalmente. Puedes escribirnos directamente por WhatsApp.',
      };
    }
    return checkLocalFileStore(policy);
  }

  try {
    return await checkUpstashRedis(policy, resolved.config);
  } catch (err) {
    const diag = classifyRedisError(err);
    logRateLimitDiag({
      event: 'redis_runtime_error',
      code: diag.code,
      reason: diag.reason,
      httpStatus: diag.httpStatus ?? null,
      source: resolved.config.source,
      redisHost: resolved.config.safeHost,
      vercelEnv: process.env.VERCEL_ENV || 'local',
    });

    if (isVercelProd) {
      return {
        allowed: false,
        limit: 0,
        remaining: 0,
        resetAtEpochSec: Math.floor(Date.now() / 1000) + 60,
        retryAfterSec: 60,
        store: 'misconfigured',
        limitType: 'misconfigured',
        diagCode: diag.code,
        error:
          'El servicio de control de consultas no respondió a tiempo. Puedes continuar tu pedido por WhatsApp.',
      };
    }
  }

  return checkLocalFileStore(policy);
}

export async function acquireConcurrentLock(
  businessId: string,
  visitorHash: string
): Promise<boolean> {
  const lockKey = `qp:rl:${businessId}:inflight:${visitorHash}`;
  const resolved = resolveRedisConfig();

  if (!resolved.ok || !resolved.config) {
    if (localInflightLocks.has(lockKey)) return false;
    localInflightLocks.add(lockKey);
    return true;
  }

  try {
    const redis = getRedisClient(resolved.config);
    const result = await withTimeout(
      redis.set(lockKey, '1', { nx: true, ex: 25 }),
      2000,
      'RATE_LIMIT_TIMEOUT'
    );
    return result === 'OK';
  } catch {
    // Allow if transient lock timeout after rate-limit already passed
    return true;
  }
}

export async function releaseConcurrentLock(
  businessId: string,
  visitorHash: string
): Promise<void> {
  const lockKey = `qp:rl:${businessId}:inflight:${visitorHash}`;
  localInflightLocks.delete(lockKey);

  const resolved = resolveRedisConfig();
  if (!resolved.ok || !resolved.config) return;

  try {
    const redis = getRedisClient(resolved.config);
    await withTimeout(redis.del(lockKey), 1500, 'RATE_LIMIT_TIMEOUT');
  } catch {
    // TTL of 25s guarantees automatic cleanup
  }
}
