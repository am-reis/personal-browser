export interface BookmarkEntry {
  url: string;
  title: string;
  faviconUrl?: string;
}

export interface HistoryEntry {
  url: string;
  title: string;
  timestamp: number;
}
