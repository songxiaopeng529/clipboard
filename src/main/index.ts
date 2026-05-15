import { app, BrowserWindow } from 'electron';
import { createPickerWindow, getPickerWindow, togglePicker } from './window';
import { startClipboardWatcher, stopClipboardWatcher } from './clipboard-watcher';
import { registerShortcuts, unregisterAllShortcuts } from './shortcuts';
import { registerIpc } from './ipc';
import { getSettings } from './store';
import { createTray, destroyTray } from './tray';

// macOS: hide dock icon (we live in tray + popup)
if (process.platform === 'darwin') {
  app.dock?.hide();
}

app.whenReady().then(() => {
  registerIpc();
  createPickerWindow();
  createTray();
  startClipboardWatcher();

  const settings = getSettings();
  registerShortcuts(settings.pasteShortcut, () => togglePicker());

  // Re-create window on macOS reactivate (defensive)
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createPickerWindow();
  });
});

app.on('window-all-closed', () => {
  // Keep app running in background; only quit when user explicitly quits
});

app.on('will-quit', () => {
  unregisterAllShortcuts();
  stopClipboardWatcher();
  destroyTray();
});

// Single instance lock so two app launches don't race on globalShortcut
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const win = getPickerWindow();
    if (win) win.show();
  });
}
