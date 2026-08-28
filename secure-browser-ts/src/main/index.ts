import { app } from 'electron';
import log from 'electron-log/node';
import { applyPrivacySwitches } from './privacy-switches';
import { registerWebviewPreload, createMainWindow } from './window-manager';

log.info('Application starting...');

applyPrivacySwitches();
registerWebviewPreload();

app.whenReady().then(createMainWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

process.on('uncaughtException', (error) => {
  log.error('Uncaught exception: ', error);
});
