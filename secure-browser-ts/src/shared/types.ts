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

export interface DownloadInfo {
  id: string;
  filename: string;
  url: string;
  state: 'progressing' | 'completed' | 'cancelled' | 'interrupted';
  receivedBytes: number;
  totalBytes: number;
  savePath: string;
}

export interface SessionTab {
  url: string;
  pinned: boolean;
}

export interface PermissionDecision {
  origin: string;
  permission: string;
  allowed: boolean;
}
