import { app, BrowserWindow, session, Menu, MenuItem } from 'electron';
import * as path from 'path';
import { applySessionProtections } from './session-protections';
import { registerDownloadHandler } from './downloads';
import { SessionTab } from '../shared/types';

const ICON_PATH = path.join(app.getAppPath(), 'build', 'icon.png');

export function registerWebviewPreload(): void {
  app.on('web-contents-created', (_event, contents) => {
    contents.on('will-attach-webview', (_wawevent, webPreferences, _params) => {
      webPreferences.preload = path.join(__dirname, '..', 'preload', 'privacy-defenses.js');
      webPreferences.contextIsolation = true;
    });
  });
}

export function createLockWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 380,
    height: 420,
    resizable: false,
    autoHideMenuBar: true,
    title: 'Secure Browser',
    icon: ICON_PATH,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, '..', 'lock', 'preload.js')
    }
  });

  win.loadFile(path.join(__dirname, '..', 'lock', 'index.html'));
  return win;
}

function attachBrowserWindowDefaults(win: BrowserWindow): void {
  win.setContentProtection(true);
  win.webContents.on('console-message', (_e, level, message, line, sourceId) => {
    // eslint-disable-next-line no-console
    console.log(`[renderer:${level}] ${message} (${sourceId}:${line})`);
  });

  // Right-click context menu for the HOST window's own UI (url bar, panel
  // inputs, etc) - previously only webview guest content had one. Only
  // shown for editable fields, matching what a right-click on a text
  // input should offer.
  win.webContents.on('context-menu', (_e, params) => {
    if (!params.isEditable) return;

    const menu = new Menu();
    menu.append(new MenuItem({ label: 'Cut', role: 'cut', enabled: params.editFlags.canCut }));
    menu.append(new MenuItem({ label: 'Copy', role: 'copy', enabled: params.editFlags.canCopy }));
    menu.append(new MenuItem({ label: 'Paste', role: 'paste', enabled: params.editFlags.canPaste }));
    menu.append(new MenuItem({ label: 'Select All', role: 'selectAll' }));
    menu.popup();
  });
}

// Webview guests have their own separate webContents - console output from
// inside a <webview> (including its preload) does NOT bubble up to the host
// window's webContents 'console-message' event above, so it needs its own
// forwarder to be visible in the main process's own stdout/logs.
app.on('web-contents-created', (_event, contents) => {
  if (contents.getType() !== 'webview') return;
  contents.on('console-message', (_e, level, message, line, sourceId) => {
    // eslint-disable-next-line no-console
    console.log(`[webview:${level}] ${message} (${sourceId}:${line})`);
  });
});

// One-shot hand-off for tabs carried over when a window switches mode
// (see app:switch-mode) - a token is embedded in the new window's URL, the
// renderer redeems it once via IPC, and the entry is deleted immediately.
const handoffTabs = new Map<string, SessionTab[]>();
let handoffCounter = 0;

export function storeHandoffTabs(tabs: SessionTab[]): string {
  const token = `handoff-${Date.now()}-${handoffCounter++}`;
  handoffTabs.set(token, tabs);
  return token;
}

export function consumeHandoffTabs(token: string): SessionTab[] {
  const tabs = handoffTabs.get(token) || [];
  handoffTabs.delete(token);
  return tabs;
}

export interface CreateWindowOptions {
  incognito: boolean;
  handoffToken?: string;
}

let partitionCounter = 0;

export function createBrowserWindow(opts: CreateWindowOptions): BrowserWindow {
  const isIncognito = opts.incognito;
  const partitionName = isIncognito ? `incognito-${Date.now()}-${partitionCounter++}` : '';
  const sess = isIncognito ? session.fromPartition(partitionName) : session.defaultSession;

  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    title: isIncognito ? 'Secure Browser (Incognito)' : 'Secure Browser',
    autoHideMenuBar: true,
    icon: ICON_PATH,
    // Fully custom chrome: no native title bar or window controls at all.
    // Our own #window-controls (minimize/maximize/close) and #drag-region
    // in index.html replace them, on every platform, so behavior is
    // consistent rather than mimicking any particular OS's native look.
    frame: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webviewTag: true,
      preload: path.join(__dirname, '..', 'preload', 'app-bridge.js')
    }
  });

  attachBrowserWindowDefaults(win);
  applySessionProtections(sess, url => win.webContents.send('blocking:update', url));
  registerDownloadHandler(() => win, sess);

  const query = new URLSearchParams();
  query.set('incognito', isIncognito ? '1' : '0');
  if (isIncognito) query.set('partition', partitionName);
  if (opts.handoffToken) query.set('handoff', opts.handoffToken);

  win.loadFile(path.join(__dirname, '..', 'index.html'), { search: query.toString() });

  return win;
}
