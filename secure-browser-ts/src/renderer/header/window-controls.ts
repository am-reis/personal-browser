import { winMinimizeBtn, winMaximizeBtn, winCloseBtn } from '../dom';

export function initWindowControls(): void {
  if (winMinimizeBtn) {
    winMinimizeBtn.addEventListener('click', () => window.dataAPI.minimizeWindow());
  }
  if (winMaximizeBtn) {
    winMaximizeBtn.addEventListener('click', () => window.dataAPI.toggleMaximizeWindow());
  }
  if (winCloseBtn) {
    winCloseBtn.addEventListener('click', () => window.dataAPI.closeWindow());
  }
}
