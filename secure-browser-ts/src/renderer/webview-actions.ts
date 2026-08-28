import { getActiveWebview } from './state';
import { safeWebviewCall } from './webview-utils';

export function toggleDevTools(): void {
  const wv = getActiveWebview();
  if (!wv) return;
  safeWebviewCall(wv, w => {
    if (w.isDevToolsOpened()) {
      w.closeDevTools();
    } else {
      w.openDevTools();
    }
  }, undefined);
}
