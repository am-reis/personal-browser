import { initChromeMenu } from './menu/chrome-menu';
import { initFindBar } from './find/find-bar';
import { initNavigation } from './navigation/nav-controls';
import { initBookmarks, renderBookmarksBar } from './bookmarks/ui';
import { initKeyboardShortcuts, handleShortcutInput } from './shortcuts/keyboard-shortcuts';
import { initDownloads } from './downloads/downloads-ui';
import { initShieldPanel } from './blocking/shield-ui';
import { initSettingsPanel } from './settings/settings-ui';
import { initModeIndicator } from './mode/mode-indicator';
import { initSiteSettings } from './site-settings/site-settings-ui';
import { initCurrentTab } from './header/current-tab';
import { initTabListFold } from './header/tab-list-fold';
import { initWindowControls } from './header/window-controls';
import { createTab, initTabManager } from './tabs/tab-manager';
import { getSessionTabs } from './session/session-store';
import { IS_INCOGNITO } from './state';

async function getInitialTabs(): Promise<{ url: string; pinned: boolean }[]> {
  const params = new URLSearchParams(window.location.search);
  const handoffToken = params.get('handoff');

  if (handoffToken) {
    // Carried over from a mode switch (see mode-indicator.ts) - takes
    // priority regardless of incognito/normal, and is one-time-use.
    return window.dataAPI.consumeHandoffTabs(handoffToken);
  }

  if (IS_INCOGNITO) {
    // Incognito never reads or writes the shared session snapshot.
    return [];
  }

  return getSessionTabs();
}

async function bootstrap(): Promise<void> {
  if (IS_INCOGNITO) {
    document.body.classList.add('incognito');
  }

  initChromeMenu();
  initFindBar();
  initNavigation();
  initBookmarks();
  initKeyboardShortcuts();
  initDownloads();
  initShieldPanel();
  initSettingsPanel();
  initModeIndicator();
  initSiteSettings();
  initCurrentTab();
  initTabListFold();
  initWindowControls();
  initTabManager();

  // Shortcuts pressed while focus is inside a webview's page content are
  // forwarded here from the main process (see main/webview-shortcuts.ts).
  window.dataAPI.onShortcutInput(input => handleShortcutInput(input));

  const initialTabs = await getInitialTabs();
  if (initialTabs.length > 0) {
    initialTabs.forEach(tab => createTab(tab.url, tab.pinned));
  } else {
    createTab();
  }

  renderBookmarksBar();
}

bootstrap();
