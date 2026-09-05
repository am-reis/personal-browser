import { browserHeader, currentTab, currentTabLabel, currentTabCloseBtn, urlBar } from '../dom';

let isHovering = false;
let isFocused = false;

function updateExpandedState(): void {
  const expanded = isHovering || isFocused;

  if (currentTab) currentTab.classList.toggle('expanded', expanded);
  if (browserHeader) browserHeader.classList.toggle('address-expanded', expanded);
}

export function initCurrentTab(): void {
  if (!currentTab) return;

  // Only the label sub-component (title+hostname) is the hover trigger for
  // expanding into the url bar - hovering elsewhere in the current-tab pill
  // (padding, the close button's area, etc) does nothing.
  if (currentTabLabel) {
    currentTabLabel.addEventListener('mouseenter', () => {
      isHovering = true;
      updateExpandedState();
    });

    currentTabLabel.addEventListener('mouseleave', () => {
      isHovering = false;
      updateExpandedState();
    });
  }

  if (urlBar) {
    urlBar.addEventListener('focus', () => {
      isFocused = true;
      updateExpandedState();
    });

    urlBar.addEventListener('blur', () => {
      isFocused = false;
      updateExpandedState();
    });
  }

  if (currentTabCloseBtn) {
    currentTabCloseBtn.addEventListener('click', (e: MouseEvent) => {
      e.stopPropagation();
      // Reuses the menu's already-wired close-tab action rather than
      // importing tab-manager directly here, which already imports from
      // this module (updateCurrentTabLabel) - avoids a circular import.
      document.getElementById('menu-close-tab')?.click();
    });
  }
}

// Called by tab-manager whenever the active tab's title/URL changes, to
// keep the collapsed label (shown when not hovering/focused) up to date.
export function updateCurrentTabLabel(title: string, url: string): void {
  const titleEl = document.getElementById('current-tab-title');
  const hostnameEl = document.getElementById('current-tab-hostname');
  if (titleEl) titleEl.textContent = title || 'New Tab';

  if (hostnameEl) {
    try {
      hostnameEl.textContent = url ? new URL(url).hostname : '';
    } catch {
      hostnameEl.textContent = '';
    }
  }
}
