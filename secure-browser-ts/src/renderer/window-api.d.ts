import { BookmarkEntry, HistoryEntry } from '../shared/types';

declare global {
  interface Window {
    dataAPI: {
      getBookmarks(): Promise<BookmarkEntry[]>;
      setBookmarks(bookmarks: BookmarkEntry[]): Promise<{ success: boolean }>;
      getHistory(): Promise<HistoryEntry[]>;
      saveHistoryEntry(url: string, title: string): Promise<{ success: boolean }>;
      clearHistory(): Promise<{ success: boolean }>;
      lockVault(): Promise<{ success: boolean }>;
      requestLock(): void;
    };
  }
}

export {};
