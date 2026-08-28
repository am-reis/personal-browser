import { zoomLevelText } from '../dom';
import { getActiveTab } from '../state';
import { safeWebviewCall } from '../webview-utils';

export function setZoom(delta: number): void {
  const tab = getActiveTab();
  if (!tab) return;

  tab.zoomFactor = Math.min(Math.max(0.5, tab.zoomFactor + delta), 3.0);
  safeWebviewCall(tab.webview, wv => wv.setZoomFactor(tab.zoomFactor), undefined);
  updateZoomDisplay(tab.zoomFactor);
}

export function updateZoomDisplay(factor: number): void {
  if (zoomLevelText) {
    zoomLevelText.textContent = Math.round(factor * 100) + '%';
  }
}
