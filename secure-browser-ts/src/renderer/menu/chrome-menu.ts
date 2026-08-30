import { btnMenu, chromeMenu, menuNewTab, menuPrint, menuFind, menuDevtools, menuCloseTab, menuZoomIn, menuZoomOut, menuHistoryBtn, menuLockBtn, menuIncognitoBtn, menuIncognitoLabel } from '../dom';
import { activeTabId, getActiveWebview, IS_INCOGNITO } from '../state';
import { createTab, closeTab } from '../tabs/tab-manager';
import { toggleDevTools } from '../webview-actions';
import { openFindBar } from '../find/find-bar';
import { setZoom } from '../zoom/zoom-controls';
import { openHistoryPage } from '../history/ui';
import { hideBookmarkContextMenu } from '../bookmarks/ui';
import { safeWebviewCall } from '../webview-utils';

export function initChromeMenu(): void {
  if (btnMenu && chromeMenu) {
    btnMenu.addEventListener('click', (e: MouseEvent) => {
      e.stopPropagation();
      chromeMenu.classList.toggle('show');
    });

    document.addEventListener('click', () => {
      chromeMenu.classList.remove('show');
      hideBookmarkContextMenu();
    });
  }

  if (menuNewTab) menuNewTab.addEventListener('click', () => createTab());
  if (menuCloseTab) menuCloseTab.addEventListener('click', () => closeTab(activeTabId));
  if (menuDevtools) menuDevtools.addEventListener('click', () => toggleDevTools());

  if (menuPrint) {
    menuPrint.addEventListener('click', () => {
      const wv = getActiveWebview();
      safeWebviewCall(wv, w => w.print(), undefined);
    });
  }

  if (menuFind) {
    menuFind.addEventListener('click', () => {
      if (chromeMenu) chromeMenu.classList.remove('show');
      openFindBar();
    });
  }

  if (menuZoomIn) {
    menuZoomIn.addEventListener('click', (e: MouseEvent) => {
      e.stopPropagation();
      setZoom(0.1);
    });
  }

  if (menuZoomOut) {
    menuZoomOut.addEventListener('click', (e: MouseEvent) => {
      e.stopPropagation();
      setZoom(-0.1);
    });
  }

  if (menuHistoryBtn) {
    menuHistoryBtn.addEventListener('click', () => {
      if (chromeMenu) chromeMenu.classList.remove('show');
      openHistoryPage();
    });
  }

  if (menuLockBtn) {
    menuLockBtn.addEventListener('click', () => {
      if (chromeMenu) chromeMenu.classList.remove('show');
      window.dataAPI.requestLock();
    });
  }

  if (menuIncognitoBtn) {
    if (menuIncognitoLabel) {
      menuIncognitoLabel.textContent = IS_INCOGNITO ? 'New Normal Window' : 'New Incognito Window';
    }
    menuIncognitoBtn.addEventListener('click', () => {
      if (chromeMenu) chromeMenu.classList.remove('show');
      window.dataAPI.openWindow(!IS_INCOGNITO);
    });
  }
}
