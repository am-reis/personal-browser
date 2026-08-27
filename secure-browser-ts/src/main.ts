import { app, BrowserWindow, session } from 'electron';
import * as path from 'path';
import log from 'electron-log/node';

// Optional: Configure where logs are saved or their detail level
log.info('Application starting...');


// --- Privacy & Fingerprint Defense Switches ---
// 1. Enable Encrypted Client Hello (ECH)
app.commandLine.appendSwitch('enable-features', 'EncryptedClientHello');

// 2. Disable WebRTC IP Leakage (prevents exposing internal LAN IPs to websites)
app.commandLine.appendSwitch('force-webrtc-ip-handling-policy', 'disable_non_proxied_udp');

// 3. Disable telemetry & fingerprintable features
app.commandLine.appendSwitch('disable-speech-api');
app.commandLine.appendSwitch('no-pings'); // Blocks hyperlink auditing (<a ping>)

// Add this in main.ts inside or right before createWindow():
app.on('web-contents-created', (_event, contents) => {
  contents.on('will-attach-webview', (_wawevent, webPreferences, _params) => {
    // Attach the compiled JavaScript preload file safely from Main process
    webPreferences.preload = path.join(__dirname, 'preload-privacy.js');
    webPreferences.contextIsolation = false;
  });
});

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    title: 'Secure Browser',
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webviewTag: true
    }
  });

  win.setContentProtection(true);

  // Enforce Privacy Headers
  const defaultSession = session.defaultSession;
  defaultSession.webRequest.onBeforeSendHeaders((details, callback) => {
    details.requestHeaders['DNT'] = '1';
    details.requestHeaders['Sec-GPC'] = '1';
    details.requestHeaders['Sec-CH-UA'] = '"Chromium";v="124", "Google Chrome";v="124", "Not-A.Brand";v="99"';
    details.requestHeaders['Sec-CH-UA-Platform'] = '"Windows"';
    details.requestHeaders['Sec-CH-UA-Mobile'] = '?0';
    callback({ cancel: false, requestHeaders: details.requestHeaders });
  });

  win.loadFile(path.join(__dirname, 'index.html'));
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

process.on('uncaughtException', (error) => {
  log.error('Uncaught exception: ', error);
});