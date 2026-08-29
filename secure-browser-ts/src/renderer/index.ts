import { initChromeMenu } from './menu/chrome-menu';
import { initFindBar } from './find/find-bar';
import { initNavigation } from './navigation/nav-controls';
import { initBookmarks, renderBookmarksBar } from './bookmarks/ui';
import { initKeyboardShortcuts } from './shortcuts/keyboard-shortcuts';
import { initDownloads } from './downloads/downloads-ui';
import { createTab, initTabManager } from './tabs/tab-manager';
import { getSessionTabs } from './session/session-store';

async function bootstrap(): Promise<void> {
  initChromeMenu();
  initFindBar();
  initNavigation();
  initBookmarks();
  initKeyboardShortcuts();
  initDownloads();
  initTabManager();

  const savedSession = await getSessionTabs();
  if (savedSession.length > 0) {
    savedSession.forEach(tab => createTab(tab.url, tab.pinned));
  } else {
    createTab();
  }

  renderBookmarksBar();
}

bootstrap();
