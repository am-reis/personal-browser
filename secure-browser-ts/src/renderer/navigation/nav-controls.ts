import { urlBar, btnBack, btnForward, btnReload, btnNewTab } from '../dom';
import { getActiveWebview } from '../state';
import { createTab } from '../tabs/tab-manager';
import { safeWebviewCall } from '../webview-utils';

export function initNavigation(): void {
  if (urlBar) {
    urlBar.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        let inputUrl = urlBar.value.trim();
        if (!/^https?:\/\//i.test(inputUrl)) {
          inputUrl = 'https://' + inputUrl;
        }
        const wv = getActiveWebview();
        safeWebviewCall(wv, w => w.loadURL(inputUrl), undefined);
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

  if (btnNewTab) btnNewTab.addEventListener('click', () => createTab());
}
