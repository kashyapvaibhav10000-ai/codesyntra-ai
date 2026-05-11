import { createHash } from 'crypto';

export function hashProjectContent(content: string): string {
  return createHash('sha256').update(content).digest('hex');
}

export function hashObject(obj: Record<string, unknown>): string {
  const normalized = JSON.stringify(obj, Object.keys(obj).sort());
  return createHash('sha256').update(normalized).digest('hex');
}
