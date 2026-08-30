import { contextBridge, ipcRenderer } from 'electron';
import { BookmarkEntry, HistoryEntry, SessionTab, DownloadInfo } from '../shared/types';

contextBridge.exposeInMainWorld('dataAPI', {
  getBookmarks: (): Promise<BookmarkEntry[]> => ipcRenderer.invoke('data:getBookmarks'),
  setBookmarks: (bookmarks: BookmarkEntry[]): Promise<{ success: boolean }> =>
    ipcRenderer.invoke('data:setBookmarks', bookmarks),

  getHistory: (): Promise<HistoryEntry[]> => ipcRenderer.invoke('data:getHistory'),
  saveHistoryEntry: (url: string, title: string): Promise<{ success: boolean }> =>
    ipcRenderer.invoke('data:saveHistoryEntry', url, title),
  clearHistory: (): Promise<{ success: boolean }> => ipcRenderer.invoke('data:clearHistory'),

  getSession: (): Promise<SessionTab[]> => ipcRenderer.invoke('data:getSession'),
  setSession: (tabs: SessionTab[]): Promise<{ success: boolean }> =>
    ipcRenderer.invoke('data:setSession', tabs),

  showDownloadInFolder: (savePath: string): Promise<{ success: boolean }> =>
    ipcRenderer.invoke('downloads:showInFolder', savePath),
  openDownload: (savePath: string): Promise<{ success: boolean }> =>
    ipcRenderer.invoke('downloads:open', savePath),
  cancelDownload: (id: string): Promise<{ success: boolean }> =>
    ipcRenderer.invoke('downloads:cancel', id),
  onDownloadUpdate: (callback: (info: DownloadInfo) => void): void => {
    ipcRenderer.on('downloads:update', (_e, info: DownloadInfo) => callback(info));
  },

  onOpenLinkInNewTab: (callback: (url: string) => void): void => {
    ipcRenderer.on('webview:open-link-in-new-tab', (_e, url: string) => callback(url));
  },

  openIncognitoWindow: (): void => ipcRenderer.send('app:open-incognito-window'),
  onTrackerBlocked: (callback: (url: string) => void): void => {
    ipcRenderer.on('blocking:update', (_e, url: string) => callback(url));
  },

  lockVault: (): Promise<{ success: boolean }> => ipcRenderer.invoke('vault:lock'),
  requestLock: (): void => ipcRenderer.send('app:lock-requested')
});
