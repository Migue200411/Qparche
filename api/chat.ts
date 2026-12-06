import type { IncomingMessage, ServerResponse } from 'node:http';
import { processChatRequest } from '../server/chatService';

const MAX_BODY_BYTES = 32 * 1024;

interface VercelNodeRequest extends IncomingMessage {
  body?: unknown;
}

function readJsonBody(req: VercelNodeRequest): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      return Promise.resolve(JSON.parse(req.body));
    }
    return Promise.resolve(req.body);
  }

  return new Promise((resolve, reject) => {
    let raw = '';
    let size = 0;

    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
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

export default async function handler(
  req: VercelNodeRequest,
  res: ServerResponse
): Promise<void> {
  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : '';
    if (message === 'PAYLOAD_TOO_LARGE') {
      res.writeHead(413, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'La solicitud excede el tamaño máximo permitido (32 KB).' }));
      return;
    }
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'JSON inválido en la solicitud.' }));
    return;
  }

  const result = await processChatRequest({
    method: req.method || 'GET',
    body,
    headers: req.headers,
    remoteAddress: req.socket?.remoteAddress,
  });

  res.writeHead(result.status, result.headers);
  res.end(JSON.stringify(result.body));
}
