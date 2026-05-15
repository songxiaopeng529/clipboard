import { app, NativeImage } from 'electron';
import { mkdirSync, writeFileSync, existsSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';

function imagesDir(): string {
  const dir = join(app.getPath('userData'), 'images');
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  return dir;
}

export function saveImage(image: NativeImage, id: string): string {
  const buf = image.toPNG();
  const filePath = join(imagesDir(), `${id}.png`);
  writeFileSync(filePath, buf);
  return filePath;
}

export function deleteImage(filePath: string | undefined): void {
  if (!filePath) return;
  try {
    if (existsSync(filePath)) unlinkSync(filePath);
  } catch {
    /* ignore */
  }
}

/** Build a small dataURL thumbnail (max 100px) for fast list rendering. */
export function makeThumbnail(image: NativeImage, max = 100): string {
  const { width, height } = image.getSize();
  if (width === 0 || height === 0) return '';
  const ratio = Math.min(max / width, max / height, 1);
  const w = Math.max(1, Math.round(width * ratio));
  const h = Math.max(1, Math.round(height * ratio));
  const resized = image.resize({ width: w, height: h, quality: 'good' });
  return resized.toDataURL();
}
