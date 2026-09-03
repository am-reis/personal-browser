import { contextBridge, ipcRenderer } from 'electron';
import {
  BookmarkEntry,
  HistoryEntry,
  SessionTab,
  DownloadInfo,
  BrowserSettings,
  ShieldSettings,
  BlockedLogEntry,
  PermissionDecision
} from '../shared/types';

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

  getSettings: (): Promise<BrowserSettings> => ipcRenderer.invoke('settings:get'),
  setSettings: (settings: BrowserSettings): Promise<{ success: boolean }> =>
    ipcRenderer.invoke('settings:set', settings),

  getShieldSettings: (): Promise<ShieldSettings> => ipcRenderer.invoke('shield:getSettings'),
  setShieldSettings: (settings: ShieldSettings): Promise<{ success: boolean }> =>
    ipcRenderer.invoke('shield:setSettings', settings),
  getShieldDefaultList: (): Promise<string[]> => ipcRenderer.invoke('shield:getDefaultList'),
  getBlockedLog: (): Promise<BlockedLogEntry[]> => ipcRenderer.invoke('shield:getBlockedLog'),
  clearBlockedLog: (): Promise<{ success: boolean }> => ipcRenderer.invoke('shield:clearBlockedLog'),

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

  onTrackerBlocked: (callback: (url: string) => void): void => {
    ipcRenderer.on('blocking:update', (_e, url: string) => callback(url));
  },

  onShortcutInput: (callback: (input: { key: string; control: boolean; meta: boolean; shift: boolean; alt: boolean }) => void): void => {
    ipcRenderer.on('shortcut:input', (_e, input) => callback(input));
  },

  openWindow: (incognito: boolean): void => ipcRenderer.send('app:open-window', { incognito }),
  switchMode: (toIncognito: boolean, tabs: SessionTab[]): Promise<{ success: boolean }> =>
    ipcRenderer.invoke('app:switch-mode', { toIncognito, tabs }),
  consumeHandoffTabs: (token: string): Promise<SessionTab[]> =>
    ipcRenderer.invoke('app:consumeHandoffTabs', token),

  lockVault: (): Promise<{ success: boolean }> => ipcRenderer.invoke('vault:lock'),
  requestLock: (): void => ipcRenderer.send('app:lock-requested'),

  getPermissionDecisions: (): Promise<PermissionDecision[]> => ipcRenderer.invoke('permissions:getAll'),
  setPermissionDecision: (origin: string, permission: string, allowed: boolean): Promise<{ success: boolean }> =>
    ipcRenderer.invoke('permissions:set', origin, permission, allowed),
  removePermissionDecision: (origin: string, permission: string): Promise<{ success: boolean }> =>
    ipcRenderer.invoke('permissions:remove', origin, permission),
  clearAllPermissionDecisions: (): Promise<{ success: boolean }> => ipcRenderer.invoke('permissions:clearAll'),

  getCacheSize: (partitionName?: string): Promise<number> => ipcRenderer.invoke('siteData:getCacheSize', partitionName),
  clearCache: (partitionName?: string): Promise<{ success: boolean }> =>
    ipcRenderer.invoke('siteData:clearCache', partitionName),
  clearAllSiteData: (partitionName?: string): Promise<{ success: boolean }> =>
    ipcRenderer.invoke('siteData:clearAll', partitionName),
  clearSiteDataForDomain: (domain: string, partitionName?: string): Promise<{ success: boolean }> =>
    ipcRenderer.invoke('siteData:clearForDomain', domain, partitionName),
  listSiteDomains: (partitionName?: string): Promise<string[]> =>
    ipcRenderer.invoke('siteData:listDomains', partitionName),

  minimizeWindow: (): void => ipcRenderer.send('window:minimize'),
  toggleMaximizeWindow: (): void => ipcRenderer.send('window:toggleMaximize'),
  closeWindow: (): void => ipcRenderer.send('window:close')
});
