import { clipboard, nativeImage } from 'electron';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { ClipItem } from '../shared/types';
import { hashText, hashImageBuf, markIgnoreNext } from './clipboard-watcher';

/**
 * Write the chosen item to the system clipboard.
 * Marks the resulting hash as "ignore next" so the watcher doesn't re-capture it.
 */
export function writeItemToClipboard(item: ClipItem): void {
  if (item.type === 'text' && item.text != null) {
    markIgnoreNext(hashText(item.text));
    clipboard.writeText(item.text);
  } else if (item.type === 'image' && item.imagePath) {
    const buf = readFileSync(item.imagePath);
    markIgnoreNext(hashImageBuf(buf));
    const img = nativeImage.createFromBuffer(buf);
    clipboard.writeImage(img);
  }
}

/**
 * Simulate a paste keystroke (Cmd+V on macOS, Ctrl+V elsewhere)
 * targeted at whichever app currently has focus.
 *
 * macOS: AppleScript via `osascript`. Requires Accessibility permission.
 * Windows: PowerShell SendKeys.
 * Linux: xdotool (must be installed by user).
 */
export function simulatePaste(): void {
  if (process.platform === 'darwin') {
    spawn('osascript', [
      '-e',
      'tell application "System Events" to keystroke "v" using command down',
    ]);
  } else if (process.platform === 'win32') {
    spawn('powershell.exe', [
      '-NoProfile',
      '-Command',
      "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('^v')",
    ]);
  } else {
    spawn('xdotool', ['key', '--clearmodifiers', 'ctrl+v']);
  }
}
