import { escapeHtml, getStarBtn, getBookmarksBar, getBookmarksBarWrapper, getBookmarksScrollLeft, getBookmarksScrollRight, getCtxMenu, getCtxEdit, getCtxDelete, chromeMenu, menuBookmarksBtn, btnFavoritesToggle } from '../dom';
import { getActiveWebview } from '../state';
import { getStoredBookmarks, getFaviconUrl, isBookmarked, toggleBookmark } from './store';
import { createTab } from '../tabs/tab-manager';
import { safeWebviewCall } from '../webview-utils';

let selectedBookmarkUrl: string | null = null;

export async function updateStarButtonUI(url: string): Promise<void> {
  const starBtn = getStarBtn();
  if (!starBtn) return;

  if (await isBookmarked(url)) {
    starBtn.textContent = '★';
    starBtn.classList.add('starred');
  } else {
    starBtn.textContent = '☆';
    starBtn.classList.remove('starred');
  }
}

export async function renderBookmarksBar(): Promise<void> {
  const bar = getBookmarksBar();
  if (!bar) return;

  bar.innerHTML = '';
  const bookmarks = await getStoredBookmarks();

  bookmarks.forEach(bm => {
    const item = document.createElement('div');
    item.className = 'bookmark-item';
    item.title = `${bm.title}\n${bm.url}`;

    const iconUrl = bm.faviconUrl || getFaviconUrl(bm.url);

    item.innerHTML = `
      ${iconUrl ? `<img src="${escapeHtml(iconUrl)}" class="bookmark-favicon" width="16" height="16" alt="" onerror="this.style.display='none'"/>` : ''}
      <span class="bookmark-title">${escapeHtml(bm.title || bm.url)}</span>
    `;

    item.addEventListener('click', () => {
      const wv = getActiveWebview();
      safeWebviewCall(wv, w => w.loadURL(bm.url), undefined);
    });

    item.addEventListener('contextmenu', (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      showBookmarkContextMenu(e.clientX, e.clientY, bm.url);
    });

    bar.appendChild(item);
  });
}

export async function openBookmarksPage(): Promise<void> {
  const bookmarksHtml = await generateBookmarksPageHtml();
  const encodedUri = 'data:text/html;charset=utf-8,' + encodeURIComponent(bookmarksHtml);
  createTab(encodedUri);
}

export async function generateBookmarksPageHtml(): Promise<string> {
  const bookmarks = await getStoredBookmarks();
  const rows = bookmarks.map(item => {
    const iconUrl = item.faviconUrl || getFaviconUrl(item.url);
    return `
    <tr>
      <td style="padding: 12px; width: 24px;">
        ${iconUrl ? `<img src="${escapeHtml(iconUrl)}" width="16" height="16" style="vertical-align: middle;" />` : ''}
      </td>
      <td style="padding: 12px;">
        <a href="${escapeHtml(item.url)}" style="color: #1a0dab; text-decoration: none; font-size: 14px; font-weight: 500;">
          ${escapeHtml(item.title)}
        </a>
      </td>
      <td style="color: #70757a; font-size: 12px; padding: 12px; word-break: break-all;">${escapeHtml(item.url)}</td>
    </tr>
    `;
  }).join('');

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Bookmarks</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin: 0; padding: 40px; background: #f8f9fa; color: #202124; }
        .container { max-width: 900px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        h1 { font-weight: 400; margin-bottom: 20px; font-size: 24px; }
        table { width: 100%; border-collapse: collapse; }
        tr:hover { background-color: #f1f3f4; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Bookmarks</h1>
        <table>
          ${rows || '<tr><td colspan="3" style="padding: 20px; text-align: center; color: #5f6368;">No bookmarks added yet.</td></tr>'}
        </table>
      </div>
    </body>
    </html>
  `;
}

/* Bookmark context menu */

export function hideBookmarkContextMenu(): void {
  const ctxMenu = getCtxMenu();
  if (ctxMenu) ctxMenu.classList.remove('show');
  selectedBookmarkUrl = null;
}

export function showBookmarkContextMenu(x: number, y: number, url: string): void {
  const ctxMenu = getCtxMenu();
  if (!ctxMenu) return;

  selectedBookmarkUrl = url;
  ctxMenu.style.left = `${x}px`;
  ctxMenu.style.top = `${y}px`;
  ctxMenu.classList.add('show');
}

export function initBookmarks(): void {
  const starBtn = getStarBtn();
  if (starBtn) {
    starBtn.addEventListener('click', () => {
      toggleBookmark((url) => {
        updateStarButtonUI(url);
        renderBookmarksBar();
      });
    });
  }

  if (menuBookmarksBtn) {
    menuBookmarksBtn.addEventListener('click', () => {
      if (chromeMenu) chromeMenu.classList.remove('show');
      openBookmarksPage();
    });
  }

  if (btnFavoritesToggle) {
    const toggleBtn = btnFavoritesToggle;
    toggleBtn.addEventListener('click', () => {
      const wrapper = getBookmarksBarWrapper();
      if (!wrapper) return;
      const nowShown = wrapper.classList.toggle('show');
      toggleBtn.classList.toggle('starred', nowShown);
    });
  }

  const scrollLeftBtn = getBookmarksScrollLeft();
  if (scrollLeftBtn) {
    scrollLeftBtn.addEventListener('click', () => {
      getBookmarksBar()?.scrollBy({ left: -150, behavior: 'smooth' });
    });
  }

  const scrollRightBtn = getBookmarksScrollRight();
  if (scrollRightBtn) {
    scrollRightBtn.addEventListener('click', () => {
      getBookmarksBar()?.scrollBy({ left: 150, behavior: 'smooth' });
    });
  }

  const ctxEdit = getCtxEdit();
  if (ctxEdit) {
    ctxEdit.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (!selectedBookmarkUrl) return;

      const bookmarks = await getStoredBookmarks();
      const target = bookmarks.find(b => b.url === selectedBookmarkUrl);
      if (!target) {
        hideBookmarkContextMenu();
        return;
      }

      const newTitle = prompt('Edit Bookmark Title:', target.title);
      if (newTitle !== null && newTitle.trim() !== '') {
        target.title = newTitle.trim();
        await window.dataAPI.setBookmarks(bookmarks);
        renderBookmarksBar();
      }
      hideBookmarkContextMenu();
    });
  }

  const ctxDelete = getCtxDelete();
  if (ctxDelete) {
    ctxDelete.addEventListener('click', async (e) => {
      e.stopPropagation();
      if (!selectedBookmarkUrl) return;

      const bookmarks = await getStoredBookmarks();
      const updated = bookmarks.filter(b => b.url !== selectedBookmarkUrl);
      await window.dataAPI.setBookmarks(updated);

      renderBookmarksBar();

      const wv = getActiveWebview();
      if (wv) updateStarButtonUI(safeWebviewCall(wv, w => w.getURL(), ''));

      hideBookmarkContextMenu();
    });
  }
}
