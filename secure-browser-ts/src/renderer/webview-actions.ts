import { getActiveWebview } from './state';

export function toggleDevTools(): void {
  const wv = getActiveWebview();
  if (!wv) return;
  if (wv.isDevToolsOpened()) {
    wv.closeDevTools();
  } else {
    wv.openDevTools();
  }
}
