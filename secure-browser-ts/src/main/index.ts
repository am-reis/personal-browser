import { app, ipcMain, BrowserWindow } from 'electron';
import log from 'electron-log/node';
import { applyPrivacySwitches } from './privacy-switches';
import {
  registerWebviewPreload,
  createLockWindow,
  createBrowserWindow,
  storeHandoffTabs,
  consumeHandoffTabs
} from './window-manager';
import { registerIpcHandlers } from './ipc/data-handlers';
import { isUnlocked, lockVault } from './vault/vault-manager';
import { registerWebviewContextMenu } from './webview-context-menu';
import { registerWebviewShortcutForwarding } from './webview-shortcuts';
import { SessionTab } from '../shared/types';

log.info('Application starting...');

applyPrivacySwitches();
registerWebviewPreload();
registerWebviewContextMenu();
registerWebviewShortcutForwarding();
registerIpcHandlers();

let lockWindow: BrowserWindow | null = null;
const openWindows = new Set<BrowserWindow>();

app.whenReady().then(() => {
  lockWindow = createLockWindow();
});

function trackWindow(win: BrowserWindow): void {
  openWindows.add(win);
  win.on('closed', () => openWindows.delete(win));
}

// Sent by the lock screen once vault:create or vault:unlock succeeds.
// Incognito is the default mode - a normal (tracked) window is the
// deliberate, explicit choice, opened via the "New Normal Window" action.
ipcMain.on('app:unlocked', () => {
  if (!isUnlocked()) return; // ignore spoofed/duplicate events

  const win = createBrowserWindow({ incognito: true });
  trackWindow(win);

  if (lockWindow) {
    lockWindow.close();
    lockWindow = null;
  }
});

// Sent by the main window's "Lock Browser" action.
ipcMain.on('app:lock-requested', () => {
  lockVault();

  openWindows.forEach(win => win.close());
  openWindows.clear();

  lockWindow = createLockWindow();
});

// Opens a fresh window in the given mode (no tab carryover) - the
// menu item / Ctrl+Shift+N action.
ipcMain.on('app:open-window', (_event, opts: { incognito: boolean }) => {
  if (!isUnlocked()) return;
  const win = createBrowserWindow({ incognito: opts.incognito });
  trackWindow(win);
});

// Switches the CALLING window's mode: opens a new window in the opposite
// mode carrying over the current tabs, then closes the calling window.
// Other open windows are untouched.
ipcMain.handle('app:switch-mode', (event, payload: { toIncognito: boolean; tabs: SessionTab[] }) => {
  if (!isUnlocked()) return { success: false };

  const token = storeHandoffTabs(payload.tabs);
  const newWin = createBrowserWindow({ incognito: payload.toIncognito, handoffToken: token });
  trackWindow(newWin);

  const currentWin = BrowserWindow.fromWebContents(event.sender);
  if (currentWin) currentWin.close();

  return { success: true };
});

ipcMain.handle('app:consumeHandoffTabs', (_event, token: string) => consumeHandoffTabs(token));

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

process.on('uncaughtException', (error) => {
  log.error('Uncaught exception: ', error);
});
