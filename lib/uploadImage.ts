import { put } from '@vercel/blob';
import { randomUUID } from 'crypto';

const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8MB per photo
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

export async function uploadImage(file: File, folder: string): Promise<string> {
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw new Error(`Unsupported image type: ${file.type || 'unknown'}`);
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error(`Image "${file.name}" is too large (max 8MB)`);
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const blob = await put(`${folder}/${randomUUID()}.${ext}`, file, {
    access: 'public',
    addRandomSuffix: false,
  });
  return blob.url;
}
