import { clipboard } from 'electron';
import { createHash } from 'node:crypto';
import { nanoid } from 'nanoid';
import { ClipItem } from '../shared/types';
import { addItem, getSettings } from './store';
import { saveImage, makeThumbnail } from './image-storage';
import { broadcastItemsChanged } from './ipc';

let timer: NodeJS.Timeout | null = null;
let lastHash = '';
/** Hash we just wrote ourselves; skip the next read so we don't double-record. */
let ignoreHash = '';

function sha1(input: Buffer | string): string {
  return createHash('sha1').update(input).digest('hex');
}

export function markIgnoreNext(hash: string) {
  ignoreHash = hash;
}

export function hashText(text: string): string {
  return sha1(text);
}

export function hashImageBuf(buf: Buffer): string {
  return sha1(buf);
}

function pollOnce() {
  // Image takes priority (some apps put both text and image on the clipboard).
  const image = clipboard.readImage();
  if (image && !image.isEmpty()) {
    const buf = image.toPNG();
    const hash = hashImageBuf(buf);
    if (hash !== lastHash && hash !== ignoreHash) {
      lastHash = hash;
      const id = nanoid();
      const imagePath = saveImage(image, id);
      const preview = makeThumbnail(image);
      const item: ClipItem = {
        id,
        type: 'image',
        imagePath,
        preview,
        hash,
        createdAt: Date.now(),
        lastUsedAt: Date.now(),
        useCount: 0,
        pinned: false,
      };
      addItem(item);
      broadcastItemsChanged();
    }
    return;
  }

  const text = clipboard.readText();
  if (text && text.length > 0) {
    const hash = hashText(text);
    if (hash !== lastHash && hash !== ignoreHash) {
      lastHash = hash;
      const item: ClipItem = {
        id: nanoid(),
        type: 'text',
        text,
        hash,
        createdAt: Date.now(),
        lastUsedAt: Date.now(),
        useCount: 0,
        pinned: false,
      };
      addItem(item);
      broadcastItemsChanged();
    }
  }
}

export function startClipboardWatcher() {
  if (timer) return;
  // Seed lastHash so we don't capture whatever was on the clipboard before launch.
  const initialImage = clipboard.readImage();
  if (initialImage && !initialImage.isEmpty()) {
    lastHash = hashImageBuf(initialImage.toPNG());
  } else {
    lastHash = hashText(clipboard.readText() || '');
  }
  const interval = getSettings().watchInterval;
  timer = setInterval(pollOnce, interval);
}

export function stopClipboardWatcher() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}

