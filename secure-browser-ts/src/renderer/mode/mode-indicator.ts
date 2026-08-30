import { modeIndicator } from '../dom';
import { IS_INCOGNITO, tabs } from '../state';
import { safeWebviewCall } from '../webview-utils';
import { SessionTab } from '../../shared/types';

function currentTabsSnapshot(): SessionTab[] {
  return tabs
    .map(t => ({
      url: safeWebviewCall(t.webview, wv => wv.getURL(), '') || t.webview.getAttribute('src') || '',
      pinned: t.pinned
    }))
    .filter(t => t.url && !t.url.startsWith('data:'));
}

export function initModeIndicator(): void {
  if (!modeIndicator) return;

  if (IS_INCOGNITO) {
    modeIndicator.className = 'private';
    modeIndicator.textContent = '🕶 Private';
    modeIndicator.title = 'Incognito - nothing is saved. Click to reopen these tabs in a normal (tracked) window.';
  } else {
    modeIndicator.className = 'tracked';
    modeIndicator.textContent = '⚠ Not Private';
    modeIndicator.title = 'History and data are being saved. Click to reopen these tabs in an Incognito window.';
  }

  modeIndicator.addEventListener('click', async () => {
    const snapshot = currentTabsSnapshot();
    await window.dataAPI.switchMode(!IS_INCOGNITO, snapshot);
    // The main process closes this window once the new one is ready;
    // nothing further to do here.
  });
}
