import { randomBytes } from 'crypto';

export const KEY_REGEX = /^[a-zA-Z0-9-]{8,128}$/;

export const generateKey = (): string => randomBytes(16).toString('hex');

export const parseParams = (pattern: string): string[] =>
  [...pattern.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]);

export const buildUrl = (
  baseUrl: string,
  pattern: string,
  entity: Record<string, any>,
): string => {
  const path = pattern.replace(/\[([^\]]+)\]/g, (_match, field) => {
    const value = entity?.[field];
    if (value === undefined || value === null || value === '') {
      throw new Error(
        `Missing field "${field}" on entity ${entity?.documentId ?? entity?.id ?? '?'}`,
      );
    }
    return encodeURIComponent(String(value));
  });

  return `${baseUrl.replace(/\/+$/, '')}${path}`;
};
