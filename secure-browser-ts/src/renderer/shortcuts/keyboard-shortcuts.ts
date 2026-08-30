import { urlBar, getFindBar } from '../dom';
import { activeTabId, getActiveWebview, IS_INCOGNITO } from '../state';
import { createTab, closeTab } from '../tabs/tab-manager';
import { toggleDevTools } from '../webview-actions';
import { openFindBar, closeFindBar } from '../find/find-bar';
import { openHistoryPage } from '../history/ui';
import { openBookmarksPage } from '../bookmarks/ui';
import { safeWebviewCall } from '../webview-utils';

// Normalized shape so the same handler works for both the host window's
// native KeyboardEvent and a webview's before-input-event payload (which
// has a slightly different shape: `control`/`meta` instead of ctrlKey/metaKey).
export interface NormalizedKeyInput {
  key: string;
  control: boolean;
  meta: boolean;
  shift: boolean;
  alt: boolean;
}

export function fromKeyboardEvent(e: KeyboardEvent): NormalizedKeyInput {
  return { key: e.key, control: e.ctrlKey, meta: e.metaKey, shift: e.shiftKey, alt: e.altKey };
}

// Returns true if the input matched a shortcut and was handled (caller
// should preventDefault so the page/webview doesn't also act on it).
export function handleShortcutInput(input: NormalizedKeyInput): boolean {
  const isCmdOrCtrl = input.control || input.meta;
  const key = input.key.toLowerCase();

  if (isCmdOrCtrl && key === 'f') {
    openFindBar();
    return true;
  }
  if (isCmdOrCtrl && key === 'h') {
    openHistoryPage();
    return true;
  }
  if (input.key === 'F12' || (isCmdOrCtrl && input.shift && key === 'i')) {
    toggleDevTools();
    return true;
  }
  if (isCmdOrCtrl && key === 't') {
    createTab();
    return true;
  }
  if (isCmdOrCtrl && key === 'w') {
    closeTab(activeTabId);
    return true;
  }
  if (isCmdOrCtrl && input.shift && key === 'o') {
    openBookmarksPage();
    return true;
  }
  if (isCmdOrCtrl && input.shift && key === 'l') {
    window.dataAPI.requestLock();
    return true;
  }
  if (isCmdOrCtrl && input.shift && key === 'n') {
    window.dataAPI.openWindow(!IS_INCOGNITO);
    return true;
  }
  if ((isCmdOrCtrl && key === 'r') || input.key === 'F5') {
    const wv = getActiveWebview();
    safeWebviewCall(wv, w => w.reload(), undefined);
    return true;
  }
  if (isCmdOrCtrl && key === 'l') {
    if (urlBar) {
      urlBar.focus();
      urlBar.select();
    }
    return true;
  }
  if (input.alt && input.key === 'ArrowLeft') {
    const wv = getActiveWebview();
    safeWebviewCall(wv, w => { if (w.canGoBack()) w.goBack(); }, undefined);
    return true;
  }
  if (input.alt && input.key === 'ArrowRight') {
    const wv = getActiveWebview();
    safeWebviewCall(wv, w => { if (w.canGoForward()) w.goForward(); }, undefined);
    return true;
  }
  if (input.key === 'Escape') {
    const findBar = getFindBar();
    if (findBar && findBar.classList.contains('show')) {
      closeFindBar();
      return true;
    }
    return false;
  }

  return false;
}

export function initKeyboardShortcuts(): void {
  window.addEventListener('keydown', (e: KeyboardEvent) => {
    if (handleShortcutInput(fromKeyboardEvent(e))) {
      e.preventDefault();
    }
  });
}
