import { BrowserSettings } from '../../shared/types';
import {
  btnSettings,
  getSettingsPanel,
  getSettingsHomepage,
  getSettingsNewTabFavorites,
  getSettingsNewTabHomepage,
  getSettingsSaveBtn,
  getSettingsSavedNote
} from '../dom';

let cachedSettings: BrowserSettings = { homepageUrl: 'https://1.1.1.1/help', newTabBehavior: 'favorites' };

export function getCachedSettings(): BrowserSettings {
  return cachedSettings;
}

export async function loadSettings(): Promise<BrowserSettings> {
  cachedSettings = await window.dataAPI.getSettings();
  return cachedSettings;
}

function populateForm(): void {
  const homepageInput = getSettingsHomepage();
  const favRadio = getSettingsNewTabFavorites();
  const homeRadio = getSettingsNewTabHomepage();

  if (homepageInput) homepageInput.value = cachedSettings.homepageUrl;
  if (favRadio) favRadio.checked = cachedSettings.newTabBehavior === 'favorites';
  if (homeRadio) homeRadio.checked = cachedSettings.newTabBehavior === 'homepage';
}

export function initSettingsPanel(): void {
  if (btnSettings) {
    btnSettings.addEventListener('click', async (e: MouseEvent) => {
      e.stopPropagation();
      const panel = getSettingsPanel();
      if (!panel) return;
      const opening = !panel.classList.contains('show');
      panel.classList.toggle('show');
      if (opening) {
        await loadSettings();
        populateForm();
      }
    });
  }

  document.addEventListener('click', () => {
    const panel = getSettingsPanel();
    if (panel) panel.classList.remove('show');
  });

  const panel = getSettingsPanel();
  if (panel) panel.addEventListener('click', (e) => e.stopPropagation());

  const saveBtn = getSettingsSaveBtn();
  if (saveBtn) {
    saveBtn.addEventListener('click', async () => {
      const homepageInput = getSettingsHomepage();
      const homeRadio = getSettingsNewTabHomepage();

      let homepageUrl = (homepageInput?.value || '').trim();
      if (homepageUrl && !/^https?:\/\//i.test(homepageUrl)) {
        homepageUrl = 'https://' + homepageUrl;
      }

      cachedSettings = {
        homepageUrl: homepageUrl || cachedSettings.homepageUrl,
        newTabBehavior: homeRadio?.checked ? 'homepage' : 'favorites'
      };

      await window.dataAPI.setSettings(cachedSettings);

      const note = getSettingsSavedNote();
      if (note) {
        note.style.display = 'inline';
        setTimeout(() => { note.style.display = 'none'; }, 1800);
      }
    });
  }
}
