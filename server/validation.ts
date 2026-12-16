import { z } from 'zod';

const MAX_INLINE_IMAGE_CHARS = 3_000_000; // ~2.2 MB of image data once decoded

/**
 * Image references we accept: an https URL, an app-relative asset path, or an
 * inline base64 image (the app compresses uploads in the browser).
 * `data:` SVGs are refused because SVG can carry scripts.
 */
export const imageRef = z
  .string()
  .max(MAX_INLINE_IMAGE_CHARS, 'That image is too large. Try a smaller one.')
  .refine(
    (v) =>
      v === '' ||
      /^https:\/\/[^\s]+$/i.test(v) ||
      /^\/(assets|src)\/[\w./-]+$/.test(v) ||
      /^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(v),
    'Use a PNG, JPEG, WebP or GIF image.'
  );

export const videoRef = z
  .string()
  .max(2000)
  .refine((v) => /^https:\/\/[^\s]+$/i.test(v) || /^\/(assets|src)\/[\w./-]+$/.test(v), 'Use an https video link.');

export const idParam = z.string().regex(/^[A-Za-z0-9_-]{1,128}$/, 'Invalid id.');

export const cursorQuery = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(20),
  before: z.string().max(200).optional(),
});

/** Cursor = "<ISO time>|<id>" so pagination is stable when times tie. */
export function encodeCursor(createdAt: Date, id: string): string {
  return Buffer.from(`${new Date(createdAt).toISOString()}|${id}`).toString('base64url');
}

export function decodeCursor(cursor: string | undefined): { createdAt: string; id: string } | null {
  if (!cursor) return null;
  try {
    const [createdAt, id] = Buffer.from(cursor, 'base64url').toString('utf8').split('|');
    if (!createdAt || !id || Number.isNaN(Date.parse(createdAt))) return null;
    return { createdAt, id };
  } catch {
    return null;
  }
}
