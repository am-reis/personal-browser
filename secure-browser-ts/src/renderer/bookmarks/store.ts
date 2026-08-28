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

export async function getStoredBookmarks(): Promise<BookmarkEntry[]> {
  try {
    return await window.dataAPI.getBookmarks();
  } catch {
    return [];
  }
}

export async function isBookmarked(url: string): Promise<boolean> {
  if (!url || url.startsWith('data:')) return false;
  const bookmarks = await getStoredBookmarks();
  return bookmarks.some(b => b.url === url);
}

export async function toggleBookmark(onChanged: (url: string) => void): Promise<void> {
  const wv = getActiveWebview();
  if (!wv) return;

  const currentUrl = safeWebviewCall(wv, w => w.getURL(), '');
  const currentTitle = safeWebviewCall(wv, w => w.getTitle(), '') || currentUrl;

  if (!currentUrl || currentUrl.startsWith('data:')) return;

  const bookmarks = await getStoredBookmarks();
  const alreadyBookmarked = bookmarks.some(b => b.url === currentUrl);

  const updated = alreadyBookmarked
    ? bookmarks.filter(b => b.url !== currentUrl)
    : [...bookmarks, { url: currentUrl, title: currentTitle, faviconUrl: getFaviconUrl(currentUrl) }];

  await window.dataAPI.setBookmarks(updated);
  onChanged(currentUrl);
}
