export const tabsList = document.getElementById('tabs-list') as HTMLDivElement;
export const viewsContainer = document.getElementById('views-container') as HTMLDivElement;
export const btnNewTab = document.getElementById('btn-new-tab') as HTMLButtonElement;
export const urlBar = document.getElementById('url-bar') as HTMLInputElement;
export const btnBack = document.getElementById('btn-back') as HTMLButtonElement;
export const btnForward = document.getElementById('btn-forward') as HTMLButtonElement;
export const btnReload = document.getElementById('btn-reload') as HTMLButtonElement;

export const btnMenu = document.getElementById('btn-menu') as HTMLButtonElement;
export const chromeMenu = document.getElementById('chrome-menu') as HTMLDivElement;
export const menuNewTab = document.getElementById('menu-new-tab') as HTMLDivElement;
export const menuPrint = document.getElementById('menu-print') as HTMLDivElement;
export const menuFind = document.getElementById('menu-find') as HTMLDivElement;
export const menuDevtools = document.getElementById('menu-devtools') as HTMLDivElement;
export const menuCloseTab = document.getElementById('menu-close-tab') as HTMLDivElement;
export const menuZoomIn = document.getElementById('menu-zoom-in') as HTMLButtonElement;
export const menuZoomOut = document.getElementById('menu-zoom-out') as HTMLButtonElement;

export const menuHistoryBtn = document.getElementById('menu-history') as HTMLDivElement;
export const menuBookmarksBtn = document.getElementById('menu-bookmarks') as HTMLDivElement | null;
export const menuLockBtn = document.getElementById('menu-lock') as HTMLDivElement | null;

export const zoomLevelText = document.getElementById('zoom-level') as HTMLSpanElement;

// Find on Page (null-safe: the find bar can be absent from a given layout)
export const getFindBar = () => document.getElementById('find-bar') as HTMLDivElement | null;
export const getFindInput = () => document.getElementById('find-input') as HTMLInputElement | null;
export const getFindCount = () => document.getElementById('find-count') as HTMLSpanElement | null;
export const getFindPrevBtn = () => document.getElementById('find-prev') as HTMLButtonElement | null;
export const getFindNextBtn = () => document.getElementById('find-next') as HTMLButtonElement | null;
export const getFindCloseBtn = () => document.getElementById('find-close') as HTMLButtonElement | null;

// Bookmarks / Favorites
export const getStarBtn = () => document.getElementById('btn-star') as HTMLButtonElement | null;
export const getBookmarksBar = () => document.getElementById('bookmarks-bar') as HTMLDivElement | null;

// Bookmarks context menu
export const getCtxMenu = () => document.getElementById('bookmark-context-menu') as HTMLDivElement | null;
export const getCtxEdit = () => document.getElementById('ctx-edit-bookmark') as HTMLDivElement | null;
export const getCtxDelete = () => document.getElementById('ctx-delete-bookmark') as HTMLDivElement | null;

export function escapeHtml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}
