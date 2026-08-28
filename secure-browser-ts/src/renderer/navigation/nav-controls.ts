import { urlBar, btnBack, btnForward, btnReload, btnNewTab } from '../dom';
import { getActiveWebview } from '../state';
import { createTab } from '../tabs/tab-manager';

export function initNavigation(): void {
  if (urlBar) {
    urlBar.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        let inputUrl = urlBar.value.trim();
        if (!/^https?:\/\//i.test(inputUrl)) {
          inputUrl = 'https://' + inputUrl;
        }
        const wv = getActiveWebview();
        if (wv) wv.loadURL(inputUrl);
      }
    });
  }

  if (btnBack) {
    btnBack.addEventListener('click', () => {
      const wv = getActiveWebview();
      if (wv && wv.canGoBack()) wv.goBack();
    });
  }

  if (btnForward) {
    btnForward.addEventListener('click', () => {
      const wv = getActiveWebview();
      if (wv && wv.canGoForward()) wv.goForward();
    });
  }

  if (btnReload) {
    btnReload.addEventListener('click', () => {
      const wv = getActiveWebview();
      if (wv) wv.reload();
    });
  }

  if (btnNewTab) btnNewTab.addEventListener('click', () => createTab());
}
