import { initChromeMenu } from './menu/chrome-menu';
import { initFindBar } from './find/find-bar';
import { initNavigation } from './navigation/nav-controls';
import { initBookmarks, renderBookmarksBar } from './bookmarks/ui';
import { initKeyboardShortcuts } from './shortcuts/keyboard-shortcuts';
import { createTab } from './tabs/tab-manager';

initChromeMenu();
initFindBar();
initNavigation();
initBookmarks();
initKeyboardShortcuts();

// Initialize first tab
createTab();

// Initial render on browser launch
renderBookmarksBar();
