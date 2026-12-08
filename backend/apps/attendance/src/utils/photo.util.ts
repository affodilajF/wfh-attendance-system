import { mkdirSync } from 'fs';
import { unlink, writeFile } from 'fs/promises';
import { randomUUID } from 'crypto';
import { join } from 'path';

export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

export function detectImageExt(buf: Buffer): 'jpg' | 'png' | null {
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (buf.length >= 8 && png.every((b, i) => buf[i] === b)) return 'png';
  return null;
}

export function uploadDir(): string {
  const dir = process.env.UPLOAD_DIR ?? './uploads';
  mkdirSync(dir, { recursive: true });
  return dir;
}

export async function savePhoto(buf: Buffer, ext: string): Promise<string> {
  const path = join(uploadDir(), `${randomUUID()}.${ext}`);
  await writeFile(path, buf);
  return path;
}

export async function deletePhoto(path: string): Promise<void> {
  await unlink(path).catch(() => undefined);
}
