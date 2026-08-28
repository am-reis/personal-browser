import { contextBridge, ipcRenderer } from 'electron';
import { BookmarkEntry, HistoryEntry } from '../shared/types';

contextBridge.exposeInMainWorld('dataAPI', {
  getBookmarks: (): Promise<BookmarkEntry[]> => ipcRenderer.invoke('data:getBookmarks'),
  setBookmarks: (bookmarks: BookmarkEntry[]): Promise<{ success: boolean }> =>
    ipcRenderer.invoke('data:setBookmarks', bookmarks),

  getHistory: (): Promise<HistoryEntry[]> => ipcRenderer.invoke('data:getHistory'),
  saveHistoryEntry: (url: string, title: string): Promise<{ success: boolean }> =>
    ipcRenderer.invoke('data:saveHistoryEntry', url, title),
  clearHistory: (): Promise<{ success: boolean }> => ipcRenderer.invoke('data:clearHistory'),

  lockVault: (): Promise<{ success: boolean }> => ipcRenderer.invoke('vault:lock'),
  requestLock: (): void => ipcRenderer.send('app:lock-requested')
});
