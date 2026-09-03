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

declare global {
  interface Window {
    dataAPI: {
      getBookmarks(): Promise<BookmarkEntry[]>;
      setBookmarks(bookmarks: BookmarkEntry[]): Promise<{ success: boolean }>;

      getHistory(): Promise<HistoryEntry[]>;
      saveHistoryEntry(url: string, title: string): Promise<{ success: boolean }>;
      clearHistory(): Promise<{ success: boolean }>;

      getSession(): Promise<SessionTab[]>;
      setSession(tabs: SessionTab[]): Promise<{ success: boolean }>;

      getSettings(): Promise<BrowserSettings>;
      setSettings(settings: BrowserSettings): Promise<{ success: boolean }>;

      getShieldSettings(): Promise<ShieldSettings>;
      setShieldSettings(settings: ShieldSettings): Promise<{ success: boolean }>;
      getShieldDefaultList(): Promise<string[]>;
      getBlockedLog(): Promise<BlockedLogEntry[]>;
      clearBlockedLog(): Promise<{ success: boolean }>;

      showDownloadInFolder(savePath: string): Promise<{ success: boolean }>;
      openDownload(savePath: string): Promise<{ success: boolean }>;
      cancelDownload(id: string): Promise<{ success: boolean }>;
      onDownloadUpdate(callback: (info: DownloadInfo) => void): void;

      onOpenLinkInNewTab(callback: (url: string) => void): void;
      onTrackerBlocked(callback: (url: string) => void): void;
      onShortcutInput(callback: (input: { key: string; control: boolean; meta: boolean; shift: boolean; alt: boolean }) => void): void;

      openWindow(incognito: boolean): void;
      switchMode(toIncognito: boolean, tabs: SessionTab[]): Promise<{ success: boolean }>;
      consumeHandoffTabs(token: string): Promise<SessionTab[]>;

      lockVault(): Promise<{ success: boolean }>;
      requestLock(): void;

      getPermissionDecisions(): Promise<PermissionDecision[]>;
      setPermissionDecision(origin: string, permission: string, allowed: boolean): Promise<{ success: boolean }>;
      removePermissionDecision(origin: string, permission: string): Promise<{ success: boolean }>;
      clearAllPermissionDecisions(): Promise<{ success: boolean }>;

      getCacheSize(partitionName?: string): Promise<number>;
      clearCache(partitionName?: string): Promise<{ success: boolean }>;
      clearAllSiteData(partitionName?: string): Promise<{ success: boolean }>;
      clearSiteDataForDomain(domain: string, partitionName?: string): Promise<{ success: boolean }>;
      listSiteDomains(partitionName?: string): Promise<string[]>;

      minimizeWindow(): void;
      toggleMaximizeWindow(): void;
      closeWindow(): void;
    };
  }
}

export {};
