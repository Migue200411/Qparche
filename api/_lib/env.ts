import crypto from 'node:crypto';
import type { IncomingMessage } from 'node:http';

export interface VercelNodeRequest extends IncomingMessage {
  body?: unknown;
}

export function cleanEnvValue(value: string | undefined): string {
  if (!value) return '';
  let cleaned = value.trim();
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  return cleaned;
}

export function parsePositiveIntEnv(
  envName: string,
  fallback: number,
  min: number,
  max: number
): number {
  const raw = cleanEnvValue(process.env[envName]);
  if (!raw) return fallback;
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
    return fallback;
  }
  return parsed;
}

export function getDefaultBusinessId(): string {
  return cleanEnvValue(process.env.DEFAULT_BUSINESS_ID) || 'qparche';
}

export function hashAnonymousId(rawValue: string, namespace: string): string {
  const salt = cleanEnvValue(process.env.RATE_LIMIT_SALT) || 'qparche-actinexo-salt';
  return crypto
    .createHash('sha256')
    .update(`${salt}:${namespace}:${rawValue}`)
    .digest('hex')
    .slice(0, 24);
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_RE.test(value.trim());
}

export function sanitizeText(input: string): string {
  return input
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getClientIp(
  rawHeaders: Record<string, string | string[] | undefined>,
  fallbackIp?: string
): string {
  const xff = rawHeaders['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  if (Array.isArray(xff) && xff[0]) {
    return xff[0].split(',')[0].trim();
  }
  const realIp = rawHeaders['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return fallbackIp || 'unknown';
}

export function getVisitorFingerprint(
  rawHeaders: Record<string, string | string[] | undefined>,
  fallbackIp?: string
): string {
  const ip = getClientIp(rawHeaders, fallbackIp);
  const uaRaw = rawHeaders['user-agent'];
  const ua = (Array.isArray(uaRaw) ? uaRaw[0] : uaRaw || '').slice(0, 120);
  return hashAnonymousId(`${ip}|${ua}`, 'visitor');
}

export function getColombiaDateKey(date = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Bogota',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date);
}

export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  timeoutCode = 'OPERATION_TIMEOUT'
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error(timeoutCode));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function readJsonBody(
  req: VercelNodeRequest,
  maxBytes = 32 * 1024
): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body, 'utf8') > maxBytes) {
        throw new Error('PAYLOAD_TOO_LARGE');
      }
      return req.body.trim() ? JSON.parse(req.body) : {};
    }
    if (Buffer.isBuffer(req.body)) {
      if (req.body.length > maxBytes) {
        throw new Error('PAYLOAD_TOO_LARGE');
      }
      const text = req.body.toString('utf8').trim();
      return text ? JSON.parse(text) : {};
    }
    return req.body;
  }

  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;

    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      raw += chunk.toString('utf8');
    });

    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });

    req.on('error', reject);
  });
}

export function isOriginAllowed(
  rawHeaders: Record<string, string | string[] | undefined>
): boolean {
  const allowedOriginsEnv = cleanEnvValue(process.env.ALLOWED_ORIGINS);
  if (!allowedOriginsEnv) return true;

  const originHeader =
    typeof rawHeaders.origin === 'string' ? rawHeaders.origin.trim() : '';
  if (!originHeader) return true;

  const allowedList = allowedOriginsEnv
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  if (allowedList.length === 0) return true;
  return allowedList.includes(originHeader);
}
