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
export const menuIncognitoBtn = document.getElementById('menu-incognito') as HTMLDivElement | null;
export const menuIncognitoLabel = document.getElementById('menu-incognito-label') as HTMLSpanElement | null;

// Home / mode indicator
export const btnHome = document.getElementById('btn-home') as HTMLButtonElement | null;
export const modeIndicator = document.getElementById('mode-indicator') as HTMLButtonElement | null;

// Browser header layout: current-tab (hover-expand address bar) and
// tab-list-container (fold/expand tab strip)
export const browserHeader = document.getElementById('browser-header') as HTMLDivElement | null;
export const currentTab = document.getElementById('current-tab') as HTMLDivElement | null;

/////>>>>>>>>>>>>>>>>>>
export const currentTabLabel = document.getElementById('current-tab-label') as HTMLDivElement | null;


export const currentTabHoverContainer = document.getElementById('currtab-hover-container') as HTMLDivElement | null;
/////<<<<<<<<<<<<<<<<<<

export const currentTabTitle = document.getElementById('current-tab-title') as HTMLSpanElement | null;
export const currentTabHostname = document.getElementById('current-tab-hostname') as HTMLSpanElement | null;
export const currentTabCloseBtn = document.getElementById('current-tab-close') as HTMLButtonElement | null;
export const tabListContainer = document.getElementById('tab-list-container') as HTMLDivElement | null;
export const tabListLockBtn = document.getElementById('tab-list-lock-btn') as HTMLButtonElement | null;
export const tabListFoldIcon = document.getElementById('tab-list-fold-icon') as HTMLButtonElement | null;
export const tabScrollLeftBtn = document.getElementById('tab-scroll-left') as HTMLButtonElement | null;
export const tabScrollRightBtn = document.getElementById('tab-scroll-right') as HTMLButtonElement | null;
export const tabsListScroll = document.getElementById('tabs-list-scroll') as HTMLDivElement | null;
export const btnFavoritesToggle = document.getElementById('btn-favorites-toggle') as HTMLButtonElement | null;
export const tabListFoldLabel = document.getElementById('tab-list-fold-label') as HTMLSpanElement | null;
export const tabScrollGroup = document.getElementById('tab-scroll-group') as HTMLDivElement | null;

// Window controls (custom, since the window is frame:false)
export const dragRegion = document.getElementById('drag-region') as HTMLDivElement | null;
export const winMinimizeBtn = document.getElementById('win-minimize') as HTMLButtonElement | null;
export const winMaximizeBtn = document.getElementById('win-maximize') as HTMLButtonElement | null;
export const winCloseBtn = document.getElementById('win-close') as HTMLButtonElement | null;

// Tracker blocking
export const btnShield = document.getElementById('btn-shield') as HTMLButtonElement | null;
export const getShieldBadge = () => document.getElementById('shield-badge') as HTMLSpanElement | null;
export const getShieldPanel = () => document.getElementById('shield-panel') as HTMLDivElement | null;
export const getShieldEnabledToggle = () => document.getElementById('shield-enabled-toggle') as HTMLInputElement | null;
export const getShieldSpoofToggle = () => document.getElementById('shield-spoof-toggle') as HTMLInputElement | null;
export const getShieldDefaultListEl = () => document.getElementById('shield-default-list') as HTMLDivElement | null;
export const getShieldCustomListEl = () => document.getElementById('shield-custom-list') as HTMLDivElement | null;
export const getShieldAddInput = () => document.getElementById('shield-add-input') as HTMLInputElement | null;
export const getShieldAddBtn = () => document.getElementById('shield-add-btn') as HTMLButtonElement | null;
export const getShieldLogList = () => document.getElementById('shield-log-list') as HTMLDivElement | null;
export const getShieldClearLog = () => document.getElementById('shield-clear-log') as HTMLButtonElement | null;

// Settings
export const btnSettings = document.getElementById('btn-settings') as HTMLButtonElement | null;
export const getSettingsPanel = () => document.getElementById('settings-panel') as HTMLDivElement | null;
export const getSettingsHomepage = () => document.getElementById('settings-homepage') as HTMLInputElement | null;
export const getSettingsNewTabFavorites = () => document.getElementById('settings-newtab-favorites') as HTMLInputElement | null;
export const getSettingsNewTabHomepage = () => document.getElementById('settings-newtab-homepage') as HTMLInputElement | null;
export const getSettingsSaveBtn = () => document.getElementById('settings-save-btn') as HTMLButtonElement | null;
export const getSettingsSavedNote = () => document.getElementById('settings-saved-note') as HTMLSpanElement | null;

// URL bar suggestions
export const getUrlSuggestionsEl = () => document.getElementById('url-suggestions') as HTMLDivElement | null;

// Site Settings (permissions + cache/site data)
export const menuSiteSettingsBtn = document.getElementById('menu-site-settings') as HTMLDivElement | null;
export const getPermissionsPanel = () => document.getElementById('permissions-panel') as HTMLDivElement | null;
export const getPermissionsCloseBtn = () => document.getElementById('permissions-close-btn') as HTMLButtonElement | null;
export const getPermissionsList = () => document.getElementById('permissions-list') as HTMLDivElement | null;
export const getPermissionsClearAllBtn = () => document.getElementById('permissions-clear-all-btn') as HTMLButtonElement | null;
export const getPermissionsAddOrigin = () => document.getElementById('permissions-add-origin') as HTMLInputElement | null;
export const getPermissionsAddType = () => document.getElementById('permissions-add-type') as HTMLSelectElement | null;
export const getPermissionsAddAllowBtn = () => document.getElementById('permissions-add-allow-btn') as HTMLButtonElement | null;
export const getPermissionsAddBlockBtn = () => document.getElementById('permissions-add-block-btn') as HTMLButtonElement | null;
export const getSiteDataCacheSize = () => document.getElementById('site-data-cache-size') as HTMLDivElement | null;
export const getSiteDataClearCacheBtn = () => document.getElementById('site-data-clear-cache-btn') as HTMLButtonElement | null;
export const getSiteDataClearAllBtn = () => document.getElementById('site-data-clear-all-btn') as HTMLButtonElement | null;
export const getSiteDataDomainList = () => document.getElementById('site-data-domain-list') as HTMLDivElement | null;

// Downloads
export const btnDownloads = document.getElementById('btn-downloads') as HTMLButtonElement | null;
export const getDownloadsBadge = () => document.getElementById('downloads-badge') as HTMLSpanElement | null;
export const getDownloadsPanel = () => document.getElementById('downloads-panel') as HTMLDivElement | null;
export const getDownloadsList = () => document.getElementById('downloads-list') as HTMLDivElement | null;

// Tab context menu
export const getTabCtxMenu = () => document.getElementById('tab-context-menu') as HTMLDivElement | null;
export const getTabCtxDuplicate = () => document.getElementById('ctx-tab-duplicate') as HTMLDivElement | null;
export const getTabCtxPin = () => document.getElementById('ctx-tab-pin') as HTMLDivElement | null;
export const getTabCtxMute = () => document.getElementById('ctx-tab-mute') as HTMLDivElement | null;
export const getTabCtxCloseOthers = () => document.getElementById('ctx-tab-close-others') as HTMLDivElement | null;
export const getTabCtxClose = () => document.getElementById('ctx-tab-close') as HTMLDivElement | null;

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
export const getBookmarksBarWrapper = () => document.getElementById('bookmarks-bar-wrapper') as HTMLDivElement | null;
export const getBookmarksScrollLeft = () => document.getElementById('bookmarks-scroll-left') as HTMLButtonElement | null;
export const getBookmarksScrollRight = () => document.getElementById('bookmarks-scroll-right') as HTMLButtonElement | null;

// Bookmarks context menu
export const getCtxMenu = () => document.getElementById('bookmark-context-menu') as HTMLDivElement | null;
export const getCtxEdit = () => document.getElementById('ctx-edit-bookmark') as HTMLDivElement | null;
export const getCtxDelete = () => document.getElementById('ctx-delete-bookmark') as HTMLDivElement | null;

export function escapeHtml(str: string): string {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}
