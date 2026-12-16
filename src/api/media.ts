/**
 * Turns a photo picked on this device (a temporary blob: URL) into a compact
 * JPEG data URL the server can store. Large photos are scaled down so posts
 * stay quick to load on phones.
 */
const MAX_EDGE = 1600;
const QUALITY = 0.82;

export class MediaError extends Error {}

export async function toStorableImage(url: string): Promise<string> {
  if (!url) return url;
  if (/^https:\/\//i.test(url) || /^\/(assets|src)\//.test(url)) return url;
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(url) && url.length < 2_000_000) return url;
  if (!url.startsWith('blob:') && !url.startsWith('data:image/')) {
    throw new MediaError('That image link cannot be used. Pick a photo from your device or use an https link.');
  }

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new MediaError('That photo could not be read. Try a JPEG or PNG.'));
    el.src = url;
  });
  const scale = Math.min(1, MAX_EDGE / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new MediaError('Your browser could not prepare this photo.');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const data = canvas.toDataURL('image/jpeg', QUALITY);
  if (data.length > 2_900_000) throw new MediaError('That photo is too large. Try a smaller one.');
  return data;
}

/** Videos need file storage; only links to hosted videos can be saved for now. */
export function toStorableVideo(url: string): string {
  if (/^https:\/\//i.test(url) || /^\/(assets|src)\//.test(url)) return url;
  throw new MediaError('Uploading video files is not available yet. Paste a link to a hosted video (https) instead.');
}
