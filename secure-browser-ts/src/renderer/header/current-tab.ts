import { browserHeader, currentTab, currentTabLabel, currentTabCloseBtn, urlBar, currentTabHoverContainer } from '../dom';

let isHovering = false;
let isFocused = false;

function updateExpandedState(): void {
  const expanded = isHovering || isFocused;

  if (browserHeader) browserHeader.classList.toggle('address-expanded', expanded);
  if (currentTab) currentTab.classList.toggle('expanded', expanded);
  //Hide the label when expanded
   
  if (currentTabLabel) currentTabLabel.style.display = expanded ? 'none':'block' ;
   
  //remove the label while the url bar is expanded
}

export function initCurrentTab(): void {
  if (!currentTab) return;

  // Only the subcontainer (#currtab-hover-container) is the hover trigger for
  // expanding into the url bar - hovering elsewhere in the current-tab pill
  // (padding, the close button's area, etc) does nothing.
  if (currentTabHoverContainer) {
    
    currentTabHoverContainer.addEventListener('mouseenter', () => {
      isHovering = true;
      updateExpandedState();
    });

    currentTabHoverContainer.addEventListener('mouseleave', () => {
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

    urlBar.addEventListener('keydown', (event) => {
      console.log('urlBar:keydown:key is=',event.key)
      if (event.key === 'Enter' || //return
        event.key === 'Escape' ||  //scape
        event.key === 'Tab'     //tab
      ) {
        isFocused = false;
        updateExpandedState();
      }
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

  const treatedTitle = title.length > 30 ? title.substring(0, 30).concat("..."): title; 

  if (titleEl) titleEl.textContent = treatedTitle|| 'New Tab';

  if (hostnameEl) {
    try {
      hostnameEl.textContent = url ? new URL(url).hostname : '';
    } catch {
      hostnameEl.textContent = '';
    }
  }
}
