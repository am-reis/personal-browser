import { browserHeader, tabListContainer, tabListLockBtn, tabListFoldIcon, tabListFoldLabel, tabScrollLeftBtn, tabScrollRightBtn, tabsListScroll } from '../dom';
import { tabs, activeTabId } from '../state';

const SCROLL_STEP_PX = 150;

let isHovering = false;
let isLocked = false;

function updateExpandedState(): void {
  const expanded = isHovering || isLocked;
  if (tabListContainer) tabListContainer.classList.toggle('expanded', expanded);
  if (browserHeader) browserHeader.classList.toggle('tablist-expanded', expanded);
  if (tabListLockBtn) tabListLockBtn.classList.toggle('locked', isLocked);
}

// Called by tab-manager after selecting a tab, or the "collapse on tab
// click" part of the spec - forces a full collapse regardless of any
// residual hover/lock state.
export function collapseTabList(): void {
  isHovering = false;
  isLocked = false;
  updateExpandedState();
}

// Called by tab-manager whenever the tab list changes shape (create/close/
// switch) or the active/next tab's title changes.
export function updateTabListFoldLabel(): void {
  if (!tabListFoldLabel) return;

  if (tabs.length <= 1) {
    tabListFoldLabel.textContent = 'New Tab';
    return;
  }

  const activeIndex = tabs.findIndex(t => t.id === activeTabId);
  const nextIndex = activeIndex >= 0 ? (activeIndex + 1) % tabs.length : 0;
  const nextTab = tabs[nextIndex];
  const nextTitle = nextTab.tabElem.querySelector('.tab-title')?.textContent?.trim() || 'Untitled';
  const hiddenCount = tabs.length - 2;

  const treatedNextTitle = nextTitle.length > 30 ? nextTitle.substring(0, 30).concat("...") : nextTitle; 

  tabListFoldLabel.textContent = hiddenCount > 0 ? `${treatedNextTitle} (+${hiddenCount})` : treatedNextTitle;
}

export function initTabListFold(): void {
  if (!tabListContainer) return;

  tabListContainer.addEventListener('mouseenter', () => {
    isHovering = true;
    updateExpandedState();
  });

  tabListContainer.addEventListener('mouseleave', () => {
    isHovering = false;
    updateExpandedState();
  });

  if (tabListLockBtn) {
    tabListLockBtn.addEventListener('click', (e: MouseEvent) => {
      e.stopPropagation();
      isLocked = !isLocked;
      updateExpandedState();
    });
  }

  if (tabListFoldIcon) {
    tabListFoldIcon.addEventListener('click', (e: MouseEvent) => {
      e.stopPropagation();

      if (tabs.length <= 1) {
        // Same effect as clicking the '+' button - avoids importing
        // tab-manager here (which already imports from this module).
        document.getElementById('btn-new-tab')?.click();
        return;
      }

      isLocked = !isLocked;
      updateExpandedState();
    });
  }

  // Clicking anywhere else while locked open closes it again. Scroll-arrow
  // clicks stop propagation (below) so repeated scrolling doesn't dismiss it.
  document.addEventListener('click', () => {
    if (isLocked) {
      isLocked = false;
      updateExpandedState();
    }
  });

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

  updateTabListFoldLabel();
}
