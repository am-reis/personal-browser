import { ipcMain } from 'electron';import { isVaultInitialized, createVault, unlockVault, lockVault } from '../vault/vault-manager';
import { getBookmarks, setBookmarks } from '../data/bookmarks-repo';
import { getHistory, saveHistoryEntry, clearHistory } from '../data/history-repo';
import { getSession, setSession } from '../data/session-repo';
import { getSettings, setSettings } from '../data/settings-repo';
import { getShieldSettings, setShieldSettings } from '../data/shield-settings-repo';
import { getBlockedLog, clearBlockedLog } from '../blocking/blocked-log';
import { TRACKER_HOSTNAMES } from '../blocking/tracker-list';
import { showDownloadInFolder, openDownload, cancelDownload } from '../downloads';
import { BookmarkEntry, SessionTab, BrowserSettings, ShieldSettings } from '../../shared/types';

export function registerIpcHandlers(): void {
  ipcMain.handle('vault:isInitialized', () => isVaultInitialized());

  ipcMain.handle('vault:create', async (_e, password: string) => {
    try {
      await createVault(password);
      return { success: true };
    } catch (err) {
      return { success: false, error: err instanceof Error ? err.message : String(err) };
    }
  });

  ipcMain.handle('vault:unlock', async (_e, password: string) => {
    try {
      const ok = await unlockVault(password);
      return { success: ok };
    } catch (err) {
      return { success: false, error: err instanceof Error ? err.message : String(err) };
    }
  });

  ipcMain.handle('vault:lock', () => {
    lockVault();
    return { success: true };
  });

  ipcMain.handle('data:getBookmarks', () => getBookmarks());
  ipcMain.handle('data:setBookmarks', (_e, bookmarks: BookmarkEntry[]) => {
    setBookmarks(bookmarks);
    return { success: true };
  });

  ipcMain.handle('data:getHistory', () => getHistory());
  ipcMain.handle('data:saveHistoryEntry', (_e, url: string, title: string) => {
    saveHistoryEntry(url, title);
    return { success: true };
  });
  ipcMain.handle('data:clearHistory', () => {
    clearHistory();
    return { success: true };
  });

  ipcMain.handle('data:getSession', () => getSession());
  ipcMain.handle('data:setSession', (_e, tabs: SessionTab[]) => {
    setSession(tabs);
    return { success: true };
  });

  ipcMain.handle('downloads:showInFolder', (_e, savePath: string) => {
    showDownloadInFolder(savePath);
    return { success: true };
  });
  ipcMain.handle('downloads:open', (_e, savePath: string) => {
    openDownload(savePath);
    return { success: true };
  });
  ipcMain.handle('downloads:cancel', (_e, id: string) => {
    cancelDownload(id);
    return { success: true };
  });

  ipcMain.handle('settings:get', () => getSettings());
  ipcMain.handle('settings:set', (_e, settings: BrowserSettings) => {
    setSettings(settings);
    return { success: true };
  });

  ipcMain.handle('shield:getSettings', () => getShieldSettings());
  ipcMain.handle('shield:setSettings', (_e, settings: ShieldSettings) => {
    setShieldSettings(settings);
    return { success: true };
  });
  ipcMain.handle('shield:getDefaultList', () => TRACKER_HOSTNAMES);
  ipcMain.handle('shield:getBlockedLog', () => getBlockedLog());
  ipcMain.handle('shield:clearBlockedLog', () => {
    clearBlockedLog();
    return { success: true };
  });

  // Synchronous on purpose: the webview preload needs this answer before
  // the page's own scripts run (it decides whether to inject the
  // fingerprint-spoofing script), so an async invoke would be too late.
  ipcMain.on('shield:getSpoofFingerprintSync', (event) => {
    event.returnValue = getShieldSettings().spoofFingerprint;
  });
}
