import { session, dialog, Session } from 'electron';

// Permissions that are never useful for a personal single-purpose browser
// and carry outsized abuse potential - denied without prompting.
const ALWAYS_DENY = new Set([
  'midiSysex',
  'pointerLock',
  'hid',
  'serial',
  'usb',
  'window-management'
]);

export function registerPermissionHandler(target?: Session): void {
  const sess = target ?? session.defaultSession;
  sess.setPermissionRequestHandler((webContents, permission, callback, details) => {
    if (ALWAYS_DENY.has(permission)) {
      callback(false);
      return;
    }

    const requestingUrl = details.requestingUrl || webContents.getURL();
    let originLabel = requestingUrl;
    try {
      originLabel = new URL(requestingUrl).origin;
    } catch {
      // keep raw URL if it doesn't parse
    }

    const choice = dialog.showMessageBoxSync({
      type: 'question',
      buttons: ['Block', 'Allow'],
      defaultId: 0,
      cancelId: 0,
      title: 'Permission Request',
      message: `${originLabel} wants to use: ${permission}`
    });

    callback(choice === 1);
  });
}
