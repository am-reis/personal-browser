import { browserHeader, currentTab, urlBar } from '../dom';

let isHovering = false;
let isFocused = false;

function updateExpandedState(): void {
  const expanded = isHovering || isFocused;

  if (currentTab) currentTab.classList.toggle('expanded', expanded);
  if (browserHeader) browserHeader.classList.toggle('address-expanded', expanded);
}

export function initCurrentTab(): void {
  if (!currentTab) return;

  currentTab.addEventListener('mouseenter', () => {
    isHovering = true;
    updateExpandedState();
  });

  currentTab.addEventListener('mouseleave', () => {
    isHovering = false;
    updateExpandedState();
  });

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
