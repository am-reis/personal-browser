import { app, BrowserWindow, session } from 'electron';
import * as path from 'path';
import { applySessionProtections } from './session-protections';

// Attach the privacy-defense preload to every <webview> tag created in any window.
// NOTE: contextIsolation is kept true here (the original code disabled it for
// webviews, which defeated the isolation set on the host window).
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
}

export function createMainWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    title: 'Secure Browser',
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webviewTag: true,
      preload: path.join(__dirname, '..', 'preload', 'app-bridge.js')
    }
  });

  attachBrowserWindowDefaults(win);
  applySessionProtections(session.defaultSession, url => win.webContents.send('blocking:update', url));

  win.loadFile(path.join(__dirname, '..', 'index.html'));

  return win;
}

let incognitoCounter = 0;

// Each incognito window gets its own fully isolated, in-memory (non-`persist:`)
// partition - closer to a fresh private-browsing profile than to Chrome's
// "shared incognito session across windows" model, and simpler to reason
// about for a personal browser.
export function createIncognitoWindow(): BrowserWindow {
  const partitionName = `incognito-${Date.now()}-${incognitoCounter++}`;
  const incognitoSession = session.fromPartition(partitionName);

  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    title: 'Secure Browser (Incognito)',
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webviewTag: true,
      preload: path.join(__dirname, '..', 'preload', 'app-bridge.js')
    }
  });

  attachBrowserWindowDefaults(win);
  applySessionProtections(incognitoSession, url => win.webContents.send('blocking:update', url));

  win.loadFile(path.join(__dirname, '..', 'index.html'), {
    search: `incognito=1&partition=${encodeURIComponent(partitionName)}`
  });

  return win;
}
