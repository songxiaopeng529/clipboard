export type ClipItemType = 'text' | 'image';

export interface ClipItem {
  id: string;
  type: ClipItemType;
  text?: string;
  imagePath?: string;
  preview?: string; // small dataURL thumbnail for fast list render
  hash: string;
  createdAt: number;
  lastUsedAt: number;
  useCount: number;
  pinned: boolean;
}

export interface Settings {
  pasteShortcut: string;
  maxItems: number;
  watchInterval: number;
}

export const DEFAULT_SETTINGS: Settings = {
  pasteShortcut: 'CommandOrControl+Shift+V',
  maxItems: 200,
  watchInterval: 250,
};

export const IPC = {
  list: 'clip:list',
  pick: 'clip:pick',
  remove: 'clip:remove',
  togglePin: 'clip:togglePin',
  clear: 'clip:clear',
  hide: 'window:hide',
  getSettings: 'settings:get',
  setSettings: 'settings:set',
  itemsChanged: 'clip:itemsChanged',
} as const;

export type ApiContract = {
  list: () => Promise<ClipItem[]>;
  pick: (id: string) => Promise<void>;
  remove: (id: string) => Promise<void>;
  togglePin: (id: string) => Promise<void>;
  clear: () => Promise<void>;
  hide: () => Promise<void>;
  getSettings: () => Promise<Settings>;
  setSettings: (s: Partial<Settings>) => Promise<Settings>;
  onItemsChanged: (cb: () => void) => () => void;
};
