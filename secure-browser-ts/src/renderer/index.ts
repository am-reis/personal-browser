import { initChromeMenu } from './menu/chrome-menu';
import { initFindBar } from './find/find-bar';
import { initNavigation } from './navigation/nav-controls';
import { initBookmarks, renderBookmarksBar } from './bookmarks/ui';
import { initKeyboardShortcuts } from './shortcuts/keyboard-shortcuts';
import { initDownloads } from './downloads/downloads-ui';
import { initTrackerBlocking } from './blocking/tracker-badge';
import { createTab, initTabManager } from './tabs/tab-manager';
import { getSessionTabs } from './session/session-store';
import { IS_INCOGNITO } from './state';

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
  initTrackerBlocking();
  initTabManager();

  // Incognito windows never read or write the shared session snapshot -
  // they always start fresh and leave nothing behind.
  const savedSession = IS_INCOGNITO ? [] : await getSessionTabs();
  if (savedSession.length > 0) {
    savedSession.forEach(tab => createTab(tab.url, tab.pinned));
  } else {
    createTab();
  }

  renderBookmarksBar();
}

bootstrap();
