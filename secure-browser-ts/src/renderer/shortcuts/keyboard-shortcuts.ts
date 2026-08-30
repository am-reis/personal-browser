import { urlBar, getFindBar } from '../dom';
import { activeTabId, getActiveWebview } from '../state';
import { createTab, closeTab } from '../tabs/tab-manager';
import { toggleDevTools } from '../webview-actions';
import { openFindBar, closeFindBar } from '../find/find-bar';
import { openHistoryPage } from '../history/ui';
import { openBookmarksPage } from '../bookmarks/ui';
import { safeWebviewCall } from '../webview-utils';

export function initKeyboardShortcuts(): void {
  window.addEventListener('keydown', (e: KeyboardEvent) => {
    const isCmdOrCtrl = e.ctrlKey || e.metaKey;

    if (isCmdOrCtrl && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      openFindBar();
    } else if (isCmdOrCtrl && e.key.toLowerCase() === 'h') {
      e.preventDefault();
      openHistoryPage();
    } else if (e.key === 'F12' || (isCmdOrCtrl && e.shiftKey && e.key.toLowerCase() === 'i')) {
      e.preventDefault();
      toggleDevTools();
    } else if (isCmdOrCtrl && e.key.toLowerCase() === 't') {
      e.preventDefault();
      createTab();
    } else if (isCmdOrCtrl && e.key.toLowerCase() === 'w') {
      e.preventDefault();
      closeTab(activeTabId);
    } else if (isCmdOrCtrl && e.shiftKey && e.key.toLowerCase() === 'o') {
      e.preventDefault();
      openBookmarksPage();
    } else if (isCmdOrCtrl && e.shiftKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      window.dataAPI.requestLock();
    } else if (isCmdOrCtrl && e.shiftKey && e.key.toLowerCase() === 'n') {
      e.preventDefault();
      window.dataAPI.openIncognitoWindow();
    } else if ((isCmdOrCtrl && e.key.toLowerCase() === 'r') || e.key === 'F5') {
      e.preventDefault();
      const wv = getActiveWebview();
      safeWebviewCall(wv, w => w.reload(), undefined);
    } else if (isCmdOrCtrl && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      if (urlBar) {
        urlBar.focus();
        urlBar.select();
      }
    } else if (e.altKey && e.key === 'ArrowLeft') {
      e.preventDefault();
      const wv = getActiveWebview();
      safeWebviewCall(wv, w => { if (w.canGoBack()) w.goBack(); }, undefined);
    } else if (e.altKey && e.key === 'ArrowRight') {
      e.preventDefault();
      const wv = getActiveWebview();
      safeWebviewCall(wv, w => { if (w.canGoForward()) w.goForward(); }, undefined);
    } else if (e.key === 'Escape') {
      const findBar = getFindBar();
      if (findBar && findBar.classList.contains('show')) {
        closeFindBar();
      }
    }
  });
}
