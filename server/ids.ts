import crypto from 'node:crypto';

/** Prefixed, URL-safe random ids, e.g. `post_3f9a…`. */
export function newId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, '')}`;
}
