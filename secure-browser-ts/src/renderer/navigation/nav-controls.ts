import { urlBar, btnBack, btnForward, btnReload, btnNewTab, btnHome } from '../dom';
import { getActiveWebview } from '../state';
import { createTab } from '../tabs/tab-manager';
import { safeWebviewCall } from '../webview-utils';
import { showSuggestions, hideSuggestions, initSuggestions } from './suggestions';

// Decides whether typed input looks like a navigable address (has a dot with
// no spaces, or is a bare hostname like "localhost") vs. a search query.
function resolveOmniboxInput(raw: string): string {
  const input = raw.trim();
  if (!input) return input;

  const looksLikeUrl = /^https?:\/\//i.test(input) || (!/\s/.test(input) && /\.[a-z]{2,}$/i.test(input));

  if (looksLikeUrl) {
    return /^https?:\/\//i.test(input) ? input : 'https://' + input;
  }

  return 'https://duckduckgo.com/?q=' + encodeURIComponent(input);
}

export function initNavigation(): void {
  initSuggestions();

  if (urlBar) {
    urlBar.addEventListener('focus', () => {
      urlBar.select();
      void showSuggestions(urlBar.value);
    });

    urlBar.addEventListener('input', () => {
      void showSuggestions(urlBar.value);
    });

    urlBar.addEventListener('blur', () => {
      // Delay so a mousedown on a suggestion registers before we hide it.
      setTimeout(hideSuggestions, 150);
    });

    urlBar.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        hideSuggestions();
        const targetUrl = resolveOmniboxInput(urlBar.value);
        if (!targetUrl) return;
        const wv = getActiveWebview();
        safeWebviewCall(wv, w => w.loadURL(targetUrl), undefined);
      } else if (e.key === 'Escape') {
        hideSuggestions();
      }
    });
  }

  if (btnBack) {
    btnBack.addEventListener('click', () => {
      const wv = getActiveWebview();
      safeWebviewCall(wv, w => { if (w.canGoBack()) w.goBack(); }, undefined);
    });
  }

  if (btnForward) {
    btnForward.addEventListener('click', () => {
      const wv = getActiveWebview();
      safeWebviewCall(wv, w => { if (w.canGoForward()) w.goForward(); }, undefined);
    });
  }

  if (btnReload) {
    btnReload.addEventListener('click', () => {
      const wv = getActiveWebview();
      safeWebviewCall(wv, w => w.reload(), undefined);
    });
  }

  if (btnHome) {
    btnHome.addEventListener('click', async () => {
      const settings = await window.dataAPI.getSettings();
      const wv = getActiveWebview();
      safeWebviewCall(wv, w => w.loadURL(settings.homepageUrl), undefined);
    });
  }

  if (btnNewTab) btnNewTab.addEventListener('click', () => createTab());
}
