import { BookmarkEntry } from '../../shared/types';
import { getActiveWebview } from '../state';
import { safeWebviewCall } from '../webview-utils';

// Helper to get Google Favicon service URL from domain
export function getFaviconUrl(pageUrl: string): string {
  try {
    const urlObj = new URL(pageUrl);
    return `https://www.google.com/s2/favicons?domain=${urlObj.hostname}&sz=32`;
  } catch {
    return '';
  }
}

export function getStoredBookmarks(): BookmarkEntry[] {
  try {
    const data = localStorage.getItem('browser_bookmarks');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function isBookmarked(url: string): boolean {
  if (!url || url.startsWith('data:')) return false;
  const bookmarks = getStoredBookmarks();
  return bookmarks.some(b => b.url === url);
}

export function toggleBookmark(onChanged: (url: string) => void): void {
  const wv = getActiveWebview();
  if (!wv) return;

  const currentUrl = safeWebviewCall(wv, w => w.getURL(), '');
  const currentTitle = safeWebviewCall(wv, w => w.getTitle(), '') || currentUrl;

  if (!currentUrl || currentUrl.startsWith('data:')) return;

  let bookmarks = getStoredBookmarks();
  if (isBookmarked(currentUrl)) {
    bookmarks = bookmarks.filter(b => b.url !== currentUrl);
  } else {
    bookmarks.push({
      url: currentUrl,
      title: currentTitle,
      faviconUrl: getFaviconUrl(currentUrl)
    });
  }

  localStorage.setItem('browser_bookmarks', JSON.stringify(bookmarks));
  onChanged(currentUrl);
}
