import { getFindBar, getFindInput, getFindCount, getFindPrevBtn, getFindNextBtn, getFindCloseBtn } from '../dom';
import { getActiveWebview } from '../state';
import { safeWebviewCall } from '../webview-utils';

export function openFindBar(): void {
  const findBar = getFindBar();
  const findInput = getFindInput();
  if (!findBar || !findInput) return;

  findBar.classList.add('show');
  findInput.focus();
  findInput.select();
  if (findInput.value.trim()) {
    executeSearch(findInput.value, true);
  }
}

export function closeFindBar(): void {
  const findBar = getFindBar();
  const findCount = getFindCount();
  if (findBar) findBar.classList.remove('show');

  const webview = getActiveWebview();
  safeWebviewCall(webview, wv => wv.stopFindInPage('clearSelection'), undefined);
  if (findCount) findCount.textContent = '0/0';
}

export function executeSearch(text: string, forward = true, findNext = false): void {
  const webview = getActiveWebview();
  const findCount = getFindCount();

  if (!webview || !text) {
    if (findCount) findCount.textContent = '0/0';
    safeWebviewCall(webview, wv => wv.stopFindInPage('clearSelection'), undefined);
    return;
  }

  safeWebviewCall(webview, wv => wv.findInPage(text, { forward, findNext }), undefined);
}

export function attachFindInPageListener(webview: Electron.WebviewTag): void {
  webview.addEventListener('found-in-page', (e: any) => {
    const findCount = getFindCount();
    if (!findCount) return;

    const result = e.result;
    if (result && result.matches !== undefined) {
      const activeMatch = result.activeMatchOrdinal || 0;
      const totalMatches = result.matches || 0;
      findCount.textContent = totalMatches > 0 ? `${activeMatch}/${totalMatches}` : '0/0';
    }
  });
}

export function initFindBar(): void {
  const findInput = getFindInput();
  const findNextBtn = getFindNextBtn();
  const findPrevBtn = getFindPrevBtn();
  const findCloseBtn = getFindCloseBtn();

  if (findInput) {
    findInput.addEventListener('input', () => {
      executeSearch(findInput.value, true);
    });

    findInput.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        executeSearch(findInput.value, !e.shiftKey, true);
      } else if (e.key === 'Escape') {
        closeFindBar();
      }
    });
  }

  if (findNextBtn) {
    findNextBtn.addEventListener('click', () => {
      const input = getFindInput();
      if (input) executeSearch(input.value, true, true);
    });
  }

  if (findPrevBtn) {
    findPrevBtn.addEventListener('click', () => {
      const input = getFindInput();
      if (input) executeSearch(input.value, false, true);
    });
  }

  if (findCloseBtn) {
    findCloseBtn.addEventListener('click', closeFindBar);
  }
}
