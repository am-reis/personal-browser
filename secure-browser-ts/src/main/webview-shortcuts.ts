import { app, Input } from 'electron';

const SHORTCUT_KEYS = new Set(['f', 'h', 't', 'w', 'o', 'l', 'n', 'r', 'i']);

function isRecognizedShortcut(input: Input): boolean {
  if (input.type !== 'keyDown') return false;

  const isCmdOrCtrl = input.control || input.meta;
  const key = input.key.toLowerCase();

  if (isCmdOrCtrl && SHORTCUT_KEYS.has(key)) return true;
  if (input.key === 'F12' || input.key === 'F5') return true;
  if (input.alt && (input.key === 'ArrowLeft' || input.key === 'ArrowRight')) return true;
  if (input.key === 'Escape') return true;

  return false;
}

// Keystrokes inside a <webview>'s content never bubble up to the host
// window's `keydown` listener - they belong to a separate guest webContents.
// Without this, every keyboard shortcut only worked while focus happened to
// be on host-level chrome (like the url bar), not while actually browsing.
export function registerWebviewShortcutForwarding(): void {
  app.on('web-contents-created', (_event, contents) => {
    if (contents.getType() !== 'webview') return;

    contents.on('before-input-event', (event, input) => {
      if (!isRecognizedShortcut(input)) return;

      event.preventDefault();
      contents.hostWebContents?.send('shortcut:input', {
        key: input.key,
        control: input.control,
        meta: input.meta,
        shift: input.shift,
        alt: input.alt
      });
    });
  });
}
