import { BrowserWindow, screen } from 'electron';
import { join } from 'node:path';

let pickerWindow: BrowserWindow | null = null;

const WIDTH = 520;
const HEIGHT = 420;

export function createPickerWindow(): BrowserWindow {
  pickerWindow = new BrowserWindow({
    width: WIDTH,
    height: HEIGHT,
    show: false,
    frame: false,
    transparent: true,
    resizable: false,
    movable: true,
    skipTaskbar: true,
    alwaysOnTop: true,
    fullscreenable: false,
    hasShadow: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  pickerWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  if (process.env['ELECTRON_RENDERER_URL']) {
    pickerWindow.loadURL(process.env['ELECTRON_RENDERER_URL']);
  } else {
    pickerWindow.loadFile(join(__dirname, '../renderer/index.html'));
  }

  // Hide on blur so the window disappears when user clicks elsewhere.
  pickerWindow.on('blur', () => {
    if (pickerWindow && !pickerWindow.webContents.isDevToolsOpened()) {
      pickerWindow.hide();
    }
  });

  pickerWindow.on('closed', () => {
    pickerWindow = null;
  });

  return pickerWindow;
}

export function getPickerWindow(): BrowserWindow | null {
  return pickerWindow;
}

/** Center the window on the display containing the cursor. */
function positionAtCursor(win: BrowserWindow) {
  const cursor = screen.getCursorScreenPoint();
  const display = screen.getDisplayNearestPoint(cursor);
  const { x, y, width, height } = display.workArea;
  const wx = Math.round(x + (width - WIDTH) / 2);
  const wy = Math.round(y + (height - HEIGHT) / 3);
  win.setBounds({ x: wx, y: wy, width: WIDTH, height: HEIGHT });
}

export function showPicker() {
  if (!pickerWindow) createPickerWindow();
  if (!pickerWindow) return;
  positionAtCursor(pickerWindow);
  pickerWindow.show();
  pickerWindow.focus();
}

export function hidePicker() {
  pickerWindow?.hide();
}

export function togglePicker() {
  if (!pickerWindow) {
    showPicker();
    return;
  }
  if (pickerWindow.isVisible()) hidePicker();
  else showPicker();
}
