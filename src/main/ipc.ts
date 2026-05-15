import { ipcMain, BrowserWindow } from 'electron';
import { IPC, ClipItem, Settings } from '../shared/types';
import {
  getItems,
  removeItem as removeItemStore,
  togglePin as togglePinStore,
  bumpUsage,
  clearAll,
  getSettings,
  setSettings as setSettingsStore,
} from './store';
import { deleteImage } from './image-storage';
import { hidePicker, getPickerWindow, togglePicker } from './window';
import { writeItemToClipboard, simulatePaste } from './paster';
import { registerShortcuts } from './shortcuts';

/** Sort by pinned first, then by frequency-weighted score with recency half-life. */
const HALF_LIFE_MS = 24 * 60 * 60 * 1000; // 24h

function score(item: ClipItem): number {
  const ageMs = Date.now() - item.lastUsedAt;
  const recency = Math.pow(0.5, ageMs / HALF_LIFE_MS);
  return item.useCount * 0.7 + recency * 0.3 * 10; // recency contributes up to ~3
}

export function sortedItems(): ClipItem[] {
  const items = [...getItems()];
  items.sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return score(b) - score(a);
  });
  return items;
}

export function broadcastItemsChanged() {
  const win = getPickerWindow();
  if (win && !win.isDestroyed()) {
    win.webContents.send(IPC.itemsChanged);
  }
}

export function registerIpc() {
  ipcMain.handle(IPC.list, () => sortedItems());

  ipcMain.handle(IPC.pick, (_e, id: string) => {
    const item = getItems().find((x) => x.id === id);
    if (!item) return;
    writeItemToClipboard(item);
    bumpUsage(id);
    hidePicker();
    // Give the OS a tick to restore focus to the previous app, then paste.
    setTimeout(simulatePaste, 80);
    broadcastItemsChanged();
  });

  ipcMain.handle(IPC.remove, (_e, id: string) => {
    const item = getItems().find((x) => x.id === id);
    if (item?.imagePath) deleteImage(item.imagePath);
    removeItemStore(id);
    broadcastItemsChanged();
  });

  ipcMain.handle(IPC.togglePin, (_e, id: string) => {
    togglePinStore(id);
    broadcastItemsChanged();
  });

  ipcMain.handle(IPC.clear, () => {
    for (const it of getItems()) deleteImage(it.imagePath);
    clearAll();
    broadcastItemsChanged();
  });

  ipcMain.handle(IPC.hide, () => hidePicker());

  ipcMain.handle(IPC.getSettings, () => getSettings());

  ipcMain.handle(IPC.setSettings, (_e, patch: Partial<Settings>) => {
    const prev = getSettings();
    const next = setSettingsStore(patch);
    if (patch.pasteShortcut && patch.pasteShortcut !== prev.pasteShortcut) {
      registerShortcuts(next.pasteShortcut, togglePicker);
    }
    return next;
  });
}

// Re-export used types for clarity (not strictly required)
export type { BrowserWindow };
