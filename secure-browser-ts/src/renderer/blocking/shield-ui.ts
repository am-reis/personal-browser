import { ShieldSettings, BlockedLogEntry } from '../../shared/types';
import {
  btnShield,
  getShieldBadge,
  getShieldPanel,
  getShieldEnabledToggle,
  getShieldSpoofToggle,
  getShieldDefaultListEl,
  getShieldCustomListEl,
  getShieldAddInput,
  getShieldAddBtn,
  getShieldLogList,
  getShieldClearLog,
  escapeHtml
} from '../dom';

let blockedCount = 0;
let defaultHostnames: string[] = [];
let settings: ShieldSettings = { enabled: true, disabledDefaults: [], customBlocked: [], spoofFingerprint: true };

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

async function persist(): Promise<void> {
  await window.dataAPI.setShieldSettings(settings);
}

function renderDefaultList(): void {
  const container = getShieldDefaultListEl();
  if (!container) return;

  container.innerHTML = defaultHostnames.map(host => {
    const checked = !settings.disabledDefaults.includes(host);
    return `
      <div class="shield-list-item">
        <input type="checkbox" data-host="${escapeHtml(host)}" ${checked ? 'checked' : ''} />
        <span>${escapeHtml(host)}</span>
      </div>
    `;
  }).join('');

  container.querySelectorAll('input[type="checkbox"]').forEach(input => {
    input.addEventListener('change', async (e) => {
      const host = (e.target as HTMLInputElement).getAttribute('data-host') || '';
      const isChecked = (e.target as HTMLInputElement).checked;
      settings.disabledDefaults = isChecked
        ? settings.disabledDefaults.filter(h => h !== host)
        : [...settings.disabledDefaults, host];
      await persist();
    });
  });
}

function renderCustomList(): void {
  const container = getShieldCustomListEl();
  if (!container) return;

  if (settings.customBlocked.length === 0) {
    container.innerHTML = '<div class="shield-empty">No custom entries yet</div>';
    return;
  }

  container.innerHTML = settings.customBlocked.map(host => `
    <div class="shield-custom-item">
      <span>${escapeHtml(host)}</span>
      <button class="shield-remove-btn" data-host="${escapeHtml(host)}">Remove</button>
    </div>
  `).join('');

  container.querySelectorAll('.shield-remove-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const host = (e.target as HTMLElement).getAttribute('data-host') || '';
      settings.customBlocked = settings.customBlocked.filter(h => h !== host);
      renderCustomList();
      await persist();
    });
  });
}

async function renderLog(): Promise<void> {
  const container = getShieldLogList();
  if (!container) return;

  const log: BlockedLogEntry[] = await window.dataAPI.getBlockedLog();

  if (log.length === 0) {
    container.innerHTML = '<div class="shield-empty">Nothing blocked yet this session</div>';
    return;
  }

  container.innerHTML = log.slice(0, 30).map(entry => `
    <div class="shield-log-item">
      <span class="shield-log-url" title="${escapeHtml(entry.url)}">${escapeHtml(entry.hostname)}</span>
      <span style="color:#9aa0a6; font-size:10px;">${formatTime(entry.timestamp)}</span>
    </div>
  `).join('');
}

export function initShieldPanel(): void {
  if (btnShield) {
    btnShield.addEventListener('click', async (e: MouseEvent) => {
      e.stopPropagation();
      const panel = getShieldPanel();
      if (!panel) return;
      const opening = !panel.classList.contains('show');
      panel.classList.toggle('show');
      if (opening) {
        settings = await window.dataAPI.getShieldSettings();
        defaultHostnames = await window.dataAPI.getShieldDefaultList();
        const toggle = getShieldEnabledToggle();
        if (toggle) toggle.checked = settings.enabled;
        const spoofToggle = getShieldSpoofToggle();
        if (spoofToggle) spoofToggle.checked = settings.spoofFingerprint;
        renderDefaultList();
        renderCustomList();
        await renderLog();
      }
    });
  }

  document.addEventListener('click', () => {
    const panel = getShieldPanel();
    if (panel) panel.classList.remove('show');
  });

  const panel = getShieldPanel();
  if (panel) panel.addEventListener('click', (e) => e.stopPropagation());

  const enabledToggle = getShieldEnabledToggle();
  if (enabledToggle) {
    enabledToggle.addEventListener('change', async () => {
      settings.enabled = enabledToggle.checked;
      await persist();
    });
  }

  const spoofToggle = getShieldSpoofToggle();
  if (spoofToggle) {
    spoofToggle.addEventListener('change', async () => {
      settings.spoofFingerprint = spoofToggle.checked;
      await persist();
    });
  }

  const addInput = getShieldAddInput();
  const addBtn = getShieldAddBtn();
  const addCustom = async () => {
    if (!addInput) return;
    const value = addInput.value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
    if (!value || settings.customBlocked.includes(value)) return;
    settings.customBlocked.push(value);
    addInput.value = '';
    renderCustomList();
    await persist();
  };
  if (addBtn) addBtn.addEventListener('click', addCustom);
  if (addInput) {
    addInput.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter') addCustom();
    });
  }

  const clearLogBtn = getShieldClearLog();
  if (clearLogBtn) {
    clearLogBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await window.dataAPI.clearBlockedLog();
      await renderLog();
    });
  }

  window.dataAPI.onTrackerBlocked(() => {
    blockedCount++;
    const badge = getShieldBadge();
    if (badge) {
      badge.textContent = String(blockedCount);
      badge.style.display = 'block';
    }
    if (btnShield) btnShield.title = `Trackers blocked: ${blockedCount}`;

    const panel = getShieldPanel();
    if (panel && panel.classList.contains('show')) {
      void renderLog();
    }
  });
}
