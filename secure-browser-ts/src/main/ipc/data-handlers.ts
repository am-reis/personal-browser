import { ipcMain, session as electronSession, BrowserWindow } from 'electron';
import { isVaultInitialized, createVault, unlockVault, lockVault } from '../vault/vault-manager';
import { getBookmarks, setBookmarks } from '../data/bookmarks-repo';
import { getHistory, saveHistoryEntry, clearHistory } from '../data/history-repo';
import { getSession, setSession } from '../data/session-repo';
import { getSettings, setSettings } from '../data/settings-repo';
import { getShieldSettings, setShieldSettings } from '../data/shield-settings-repo';
import { getBlockedLog, clearBlockedLog } from '../blocking/blocked-log';
import { TRACKER_HOSTNAMES } from '../blocking/tracker-list';
import { showDownloadInFolder, openDownload, cancelDownload } from '../downloads';
import { getAllDecisions, saveDecision, removeDecision, clearDecisions } from '../data/permissions-repo';
import { getCacheSize, clearCache, clearAllSiteData, clearSiteData, listSiteDomains } from '../data/site-data-manager';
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

  // Per-site/per-permission management. Decisions are shared across all
  // windows (normal and incognito alike) - they express trust in a site,
  // not something tied to a browsing session.
  ipcMain.handle('permissions:getAll', () => getAllDecisions());
  ipcMain.handle('permissions:set', (_e, origin: string, permission: string, allowed: boolean) => {
    saveDecision(origin, permission, allowed);
    return { success: true };
  });
  ipcMain.handle('permissions:remove', (_e, origin: string, permission: string) => {
    removeDecision(origin, permission);
    return { success: true };
  });
  ipcMain.handle('permissions:clearAll', () => {
    clearDecisions();
    return { success: true };
  });

  // Cache/site-data management is scoped to the CALLING WINDOW'S OWN
  // session. Note: the host window's own webContents always uses the
  // default session regardless of incognito mode - only the <webview> tabs
  // get the incognito partition (via their `partition` attribute) - so we
  // can't infer this from event.sender.session. The renderer passes its
  // own partition name explicitly (state.ts already tracks it) instead.
  function resolveSession(partitionName?: string) {
    return partitionName ? electronSession.fromPartition(partitionName) : electronSession.defaultSession;
  }

  ipcMain.handle('siteData:getCacheSize', (_e, partitionName?: string) => getCacheSize(resolveSession(partitionName)));
  ipcMain.handle('siteData:clearCache', async (_e, partitionName?: string) => {
    await clearCache(resolveSession(partitionName));
    return { success: true };
  });
  ipcMain.handle('siteData:clearAll', async (_e, partitionName?: string) => {
    await clearAllSiteData(resolveSession(partitionName));
    return { success: true };
  });
  ipcMain.handle('siteData:clearForDomain', async (_e, domain: string, partitionName?: string) => {
    const sess = resolveSession(partitionName);
    await clearSiteData(`https://${domain}`, sess);
    await clearSiteData(`http://${domain}`, sess);
    return { success: true };
  });
  ipcMain.handle('siteData:listDomains', (_e, partitionName?: string) => listSiteDomains(resolveSession(partitionName)));

  // Custom window controls (frame: false means Electron draws none of
  // this for us - see #window-controls in index.html).
  ipcMain.on('window:minimize', (event) => {
    BrowserWindow.fromWebContents(event.sender)?.minimize();
  });
  ipcMain.on('window:toggleMaximize', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender);
    if (!win) return;
    if (win.isMaximized()) win.unmaximize();
    else win.maximize();
  });
  ipcMain.on('window:close', (event) => {
    BrowserWindow.fromWebContents(event.sender)?.close();
  });
}
