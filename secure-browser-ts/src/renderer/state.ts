// Type-only import: pulls in Electron's ambient `Electron.*` type namespace
// (e.g. Electron.WebviewTag) without emitting any runtime code or bundling
// Node-only APIs into the renderer.
import type {} from 'electron';

export interface TabData {
  id: string;
  tabElem: HTMLDivElement;
  webview: Electron.WebviewTag;
  zoomFactor: number;
  pinned: boolean;
  muted: boolean;
}

export const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

const params = new URLSearchParams(window.location.search);
export const IS_INCOGNITO = params.get('incognito') === '1';
export const INCOGNITO_PARTITION = params.get('partition') || '';

export const tabs: TabData[] = [];
export let activeTabId: string | null = null;

export function setActiveTabId(id: string | null): void {
  activeTabId = id;
}

export function getActiveTab(): TabData | undefined {
  return tabs.find(t => t.id === activeTabId);
}

export function getActiveWebview(): Electron.WebviewTag | null {
  const activeObj = getActiveTab();
  return activeObj ? activeObj.webview : null;
}
