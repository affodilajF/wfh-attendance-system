import { ErrorCode } from './error-codes';

export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

const JPEG_SIGNATURE = [0xff, 0xd8, 0xff];
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const COMPRESS_SCALES = [1, 0.75, 0.5];
const COMPRESS_QUALITIES = [0.9, 0.8, 0.7, 0.6];

export type PhotoErrorCode = typeof ErrorCode.INVALID_IMAGE | typeof ErrorCode.PHOTO_TOO_LARGE;
export type PhotoResult = { ok: true; blob: Blob } | { ok: false; code: PhotoErrorCode };

function startsWith(bytes: Uint8Array, signature: number[]): boolean {
  return signature.every((byte, i) => bytes[i] === byte);
}

export function detectImageType(bytes: Uint8Array): 'jpeg' | 'png' | null {
  if (startsWith(bytes, JPEG_SIGNATURE)) return 'jpeg';
  if (startsWith(bytes, PNG_SIGNATURE)) return 'png';
  return null;
}

async function encodeJpeg(bitmap: ImageBitmap, scale: number, quality: number): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
}

export async function preparePhoto(file: Blob): Promise<PhotoResult> {
  const head = new Uint8Array(await file.slice(0, PNG_SIGNATURE.length).arrayBuffer());
  if (!detectImageType(head)) return { ok: false, code: ErrorCode.INVALID_IMAGE };
  if (file.size <= MAX_PHOTO_BYTES) return { ok: true, blob: file };

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return { ok: false, code: ErrorCode.INVALID_IMAGE };
  }

  try {
    for (const scale of COMPRESS_SCALES) {
      for (const quality of COMPRESS_QUALITIES) {
        const blob = await encodeJpeg(bitmap, scale, quality);
        if (blob && blob.size <= MAX_PHOTO_BYTES) return { ok: true, blob };
      }
    }
    return { ok: false, code: ErrorCode.PHOTO_TOO_LARGE };
  } finally {
    bitmap.close();
  }
}
