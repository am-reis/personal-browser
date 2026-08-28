import { ipcMain } from 'electron';
import { isVaultInitialized, createVault, unlockVault, lockVault } from '../vault/vault-manager';
import { getBookmarks, setBookmarks } from '../data/bookmarks-repo';
import { getHistory, saveHistoryEntry, clearHistory } from '../data/history-repo';
import { BookmarkEntry } from '../../shared/types';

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
}
