import { app, ipcMain, BrowserWindow } from 'electron';
import log from 'electron-log/node';
import { applyPrivacySwitches } from './privacy-switches';
import { registerWebviewPreload, createLockWindow, createMainWindow } from './window-manager';
import { registerIpcHandlers } from './ipc/data-handlers';
import { isUnlocked, lockVault } from './vault/vault-manager';
import { registerWebviewContextMenu } from './webview-context-menu';
import { registerPermissionHandler } from './permissions';
import { registerDownloadHandler } from './downloads';

log.info('Application starting...');

applyPrivacySwitches();
registerWebviewPreload();
registerWebviewContextMenu();
registerIpcHandlers();

let lockWindow: BrowserWindow | null = null;
let mainWindow: BrowserWindow | null = null;

app.whenReady().then(() => {
  registerPermissionHandler();
  registerDownloadHandler(() => mainWindow);
  lockWindow = createLockWindow();
});

// Sent by the lock screen once vault:create or vault:unlock succeeds.
ipcMain.on('app:unlocked', () => {
  if (!isUnlocked()) return; // ignore spoofed/duplicate events

  mainWindow = createMainWindow();

  if (lockWindow) {
    lockWindow.close();
    lockWindow = null;
  }
});

// Sent by the main window's "Lock Browser" action.
ipcMain.on('app:lock-requested', () => {
  lockVault();

  if (mainWindow) {
    mainWindow.close();
    mainWindow = null;
  }

  lockWindow = createLockWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

process.on('uncaughtException', (error) => {
  log.error('Uncaught exception: ', error);
});
