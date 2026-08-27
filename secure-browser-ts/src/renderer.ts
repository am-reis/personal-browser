interface BookmarkEntry {
  url: string;
  title: string; 
  faviconUrl?: string;
}

interface HistoryEntry {
  url: string;
  title: string;
  timestamp: number;
}

interface TabData {
  id: string;
  tabElem: HTMLDivElement;
  webview: Electron.WebviewTag;
  zoomFactor: number;
}

// Type-safe DOM elements
const tabsList = document.getElementById('tabs-list') as HTMLDivElement;
const viewsContainer = document.getElementById('views-container') as HTMLDivElement;
const btnNewTab = document.getElementById('btn-new-tab') as HTMLButtonElement;
const urlBar = document.getElementById('url-bar') as HTMLInputElement;
const btnBack = document.getElementById('btn-back') as HTMLButtonElement;
const btnForward = document.getElementById('btn-forward') as HTMLButtonElement;
const btnReload = document.getElementById('btn-reload') as HTMLButtonElement;

const btnMenu = document.getElementById('btn-menu') as HTMLButtonElement;
const chromeMenu = document.getElementById('chrome-menu') as HTMLDivElement;
const menuNewTab = document.getElementById('menu-new-tab') as HTMLDivElement;
const menuPrint = document.getElementById('menu-print') as HTMLDivElement;
const menuFind = document.getElementById('menu-find') as HTMLDivElement;
const menuDevtools = document.getElementById('menu-devtools') as HTMLDivElement;
const menuCloseTab = document.getElementById('menu-close-tab') as HTMLDivElement;
const menuZoomIn = document.getElementById('menu-zoom-in') as HTMLButtonElement;
const menuZoomOut = document.getElementById('menu-zoom-out') as HTMLButtonElement;

// Menu history entry 
const menuHistoryBtn = document.getElementById('menu-history') as HTMLDivElement;

// Find on Page DOM References (Null-safe getter functions)
const getFindBar = () => document.getElementById('find-bar') as HTMLDivElement | null;
const getFindInput = () => document.getElementById('find-input') as HTMLInputElement | null;
const getFindCount = () => document.getElementById('find-count') as HTMLSpanElement | null;
const getFindPrevBtn = () => document.getElementById('find-prev') as HTMLButtonElement | null;
const getFindNextBtn = () => document.getElementById('find-next') as HTMLButtonElement | null;
const getFindCloseBtn = () => document.getElementById('find-close') as HTMLButtonElement | null;

//Bookmarks /Favourits
const getStarBtn = () => document.getElementById('btn-star') as HTMLButtonElement | null;
const getBookmarksBar = () => document.getElementById('bookmarks-bar') as HTMLDivElement | null;
const menuBookmarksBtn = document.getElementById('menu-bookmarks') as HTMLDivElement | null;

//Bookmasrks Context menu 
const getCtxMenu = () => document.getElementById('bookmark-context-menu') as HTMLDivElement | null;
const getCtxEdit = () => document.getElementById('ctx-edit-bookmark') as HTMLDivElement | null;
const getCtxDelete = () => document.getElementById('ctx-delete-bookmark') as HTMLDivElement | null;

let selectedBookmarkUrl: string | null = null;

const zoomLevelText = document.getElementById('zoom-level') as HTMLSpanElement;

const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

let tabs: TabData[] = [];
let activeTabId: string | null = null;

function getActiveTab(): TabData | undefined {
  return tabs.find(t => t.id === activeTabId);
}

function getActiveWebview(): Electron.WebviewTag | null {
  const activeObj = getActiveTab();
  return activeObj ? activeObj.webview : null;
}

/* ==========================================================================
   Find on Page Controller Logic
   ========================================================================== */

function openFindBar(): void {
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

function closeFindBar(): void {
  const findBar = getFindBar();
  const findCount = getFindCount();
  if (findBar) findBar.classList.remove('show');

  const webview = getActiveWebview();
  if (webview) {
    webview.stopFindInPage('clearSelection');
  }
  if (findCount) findCount.textContent = '0/0';
}

function executeSearch(text: string, forward = true, findNext = false): void {
  const webview = getActiveWebview();
  const findCount = getFindCount();

  if (!webview || !text) {
    if (findCount) findCount.textContent = '0/0';
    if (webview) webview.stopFindInPage('clearSelection');
    return;
  }

  webview.findInPage(text, { forward, findNext });
}

function attachFindInPageListener(webview: Electron.WebviewTag): void {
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

/* ==========================================================================
   Tab Management Logic
   ========================================================================== */

function createTab(url: string = 'https://1.1.1.1/help'): void {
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

    const currentUrl = webview.getURL();
    if (currentUrl && !currentUrl.startsWith('data:')) {
      saveHistoryEntry(currentUrl, e.title);
    }
  });

  // Inside createTab() event listeners:
  webview.addEventListener('did-navigate', (e: any) => {
    if (activeTabId === tabId) {
      urlBar.value = e.url;
      updateStarButtonUI(e.url);
    }
    saveHistoryEntry(e.url, webview.getTitle());
  });


  webview.addEventListener('did-navigate-in-page', (e: any) => {
    if (activeTabId === tabId) urlBar.value = e.url;
    saveHistoryEntry(e.url, webview.getTitle());
  });

  webview.addEventListener('new-window', (e: any) => {
    e.preventDefault();
    createTab(e.url);
  });

  // Attach search listener for Find in Page
  attachFindInPageListener(webview);
  switchTab(tabId);
}
/* ==========================================================================
 Favorites / Bookmarks Logic
 ========================================================================== */

// Helper to get Google Favicon service URL from domain
function getFaviconUrl(pageUrl: string): string {
  try {
    const urlObj = new URL(pageUrl);
    return `https://www.google.com/s2/favicons?domain=${urlObj.hostname}&sz=32`;
  } catch {
    return '';
  }
}

function getStoredBookmarks(): BookmarkEntry[] {
  try {
    const data = localStorage.getItem('browser_bookmarks');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function isBookmarked(url: string): boolean {
  if (!url || url.startsWith('data:')) return false;
  const bookmarks = getStoredBookmarks();
  return bookmarks.some(b => b.url === url);
}

function toggleBookmark(): void {
  const wv = getActiveWebview();
  if (!wv) return;

  const currentUrl = wv.getURL();
  const currentTitle = wv.getTitle() || currentUrl;

  if (!currentUrl || currentUrl.startsWith('data:')) return;

  let bookmarks = getStoredBookmarks();
  if (isBookmarked(currentUrl)) {
    // Remove
    bookmarks = bookmarks.filter(b => b.url !== currentUrl);
  } else {
    // Add
    bookmarks.push({
      url: currentUrl,
      title: currentTitle,
      faviconUrl: getFaviconUrl(currentUrl)
    });
  }

  localStorage.setItem('browser_bookmarks', JSON.stringify(bookmarks));
  updateStarButtonUI(currentUrl);
  renderBookmarksBar();
}

function updateStarButtonUI(url: string): void {
  const starBtn = getStarBtn();
  if (!starBtn) return;

  if (isBookmarked(url)) {
    starBtn.textContent = '★'; // Filled star
    starBtn.classList.add('starred');
  } else {
    starBtn.textContent = '☆'; // Outline star
    starBtn.classList.remove('starred');
  }
}

function renderBookmarksBar(): void {
  const bar = getBookmarksBar();
  if (!bar) return;

  bar.innerHTML = '';
  const bookmarks = getStoredBookmarks();

  bookmarks.forEach(bm => {
    const item = document.createElement('div');
    item.className = 'bookmark-item';
    item.title = `${bm.title}\n${bm.url}`;

    const iconUrl = bm.faviconUrl || getFaviconUrl(bm.url);

    item.innerHTML = `
      ${iconUrl ? `<img src="${escapeHtml(iconUrl)}" class="bookmark-favicon" width="16" height="16" alt="" onerror="this.style.display='none'"/>` : ''}
      <span class="bookmark-title">${escapeHtml(bm.title || bm.url)}</span>
    `;

    // Left-click to navigate
    item.addEventListener('click', () => {
      const wv = getActiveWebview();
      if (wv) wv.loadURL(bm.url);
    });

    // Right-click opens custom context menu
    item.addEventListener('contextmenu', (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      showBookmarkContextMenu(e.clientX, e.clientY, bm.url);
    });

    bar.appendChild(item);
  });
}

// Open Bookmarks Page (Data URI tab)
function openBookmarksPage(): void {
  const bookmarksHtml = generateBookmarksPageHtml();
  const encodedUri = 'data:text/html;charset=utf-8,' + encodeURIComponent(bookmarksHtml);
  createTab(encodedUri);
}

function generateBookmarksPageHtml(): string {
  const bookmarks = getStoredBookmarks();
  const rows = bookmarks.map(item => {
    const iconUrl = item.faviconUrl || getFaviconUrl(item.url);
    return `
    <tr>
      <td style="padding: 12px; width: 24px;">
        ${iconUrl ? `<img src="${escapeHtml(iconUrl)}" width="16" height="16" style="vertical-align: middle;" />` : ''}
      </td>
      <td style="padding: 12px;">
        <a href="${escapeHtml(item.url)}" style="color: #1a0dab; text-decoration: none; font-size: 14px; font-weight: 500;">
          ${escapeHtml(item.title)}
        </a>
      </td>
      <td style="color: #70757a; font-size: 12px; padding: 12px; word-break: break-all;">${escapeHtml(item.url)}</td>
    </tr>
    `;
  }).join('');

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Bookmarks</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin: 0; padding: 40px; background: #f8f9fa; color: #202124; }
        .container { max-width: 900px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        h1 { font-weight: 400; margin-bottom: 20px; font-size: 24px; }
        table { width: 100%; border-collapse: collapse; }
        tr:hover { background-color: #f1f3f4; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Bookmarks</h1>
        <table>
          ${rows || '<tr><td colspan="3" style="padding: 20px; text-align: center; color: #5f6368;">No bookmarks added yet.</td></tr>'}
        </table>
      </div>
    </body>
    </html>
  `;
}

/* ==========================================================================
   Bookmark Context Menu Management
   ========================================================================== */

function hideBookmarkContextMenu(): void {
  const ctxMenu = getCtxMenu();
  if (ctxMenu) ctxMenu.classList.remove('show');
  selectedBookmarkUrl = null;
}

function showBookmarkContextMenu(x: number, y: number, url: string): void {
  const ctxMenu = getCtxMenu();
  if (!ctxMenu) return;

  selectedBookmarkUrl = url;
  ctxMenu.style.left = `${x}px`;
  ctxMenu.style.top = `${y}px`;
  ctxMenu.classList.add('show');
}


// Inside switchTab(tabId: string)
function switchTab(tabId: string): void {
  activeTabId = tabId;

  tabs.forEach(t => {
    if (t.id === tabId) {
      t.tabElem.classList.add('active');
      t.webview.classList.add('active');
      const currentUrl = t.webview.getURL() || '';
      urlBar.value = currentUrl;
      updateZoomDisplay(t.zoomFactor);

      // Update star icon for switched tab
      updateStarButtonUI(currentUrl);
    } else {
      t.tabElem.classList.remove('active');
      t.webview.classList.remove('active');
    }
  });

  closeFindBar();
}

function closeTab(tabId: string | null): void {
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

function toggleDevTools(): void {
  const wv = getActiveWebview();
  if (!wv) return;
  if (wv.isDevToolsOpened()) {
    wv.closeDevTools();
  } else {
    wv.openDevTools();
  }
}

function setZoom(delta: number): void {
  const tab = getActiveTab();
  if (!tab) return;

  tab.zoomFactor = Math.min(Math.max(0.5, tab.zoomFactor + delta), 3.0);
  tab.webview.setZoomFactor(tab.zoomFactor);
  updateZoomDisplay(tab.zoomFactor);
}

function updateZoomDisplay(factor: number): void {
  if (zoomLevelText) {
    zoomLevelText.textContent = Math.round(factor * 100) + '%';
  }
}

/* ==========================================================================
   History Tracking
   ========================================================================== */

function getStoredHistory(): HistoryEntry[] {
  try {
    const data = localStorage.getItem('browser_history');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function saveHistoryEntry(url: string, title: string): void {
  if (!url || url.startsWith('data:') || url === 'about:blank') return;

  const history = getStoredHistory();
  const newEntry: HistoryEntry = {
    url,
    title: title || url,
    timestamp: Date.now(),
  };

  if (history.length > 0 && history[0].url === url) {
    history[0].timestamp = newEntry.timestamp;
    history[0].title = newEntry.title;
  } else {
    history.unshift(newEntry);
  }

  if (history.length > 1000) history.pop();

  localStorage.setItem('browser_history', JSON.stringify(history));
}

function openHistoryPage(): void {
  const historyHtml = generateHistoryPageHtml();
  const encodedUri = 'data:text/html;charset=utf-8,' + encodeURIComponent(historyHtml);
  createTab(encodedUri);
}

function generateHistoryPageHtml(): string {
  const history = getStoredHistory();
  const rows = history.map(item => {
    const dateStr = new Date(item.timestamp).toLocaleString();
    return `
      <tr>
        <td style="color: #5f6368; font-size: 13px; padding: 12px; width: 180px;">${dateStr}</td>
        <td style="padding: 12px;"><a href="${escapeHtml(item.url)}" class="history-link" style="color: #1a0dab; text-decoration: none; font-size: 14px;">${escapeHtml(item.title)}</a></td>
        <td style="color: #70757a; font-size: 12px; padding: 12px; word-break: break-all;">${escapeHtml(item.url)}</td>
      </tr>
    `;
  }).join('');

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>History</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin: 0; padding: 40px; background: #f8f9fa; color: #202124; }
        .container { max-width: 900px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        h1 { font-weight: 400; margin-bottom: 20px; font-size: 24px; }
        table { width: 100%; border-collapse: collapse; }
        tr:hover { background-color: #f1f3f4; }
        button { background: #d93025; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer; font-size: 13px; margin-bottom: 20px; }
        button:hover { background: #c5221f; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>History</h1>
        <button onclick="localStorage.removeItem('browser_history'); location.reload();">Clear Browsing Data</button>
        <table>
          ${rows || '<tr><td colspan="3" style="padding: 20px; text-align: center; color: #5f6368;">No history yet.</td></tr>'}
        </table>
      </div>
    </body>
    </html>
  `;
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

/* ==========================================================================
   Event Bindings & Initialization
   ========================================================================== */

// Menu interactions
if (btnMenu && chromeMenu) {
  btnMenu.addEventListener('click', (e: MouseEvent) => {
    e.stopPropagation();
    chromeMenu.classList.toggle('show');
  });

  document.addEventListener('click', () => {
    chromeMenu.classList.remove('show');
    hideBookmarkContextMenu() 
  });
}

// Menu Actions
if (menuNewTab) menuNewTab.addEventListener('click', () => createTab());
if (menuCloseTab) menuCloseTab.addEventListener('click', () => closeTab(activeTabId));
if (menuDevtools) menuDevtools.addEventListener('click', () => toggleDevTools());

if (menuPrint) {
  menuPrint.addEventListener('click', () => {
    const wv = getActiveWebview();
    if (wv) wv.print();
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

// Find Bar UI Controls Setup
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

// Toolbar events
if (urlBar) {
  urlBar.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      let inputUrl = urlBar.value.trim();
      if (!/^https?:\/\//i.test(inputUrl)) {
        inputUrl = 'https://' + inputUrl;
      }
      const wv = getActiveWebview();
      if (wv) wv.loadURL(inputUrl);
    }
  });
}

if (btnBack) {
  btnBack.addEventListener('click', () => {
    const wv = getActiveWebview();
    if (wv && wv.canGoBack()) wv.goBack();
  });
}

if (btnForward) {
  btnForward.addEventListener('click', () => {
    const wv = getActiveWebview();
    if (wv && wv.canGoForward()) wv.goForward();
  });
}

if (btnReload) {
  btnReload.addEventListener('click', () => {
    const wv = getActiveWebview();
    if (wv) wv.reload();
  });
}

if (btnNewTab) btnNewTab.addEventListener('click', () => createTab());

// Bind Star Button Event
const starBtn = getStarBtn();
if (starBtn) {
  starBtn.addEventListener('click', () => {
    toggleBookmark();
  });
}

// Bind Menu Item & Shortcut
if (menuBookmarksBtn) {
  menuBookmarksBtn.addEventListener('click', () => {
    if (chromeMenu) chromeMenu.classList.remove('show');
    openBookmarksPage();
  });
}

// Bookmarks context menu - Bind Edit option
const ctxEdit = getCtxEdit();
if (ctxEdit) {
  ctxEdit.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!selectedBookmarkUrl) return;

    const bookmarks = getStoredBookmarks();
    const target = bookmarks.find(b => b.url === selectedBookmarkUrl);
    if (!target) return;

    const newTitle = prompt('Edit Bookmark Title:', target.title);
    if (newTitle !== null && newTitle.trim() !== '') {
      target.title = newTitle.trim();
      localStorage.setItem('browser_bookmarks', JSON.stringify(bookmarks));
      renderBookmarksBar();
    }
    hideBookmarkContextMenu();
  });
}

// Bookmarks context menu -  Bind Delete option
const ctxDelete = getCtxDelete();
if (ctxDelete) {
  ctxDelete.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!selectedBookmarkUrl) return;

    let bookmarks = getStoredBookmarks();
    bookmarks = bookmarks.filter(b => b.url !== selectedBookmarkUrl);
    localStorage.setItem('browser_bookmarks', JSON.stringify(bookmarks));

    renderBookmarksBar();

    const wv = getActiveWebview();
    if (wv) updateStarButtonUI(wv.getURL());

    hideBookmarkContextMenu();
  });
}

// Global Keyboard Shortcuts
window.addEventListener('keydown', (e: KeyboardEvent) => {
  const isCmdOrCtrl = e.ctrlKey || e.metaKey;

  // Find in page (Ctrl+F / Cmd+F)
  if (isCmdOrCtrl && e.key.toLowerCase() === 'f') {
    e.preventDefault();
    openFindBar();
  }
  // History (Ctrl+H / Cmd+H)
  else if (isCmdOrCtrl && e.key.toLowerCase() === 'h') {
    e.preventDefault();
    openHistoryPage();
  }
  // DevTools
  else if (e.key === 'F12' || (isCmdOrCtrl && e.shiftKey && e.key.toLowerCase() === 'i')) {
    e.preventDefault();
    toggleDevTools();
  }
  // New Tab
  else if (isCmdOrCtrl && e.key.toLowerCase() === 't') {
    e.preventDefault();
    createTab();
  }
  // Close Tab
  else if (isCmdOrCtrl && e.key.toLowerCase() === 'w') {
    e.preventDefault();
    closeTab(activeTabId);
  }

  //Bookmarks
  else if (isCmdOrCtrl && e.shiftKey && e.key.toLowerCase() === 'o') {
    e.preventDefault();
    openBookmarksPage();
  }

  // Reload
  else if ((isCmdOrCtrl && e.key.toLowerCase() === 'r') || e.key === 'F5') {
    e.preventDefault();
    const wv = getActiveWebview();
    if (wv) wv.reload();
  }
  // Focus URL bar
  else if (isCmdOrCtrl && e.key.toLowerCase() === 'l') {
    e.preventDefault();
    if (urlBar) {
      urlBar.focus();
      urlBar.select();
    }
  }
  // Back / Forward
  else if (e.altKey && e.key === 'ArrowLeft') {
    e.preventDefault();
    const wv = getActiveWebview();
    if (wv && wv.canGoBack()) wv.goBack();
  } else if (e.altKey && e.key === 'ArrowRight') {
    e.preventDefault();
    const wv = getActiveWebview();
    if (wv && wv.canGoForward()) wv.goForward();
  }
  // Escape key closes find bar if active
  else if (e.key === 'Escape') {
    const findBar = getFindBar();
    if (findBar && findBar.classList.contains('show')) {
      closeFindBar();
    }
  }
});

// Initialize first tab
createTab();

// Initial render on browser launch
renderBookmarksBar();