import { tabsList, viewsContainer, urlBar, getTabCtxMenu, getTabCtxDuplicate, getTabCtxPin, getTabCtxMute, getTabCtxCloseOthers, getTabCtxClose } from '../dom';
import { tabs, TabData, activeTabId, setActiveTabId, USER_AGENT, IS_INCOGNITO, INCOGNITO_PARTITION } from '../state';
import { attachFindInPageListener, closeFindBar } from '../find/find-bar';
import { updateStarButtonUI } from '../bookmarks/ui';
import { generateFavoritesGridHtml } from '../bookmarks/favorites-grid-template';
import { saveHistoryEntry, clearHistory } from '../history/store';
import { generateHistoryPageHtml, CLEAR_HISTORY_FRAGMENT } from '../history/page-template';
import { updateZoomDisplay } from '../zoom/zoom-controls';
import { safeWebviewCall } from '../webview-utils';
import { generateErrorPageHtml } from '../errors/error-page-template';
import { scheduleSessionSave } from '../session/session-store';
import { updateCurrentTabLabel } from '../header/current-tab';
import { collapseTabList, updateTabListFoldLabel } from '../header/tab-list-fold';
import { SessionTab } from '../../shared/types';

let selectedTabId: string | null = null;
let draggedTabId: string | null = null;

function currentUrlOf(t: TabData): string {
  return safeWebviewCall(t.webview, wv => wv.getURL(), '') || t.webview.getAttribute('src') || '';
}

function saveSession(): void {
  if (IS_INCOGNITO) return; // never persist or restore incognito tabs

  scheduleSessionSave((): SessionTab[] =>
    tabs
      .map(t => ({ url: currentUrlOf(t), pinned: t.pinned }))
      .filter(t => t.url && !t.url.startsWith('data:'))
  );
}

// Resolves what a brand-new tab (or window) should show, per the
// user's Settings choice: the favorites grid or their homepage.
async function resolveDefaultTabContent(): Promise<string> {
  try {
    const settings = await window.dataAPI.getSettings();
    if (settings.newTabBehavior === 'homepage' && settings.homepageUrl) {
      return settings.homepageUrl;
    }
  } catch {
    // fall through to favorites
  }

  const html = await generateFavoritesGridHtml();
  return 'data:text/html;charset=utf-8,' + encodeURIComponent(html);
}

export function createTab(url?: string, pinned = false): void {
  const tabId = 'tab-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4);

  // 1. Webview tag - starts blank if the caller didn't specify a URL; the
  // real default content (favorites grid / homepage) is resolved async
  // right after, since it may need an IPC round trip.
  const webview = document.createElement('webview') as Electron.WebviewTag;
  webview.setAttribute('src', url || 'about:blank');
  webview.setAttribute('useragent', USER_AGENT);
  if (IS_INCOGNITO && INCOGNITO_PARTITION) {
    webview.setAttribute('partition', INCOGNITO_PARTITION);
  }

  if (!url) {
    webview.addEventListener('dom-ready', function onReady() {
      webview.removeEventListener('dom-ready', onReady);
      // Only safe to call loadURL() here because 'dom-ready' guarantees the
      // WebviewTag API is fully attached - mutating the src attribute a
      // second time immediately after creation (before dom-ready) can race
      // the custom element's own setup: the attribute changes on the DOM
      // node, but the underlying guest never actually acts on it, silently
      // leaving the tab on about:blank.
      void resolveDefaultTabContent().then(resolvedUrl => {
        safeWebviewCall(webview, w => w.loadURL(resolvedUrl), undefined);
      });
    });
  }

  webview.id = 'view-' + tabId;
  viewsContainer.appendChild(webview);

  // 2. Tab UI element
  const tabElem = document.createElement('div');
  tabElem.className = 'tab';
  tabElem.id = tabId;
  tabElem.draggable = true;
  tabElem.innerHTML = `
    <span class="tab-title">New Tab</span>
    <span class="tab-mute-icon"></span>
    <span class="tab-close">✕</span>
  `;

  tabsList.appendChild(tabElem);

  const tabData: TabData = { id: tabId, tabElem, webview, zoomFactor: 1.0, pinned, muted: false };
  tabs.push(tabData);
  if (pinned) tabElem.classList.add('pinned');

  // Handlers
  tabElem.addEventListener('click', (e: MouseEvent) => {
    const target = e.target as HTMLElement;
    if (!target.classList.contains('tab-close')) {
      switchTab(tabId);
      collapseTabList();
    }
  });

  tabElem.addEventListener('contextmenu', (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    showTabContextMenu(e.clientX, e.clientY, tabId);
  });

  const closeBtn = tabElem.querySelector('.tab-close') as HTMLSpanElement;
  closeBtn.addEventListener('click', (e: MouseEvent) => {
    e.stopPropagation();
    closeTab(tabId);
  });

  attachDragHandlers(tabElem, tabId);

  webview.addEventListener('page-title-updated', (e: any) => {
    const titleSpan = tabElem.querySelector('.tab-title') as HTMLSpanElement;
    if (titleSpan) titleSpan.textContent = e.title || 'Untitled';

    const currentUrl = safeWebviewCall(webview, w => w.getURL(), '');
    if (activeTabId === tabId) updateCurrentTabLabel(e.title || 'Untitled', currentUrl);
    updateTabListFoldLabel();
    if (currentUrl && !currentUrl.startsWith('data:')) {
      void saveHistoryEntry(currentUrl, e.title);
    }
  });

  webview.addEventListener('did-navigate', (e: any) => {
    if (activeTabId === tabId) {
      urlBar.value = e.url;
      void updateStarButtonUI(e.url);
      updateCurrentTabLabel(safeWebviewCall(webview, w => w.getTitle(), ''), e.url);
    }
    void saveHistoryEntry(e.url, safeWebviewCall(webview, w => w.getTitle(), ''));
    saveSession();
  });

  webview.addEventListener('did-navigate-in-page', (e: any) => {
    if (typeof e.url === 'string' && e.url.endsWith(CLEAR_HISTORY_FRAGMENT)) {
      clearHistory()
        .then(() => generateHistoryPageHtml())
        .then(html => {
          webview.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
        });
      return;
    }

    if (activeTabId === tabId) {
      urlBar.value = e.url;
      updateCurrentTabLabel(safeWebviewCall(webview, w => w.getTitle(), ''), e.url);
    }
    void saveHistoryEntry(e.url, safeWebviewCall(webview, w => w.getTitle(), ''));
  });

  webview.addEventListener('did-fail-load', (e: any) => {
    if (!e.isMainFrame) return;
    if (e.errorCode === -3) return; // ERR_ABORTED - usually just a fast redirect/navigation-away

    const failedUrl = e.validatedURL || url || '';
    const errorHtml = generateErrorPageHtml(failedUrl, e.errorDescription || 'Failed to load', e.errorCode);
    webview.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(errorHtml));
  });

  webview.addEventListener('new-window', (e: any) => {
    e.preventDefault();
    createTab(e.url);
  });

  attachFindInPageListener(webview);
  switchTab(tabId);
  updateTabListFoldLabel();
  saveSession();
}

export function switchTab(tabId: string): void {
  setActiveTabId(tabId);

  tabs.forEach(t => {
    if (t.id === tabId) {
      t.tabElem.classList.add('active');
      t.webview.classList.add('active');
      const currentUrl = currentUrlOf(t);
      urlBar.value = currentUrl;
      updateZoomDisplay(t.zoomFactor);
      void updateStarButtonUI(currentUrl);
      updateCurrentTabLabel(safeWebviewCall(t.webview, wv => wv.getTitle(), ''), currentUrl);
    } else {
      t.tabElem.classList.remove('active');
      t.webview.classList.remove('active');
    }
  });

  updateTabListFoldLabel();
  closeFindBar();
}

export function closeTab(tabId: string | null): void {
  if (!tabId) return;
  const index = tabs.findIndex(t => t.id === tabId);
  if (index === -1) return;

  const { tabElem, webview } = tabs[index];
  tabElem.remove();
  webview.remove();
  tabs.splice(index, 1);

  if (activeTabId === tabId) {
    if (tabs.length > 0) {
      const nextTab = tabs[index] || tabs[index - 1];
      switchTab(nextTab.id);
    } else {
      createTab();
    }
  }

  updateTabListFoldLabel();
  saveSession();
}

/* Drag-to-reorder */

function attachDragHandlers(tabElem: HTMLDivElement, tabId: string): void {
  tabElem.addEventListener('dragstart', () => {
    draggedTabId = tabId;
    tabElem.classList.add('dragging');
  });

  tabElem.addEventListener('dragend', () => {
    draggedTabId = null;
    tabElem.classList.remove('dragging');
    tabsList.querySelectorAll('.tab').forEach(el => {
      el.classList.remove('drag-over-before', 'drag-over-after');
    });
  });

  tabElem.addEventListener('dragover', (e: DragEvent) => {
    e.preventDefault();
    if (!draggedTabId || draggedTabId === tabId) return;

    const rect = tabElem.getBoundingClientRect();
    const before = (e.clientX - rect.left) < rect.width / 2;
    tabElem.classList.toggle('drag-over-before', before);
    tabElem.classList.toggle('drag-over-after', !before);
  });

  tabElem.addEventListener('dragleave', () => {
    tabElem.classList.remove('drag-over-before', 'drag-over-after');
  });

  tabElem.addEventListener('drop', (e: DragEvent) => {
    e.preventDefault();
    tabElem.classList.remove('drag-over-before', 'drag-over-after');
    if (!draggedTabId || draggedTabId === tabId) return;

    const draggedElem = document.getElementById(draggedTabId) as HTMLDivElement | null;
    if (!draggedElem) return;

    const rect = tabElem.getBoundingClientRect();
    const before = (e.clientX - rect.left) < rect.width / 2;
    tabsList.insertBefore(draggedElem, before ? tabElem : tabElem.nextSibling);

    syncTabOrderToDom();
    saveSession();
  });
}

function syncTabOrderToDom(): void {
  const domOrder = Array.from(tabsList.children) as HTMLDivElement[];
  tabs.sort((a, b) => domOrder.indexOf(a.tabElem) - domOrder.indexOf(b.tabElem));
}

/* Tab context menu */

function hideTabContextMenu(): void {
  const menu = getTabCtxMenu();
  if (menu) menu.classList.remove('show');
  selectedTabId = null;
}

function showTabContextMenu(x: number, y: number, tabId: string): void {
  const menu = getTabCtxMenu();
  if (!menu) return;

  selectedTabId = tabId;

  const tab = tabs.find(t => t.id === tabId);
  const pinItem = getTabCtxPin();
  const muteItem = getTabCtxMute();
  if (pinItem) pinItem.textContent = tab?.pinned ? 'Unpin Tab' : 'Pin Tab';
  if (muteItem) muteItem.textContent = tab?.muted ? 'Unmute Tab' : 'Mute Tab';

  menu.style.left = `${x}px`;
  menu.style.top = `${y}px`;
  menu.classList.add('show');
}

export function initTabContextMenu(): void {
  document.addEventListener('click', hideTabContextMenu);

  const duplicateItem = getTabCtxDuplicate();
  if (duplicateItem) {
    duplicateItem.addEventListener('click', (e) => {
      e.stopPropagation();
      const tab = tabs.find(t => t.id === selectedTabId);
      if (tab) createTab(currentUrlOf(tab));
      hideTabContextMenu();
    });
  }

  const pinItem = getTabCtxPin();
  if (pinItem) {
    pinItem.addEventListener('click', (e) => {
      e.stopPropagation();
      const tab = tabs.find(t => t.id === selectedTabId);
      if (tab) {
        tab.pinned = !tab.pinned;
        tab.tabElem.classList.toggle('pinned', tab.pinned);
        saveSession();
      }
      hideTabContextMenu();
    });
  }

  const muteItem = getTabCtxMute();
  if (muteItem) {
    muteItem.addEventListener('click', (e) => {
      e.stopPropagation();
      const tab = tabs.find(t => t.id === selectedTabId);
      if (tab) {
        tab.muted = !tab.muted;
        safeWebviewCall(tab.webview, wv => wv.setAudioMuted(tab.muted), undefined);
        const muteIcon = tab.tabElem.querySelector('.tab-mute-icon') as HTMLSpanElement | null;
        if (muteIcon) muteIcon.textContent = tab.muted ? '🔇' : '';
      }
      hideTabContextMenu();
    });
  }

  const closeOthersItem = getTabCtxCloseOthers();
  if (closeOthersItem) {
    closeOthersItem.addEventListener('click', (e) => {
      e.stopPropagation();
      const keepId = selectedTabId;
      hideTabContextMenu();
      if (!keepId) return;
      [...tabs].forEach(t => {
        if (t.id !== keepId) closeTab(t.id);
      });
    });
  }

  const closeItem = getTabCtxClose();
  if (closeItem) {
    closeItem.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = selectedTabId;
      hideTabContextMenu();
      closeTab(id);
    });
  }
}

export function initTabManager(): void {
  initTabContextMenu();
  window.dataAPI.onOpenLinkInNewTab((url: string) => createTab(url));
}
