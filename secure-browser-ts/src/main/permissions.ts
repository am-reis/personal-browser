import { session, dialog, Session } from 'electron';
import { findDecision, saveDecision } from './data/permissions-repo';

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

function originOf(url: string): string {
  try {
    return new URL(url).origin;
  } catch {
    return url;
  }
}

export function registerPermissionHandler(target?: Session): void {
  const sess = target ?? session.defaultSession;

  sess.setPermissionRequestHandler((webContents, permission, callback, details) => {
    if (ALWAYS_DENY.has(permission)) {
      callback(false);
      return;
    }

    const origin = originOf(details.requestingUrl || webContents.getURL());

    const remembered = findDecision(origin, permission);
    if (remembered !== undefined) {
      callback(remembered);
      return;
    }

    // Async so we can offer a "remember this decision" checkbox - the
    // permission API allows calling `callback` at any later point, it
    // doesn't have to happen synchronously within this handler.
    dialog.showMessageBox({
      type: 'question',
      buttons: ['Block', 'Allow'],
      defaultId: 0,
      cancelId: 0,
      title: 'Permission Request',
      message: `${origin} wants to use: ${permission}`,
      checkboxLabel: 'Remember this decision for this site',
      checkboxChecked: true
    }).then(result => {
      const allowed = result.response === 1;
      if (result.checkboxChecked) {
        saveDecision(origin, permission, allowed);
      }
      callback(allowed);
    }).catch(() => callback(false));
  });
}
