import { Tray, Menu, app, nativeImage } from 'electron';
import { showPicker } from './window';
import { clearAll } from './store';
import { broadcastItemsChanged } from './ipc';

let tray: Tray | null = null;

/**
 * 16x16 black clipboard glyph PNG (template image — macOS will auto-invert
 * for dark menu bars). Generated from a simple SVG and base64-encoded.
 */
const ICON_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAABF0lEQVQ4y6WTPUoDQRTHfzNZN0GwsLCwsBALwUKsLLyAhVjYWHgBwQt4Ao9gYWFhYWFhYWFhYWFhYWGhWFhYWFhYWFiIRQQRQbKzj2L2I9nNEgUfDDPv//7zZt68Eb8Yxhi+BXDOQQih+s4555wzxhhjjFGqPgCcc845JUCpvjGmrS6lFFKqPqUEAPsVOOf2ATjnXAB8COD/AJSqe+9X0u/RWvuVgDFGCSGklM4555xzAhQAxlhrfQjgVwOl1IZSamKMUUopY4yIMUaEEKXqAGJrLcPhcEnVdXVdr1dKaayUEkBRLBZ/TwBA0zRUVRWAUgrnHEopYowxxhgxxoiqqgL4VQUAxhittQiBruvouo6maQAQQiCEoOu6gZ4pRIzxxw94DAQ8sRfEQwAAAABJRU5ErkJggg==';

export function createTray() {
  if (tray) return tray;
  // Empty NativeImage is fine on macOS when we set a title — system shows the title text.
  const icon = nativeImage.createFromDataURL(ICON_DATA_URL);
  if (process.platform === 'darwin') icon.setTemplateImage(true);
  tray = new Tray(icon);
  // Show a clipboard emoji in the menu bar so the user can always find it.
  if (process.platform === 'darwin') tray.setTitle('📋');
  tray.setToolTip('cliboard - 剪贴板管理器');

  const menu = Menu.buildFromTemplate([
    {
      label: '打开剪贴板历史',
      click: () => showPicker(),
    },
    { type: 'separator' },
    {
      label: '清空所有历史',
      click: () => {
        clearAll();
        broadcastItemsChanged();
      },
    },
    { type: 'separator' },
    {
      label: '退出 cliboard',
      click: () => {
        app.quit();
      },
    },
  ]);
  tray.setContextMenu(menu);
  tray.on('click', () => showPicker());
  return tray;
}

export function destroyTray() {
  tray?.destroy();
  tray = null;
}
