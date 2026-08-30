import { btnShield, getShieldBadge } from '../dom';

let blockedCount = 0;

export function initTrackerBlocking(): void {
  window.dataAPI.onTrackerBlocked(() => {
    blockedCount++;
    const badge = getShieldBadge();
    if (badge) {
      badge.textContent = String(blockedCount);
      badge.style.display = 'block';
    }
    if (btnShield) btnShield.title = `Trackers blocked: ${blockedCount}`;
  });
}
