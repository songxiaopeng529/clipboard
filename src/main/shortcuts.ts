import { globalShortcut } from 'electron';

let currentAccelerator: string | null = null;

export function registerShortcuts(accelerator: string, onPress: () => void): boolean {
  unregisterAllShortcuts();
  const ok = globalShortcut.register(accelerator, onPress);
  if (ok) currentAccelerator = accelerator;
  return ok;
}

export function unregisterAllShortcuts() {
  if (currentAccelerator) {
    globalShortcut.unregister(currentAccelerator);
    currentAccelerator = null;
  }
}
