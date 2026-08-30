import { BookmarkEntry, HistoryEntry, SessionTab, DownloadInfo } from '../shared/types';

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

      showDownloadInFolder(savePath: string): Promise<{ success: boolean }>;
      openDownload(savePath: string): Promise<{ success: boolean }>;
      cancelDownload(id: string): Promise<{ success: boolean }>;
      onDownloadUpdate(callback: (info: DownloadInfo) => void): void;

      onOpenLinkInNewTab(callback: (url: string) => void): void;

      openIncognitoWindow(): void;
      onTrackerBlocked(callback: (url: string) => void): void;

      lockVault(): Promise<{ success: boolean }>;
      requestLock(): void;
    };
  }
}

export {};
