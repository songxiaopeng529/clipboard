import Store from 'electron-store';
import { ClipItem, Settings, DEFAULT_SETTINGS } from '../shared/types';

interface Schema {
  items: ClipItem[];
  settings: Settings;
}

const store = new Store<Schema>({
  defaults: {
    items: [],
    settings: DEFAULT_SETTINGS,
  },
});

export function getItems(): ClipItem[] {
  return store.get('items');
}

export function setItems(items: ClipItem[]): void {
  store.set('items', items);
}

export function addItem(item: ClipItem): ClipItem[] {
  const items = getItems();
  // De-dup by hash: bump existing instead of duplicating.
  const existing = items.find((x) => x.hash === item.hash);
  if (existing) {
    existing.lastUsedAt = Date.now();
    setItems(items);
    return items;
  }
  items.unshift(item);
  // Trim to maxItems, keeping pinned items.
  const max = getSettings().maxItems;
  if (items.length > max) {
    const pinned = items.filter((x) => x.pinned);
    const rest = items.filter((x) => !x.pinned);
    rest.length = Math.max(0, max - pinned.length);
    setItems([...pinned, ...rest]);
    return [...pinned, ...rest];
  }
  setItems(items);
  return items;
}

export function removeItem(id: string): ClipItem[] {
  const items = getItems().filter((x) => x.id !== id);
  setItems(items);
  return items;
}

export function togglePin(id: string): ClipItem[] {
  const items = getItems();
  const it = items.find((x) => x.id === id);
  if (it) it.pinned = !it.pinned;
  setItems(items);
  return items;
}

export function bumpUsage(id: string): ClipItem[] {
  const items = getItems();
  const it = items.find((x) => x.id === id);
  if (it) {
    it.useCount += 1;
    it.lastUsedAt = Date.now();
  }
  setItems(items);
  return items;
}

export function clearAll(): void {
  setItems([]);
}

export function getSettings(): Settings {
  return store.get('settings');
}

export function setSettings(patch: Partial<Settings>): Settings {
  const next = { ...getSettings(), ...patch };
  store.set('settings', next);
  return next;
}
