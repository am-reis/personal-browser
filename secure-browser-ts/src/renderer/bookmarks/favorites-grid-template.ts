import { escapeHtml } from '../dom';
import { getStoredBookmarks, getFaviconUrl } from './store';

export async function generateFavoritesGridHtml(): Promise<string> {
  const bookmarks = await getStoredBookmarks();

  const tiles = bookmarks.map(bm => {
    const iconUrl = bm.faviconUrl || getFaviconUrl(bm.url);
    const initial = (bm.title || bm.url).trim().charAt(0).toUpperCase() || '?';
    return `
      <a class="tile" href="${escapeHtml(bm.url)}">
        <div class="tile-icon">
          ${iconUrl
            ? `<img src="${escapeHtml(iconUrl)}" width="32" height="32" alt="" onerror="this.parentElement.innerHTML='${escapeHtml(initial)}'"/>`
            : escapeHtml(initial)}
        </div>
        <div class="tile-title">${escapeHtml(bm.title || bm.url)}</div>
      </a>
    `;
  }).join('');

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>New Tab</title>
      <style>
        * { box-sizing: border-box; }
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          margin: 0;
          min-height: 100vh;
          background: #f8f9fa;
          color: #202124;
          display: flex;
          justify-content: center;
          padding: 60px 24px;
        }
        .container { max-width: 720px; width: 100%; }
        .ntp-url-form {
          max-width: 560px;
          margin: 0 auto 28px;
        }
        .ntp-url-input {
          width: 100%;
          font-size: 16px;
          padding: 14px 18px;
          border-radius: 999px;
          border: 1px solid #dadce0;
          background: #ffffff;
          box-shadow: 0 1px 4px rgba(0,0,0,0.08);
          outline: none;
          color: #202124;
        }
        .ntp-url-input:focus {
          border-color: #1a73e8;
          box-shadow: 0 1px 6px rgba(26,115,232,0.25);
        }
        .ntp-divider {
          text-align: center;
          color: #9aa0a6;
          font-size: 12px;
          margin: 8px 0 28px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        h1 { font-weight: 400; font-size: 22px; text-align: center; margin: 0 0 32px; color: #5f6368; }
        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(110px, 1fr));
          gap: 20px;
        }
        .tile {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-decoration: none;
          color: inherit;
          padding: 14px 8px;
          border-radius: 12px;
          transition: background 0.15s;
        }
        .tile:hover { background: #eef1f4; }
        .tile-icon {
          width: 64px;
          height: 64px;
          border-radius: 16px;
          background: #ffffff;
          box-shadow: 0 1px 3px rgba(0,0,0,0.12);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 26px;
          font-weight: 600;
          color: #5f6368;
          margin-bottom: 8px;
        }
        .tile-title {
          font-size: 12px;
          text-align: center;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          max-width: 100px;
        }
        .empty { text-align: center; color: #9aa0a6; margin-top: 40px; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="ntp-url-form">
          <input type="text" id="ntp-url-input" class="ntp-url-input" placeholder="Search or enter web address" autofocus autocomplete="off" />
        </div>
        <div class="ntp-divider">or choose a favorite</div>
        <h1>Favorites</h1>
        ${bookmarks.length > 0
          ? `<div class="grid">${tiles}</div>`
          : `<div class="empty">No favorites yet - star a page to see it here.</div>`}
      </div>
      <script>
        // This page has no access to the app's own omnibox logic (it runs
        // as an isolated guest document, not privileged host code), so the
        // same search-vs-url resolution from nav-controls.ts is duplicated
        // here in plain JS. Keep the two in sync if that logic changes.
        (function () {
          var input = document.getElementById('ntp-url-input');
          if (!input) return;
          input.focus();

          input.addEventListener('keydown', function (e) {
            if (e.key !== 'Enter') return;
            var raw = input.value.trim();
            if (!raw) return;

            var looksLikeUrl = /^https?:\\/\\//i.test(raw) || (!/\\s/.test(raw) && /\\.[a-z]{2,}$/i.test(raw));
            var target;
            if (looksLikeUrl) {
              target = /^https?:\\/\\//i.test(raw) ? raw : 'https://' + raw;
            } else {
              target = 'https://duckduckgo.com/?q=' + encodeURIComponent(raw);
            }
            window.location.href = target;
          });
        })();
      </script>
    </body>
    </html>
  `;
}
