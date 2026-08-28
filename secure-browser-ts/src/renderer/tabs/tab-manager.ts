import { tabsList, viewsContainer, urlBar } from '../dom';
import { tabs, TabData, activeTabId, setActiveTabId, USER_AGENT } from '../state';
import { attachFindInPageListener, closeFindBar } from '../find/find-bar';
import { updateStarButtonUI } from '../bookmarks/ui';
import { saveHistoryEntry, clearHistory } from '../history/store';
import { generateHistoryPageHtml, CLEAR_HISTORY_FRAGMENT } from '../history/page-template';
import { updateZoomDisplay } from '../zoom/zoom-controls';
import { safeWebviewCall } from '../webview-utils';

export function createTab(url: string = 'https://1.1.1.1/help'): void {
  const tabId = 'tab-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4);

  // 1. Webview tag
  const webview = document.createElement('webview') as Electron.WebviewTag;
  webview.setAttribute('src', url);
  webview.setAttribute('useragent', USER_AGENT);

  webview.id = 'view-' + tabId;
  viewsContainer.appendChild(webview);

  // 2. Tab UI element
  const tabElem = document.createElement('div');
  tabElem.className = 'tab';
  tabElem.id = tabId;
  tabElem.innerHTML = `
    <span class="tab-title">New Tab</span>
    <span class="tab-close">✕</span>
  `;

  tabsList.appendChild(tabElem);

  const tabData: TabData = { id: tabId, tabElem, webview, zoomFactor: 1.0 };
  tabs.push(tabData);

  // Handlers
  tabElem.addEventListener('click', (e: MouseEvent) => {
    const target = e.target as HTMLElement;
    if (!target.classList.contains('tab-close')) switchTab(tabId);
  });

  const closeBtn = tabElem.querySelector('.tab-close') as HTMLSpanElement;
  closeBtn.addEventListener('click', (e: MouseEvent) => {
    e.stopPropagation();
    closeTab(tabId);
  });

  webview.addEventListener('page-title-updated', (e: any) => {
    const titleSpan = tabElem.querySelector('.tab-title') as HTMLSpanElement;
    if (titleSpan) titleSpan.textContent = e.title || 'Untitled';

    const currentUrl = safeWebviewCall(webview, w => w.getURL(), '');
    if (currentUrl && !currentUrl.startsWith('data:')) {
      void saveHistoryEntry(currentUrl, e.title);
    }
  });

  webview.addEventListener('did-navigate', (e: any) => {
    if (activeTabId === tabId) {
      urlBar.value = e.url;
      void updateStarButtonUI(e.url);
    }
    void saveHistoryEntry(e.url, safeWebviewCall(webview, w => w.getTitle(), ''));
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

    if (activeTabId === tabId) urlBar.value = e.url;
    void saveHistoryEntry(e.url, safeWebviewCall(webview, w => w.getTitle(), ''));
  });

  webview.addEventListener('new-window', (e: any) => {
    e.preventDefault();
    createTab(e.url);
  });

  attachFindInPageListener(webview);
  switchTab(tabId);
}

export function switchTab(tabId: string): void {
  setActiveTabId(tabId);

  tabs.forEach(t => {
    if (t.id === tabId) {
      t.tabElem.classList.add('active');
      t.webview.classList.add('active');
      const currentUrl = safeWebviewCall(t.webview, wv => wv.getURL(), '') || t.webview.getAttribute('src') || '';
      urlBar.value = currentUrl;
      updateZoomDisplay(t.zoomFactor);
      void updateStarButtonUI(currentUrl);
    } else {
      t.tabElem.classList.remove('active');
      t.webview.classList.remove('active');
    }
  });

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
}
