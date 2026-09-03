import { browserHeader, tabListContainer, tabScrollLeftBtn, tabScrollRightBtn, tabsListScroll } from '../dom';

const SCROLL_STEP_PX = 150;

function setExpanded(expanded: boolean): void {
  if (tabListContainer) tabListContainer.classList.toggle('expanded', expanded);
  if (browserHeader) browserHeader.classList.toggle('tablist-expanded', expanded);
}

export function collapseTabList(): void {
  setExpanded(false);
}

export function initTabListFold(): void {
  if (!tabListContainer) return;

  tabListContainer.addEventListener('mouseenter', () => setExpanded(true));
  tabListContainer.addEventListener('mouseleave', () => setExpanded(false));

  // Selecting a tab (see tab-manager.ts's click handler, which calls
  // collapseTabList() after switching) also folds it back, per spec.

  if (tabScrollLeftBtn) {
    tabScrollLeftBtn.addEventListener('click', (e: MouseEvent) => {
      e.stopPropagation();
      tabsListScroll?.scrollBy({ left: -SCROLL_STEP_PX, behavior: 'smooth' });
    });
  }

  if (tabScrollRightBtn) {
    tabScrollRightBtn.addEventListener('click', (e: MouseEvent) => {
      e.stopPropagation();
      tabsListScroll?.scrollBy({ left: SCROLL_STEP_PX, behavior: 'smooth' });
    });
  }
}
