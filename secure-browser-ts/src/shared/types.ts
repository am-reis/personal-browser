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

export interface BrowserSettings {
  homepageUrl: string;
  newTabBehavior: 'favorites' | 'homepage';
}

export interface ShieldSettings {
  enabled: boolean;
  disabledDefaults: string[]; // default-list hostnames the user re-enabled traffic for
  customBlocked: string[]; // user-added hostnames/keywords
  spoofFingerprint: boolean;
}

export interface BlockedLogEntry {
  url: string;
  hostname: string;
  timestamp: number;
}

export interface ImageMetadata {
  extension: string;
  width: number;
  height: number;
  sizeBytes: number;
}
