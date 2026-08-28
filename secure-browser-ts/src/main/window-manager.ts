import { app, BrowserWindow, session } from 'electron';
import * as path from 'path';
import { hardenSession } from './session-hardening';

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

  win.setContentProtection(true);

  win.webContents.on('console-message', (_e, level, message, line, sourceId) => {
    // eslint-disable-next-line no-console
    console.log(`[renderer:${level}] ${message} (${sourceId}:${line})`);
  });

  hardenSession(session.defaultSession);

  win.loadFile(path.join(__dirname, '..', 'index.html'));

  return win;
}
