import { getUrlSuggestionsEl, escapeHtml, urlBar } from '../dom';
import { getStoredBookmarks, getFaviconUrl } from '../bookmarks/store';
import { getActiveWebview } from '../state';
import { safeWebviewCall } from '../webview-utils';
import { BookmarkEntry } from '../../shared/types';

async function computeMatches(query: string): Promise<BookmarkEntry[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const bookmarks = await getStoredBookmarks();
  return bookmarks
    .filter(b => b.url.toLowerCase().includes(q) || (b.title || '').toLowerCase().includes(q))
    .slice(0, 8);
}

export async function showSuggestions(query: string): Promise<void> {
  const container = getUrlSuggestionsEl();
  if (!container) return;

  const trimmed = query.trim();
  if (!trimmed) {
    hideSuggestions();
    return;
  }

  const matches = await computeMatches(trimmed);

  container.innerHTML = matches.length === 0
    ? '<div class="suggestion-empty">No matching favorites - keep typing!</div>'
    : matches.map(m => `
        <div class="suggestion-item" data-url="${escapeHtml(m.url)}">
          <img src="${escapeHtml(m.faviconUrl || getFaviconUrl(m.url))}" alt="" onerror="this.style.visibility='hidden'" />
          <div style="overflow:hidden;">
            <div class="suggestion-title">${escapeHtml(m.title || m.url)}</div>
            <div class="suggestion-url">${escapeHtml(m.url)}</div>
          </div>
        </div>
      `).join('');

  container.classList.add('show');
}

export function hideSuggestions(): void {
  const container = getUrlSuggestionsEl();
  if (container) container.classList.remove('show');
}

export function initSuggestions(): void {
  const container = getUrlSuggestionsEl();
  if (!container) return;

  // mousedown (not click) so this fires before the url-bar's blur handler
  // hides the dropdown out from under the click.
  container.addEventListener('mousedown', (e: MouseEvent) => {
    const item = (e.target as HTMLElement).closest('.suggestion-item') as HTMLElement | null;
    if (!item) return;
    const url = item.getAttribute('data-url');
    if (!url) return;

    const wv = getActiveWebview();
    safeWebviewCall(wv, w => w.loadURL(url), undefined);
    if (urlBar) urlBar.value = url;
    hideSuggestions();
  });
}
