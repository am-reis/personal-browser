import { PermissionDecision } from '../../shared/types';
import {
  menuSiteSettingsBtn,
  getPermissionsPanel,
  getPermissionsCloseBtn,
  getPermissionsList,
  getPermissionsClearAllBtn,
  getPermissionsAddOrigin,
  getPermissionsAddType,
  getPermissionsAddAllowBtn,
  getPermissionsAddBlockBtn,
  getSiteDataCacheSize,
  getSiteDataClearCacheBtn,
  getSiteDataClearAllBtn,
  getSiteDataDomainList,
  escapeHtml,
  chromeMenu
} from '../dom';
import { IS_INCOGNITO, INCOGNITO_PARTITION } from '../state';

const partitionArg = IS_INCOGNITO && INCOGNITO_PARTITION ? INCOGNITO_PARTITION : undefined;

function formatBytes(bytes: number): string {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function normalizeOrigin(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    return new URL(/^https?:\/\//i.test(trimmed) ? trimmed : 'https://' + trimmed).origin;
  } catch {
    return trimmed;
  }
}

async function renderPermissions(): Promise<void> {
  const container = getPermissionsList();
  if (!container) return;

  const decisions = await window.dataAPI.getPermissionDecisions();

  if (decisions.length === 0) {
    container.innerHTML = '<div class="shield-empty">No site permission rules yet</div>';
    return;
  }

  const byOrigin = new Map<string, PermissionDecision[]>();
  decisions.forEach(d => {
    const list = byOrigin.get(d.origin) || [];
    list.push(d);
    byOrigin.set(d.origin, list);
  });

  container.innerHTML = Array.from(byOrigin.entries()).map(([origin, rules]) => `
    <div class="permissions-origin-group">
      <div class="permissions-origin-name">${escapeHtml(origin)}</div>
      ${rules.map(r => `
        <div class="permissions-rule-row">
          <span class="permissions-rule-type">${escapeHtml(r.permission)}</span>
          <div class="permissions-rule-actions">
            <span class="permissions-rule-state ${r.allowed ? 'allowed' : 'blocked'}">${r.allowed ? 'Allowed' : 'Blocked'}</span>
            <span data-action="toggle" data-origin="${escapeHtml(origin)}" data-permission="${escapeHtml(r.permission)}" data-current="${r.allowed}">Switch</span>
            <span class="remove" data-action="remove" data-origin="${escapeHtml(origin)}" data-permission="${escapeHtml(r.permission)}">Remove</span>
          </div>
        </div>
      `).join('')}
    </div>
  `).join('');
}

async function renderCacheAndDomains(): Promise<void> {
  const cacheSizeEl = getSiteDataCacheSize();
  if (cacheSizeEl) {
    const bytes = await window.dataAPI.getCacheSize(partitionArg);
    cacheSizeEl.textContent = `Cache size: ${formatBytes(bytes)}`;
  }

  const domainList = getSiteDataDomainList();
  if (!domainList) return;

  const domains = await window.dataAPI.listSiteDomains(partitionArg);
  if (domains.length === 0) {
    domainList.innerHTML = '<div class="shield-empty">No site data stored</div>';
    return;
  }

  domainList.innerHTML = domains.map(domain => `
    <div class="site-data-domain-row">
      <span>${escapeHtml(domain)}</span>
      <button class="clear-domain-btn" data-domain="${escapeHtml(domain)}">Clear</button>
    </div>
  `).join('');
}

async function refreshAll(): Promise<void> {
  await Promise.all([renderPermissions(), renderCacheAndDomains()]);
}

export function initSiteSettings(): void {
  const panel = getPermissionsPanel();

  const openPanel = async () => {
    if (chromeMenu) chromeMenu.classList.remove('show');
    if (!panel) return;
    panel.classList.add('show');
    await refreshAll();
  };

  if (menuSiteSettingsBtn) {
    menuSiteSettingsBtn.addEventListener('click', (e: MouseEvent) => {
      e.stopPropagation();
      void openPanel();
    });
  }

  const closeBtn = getPermissionsCloseBtn();
  if (closeBtn) {
    closeBtn.addEventListener('click', () => panel?.classList.remove('show'));
  }

  if (panel) panel.addEventListener('click', (e) => e.stopPropagation());
  document.addEventListener('click', () => panel?.classList.remove('show'));

  // Permissions list actions (toggle allow/block, remove)
  const permissionsList = getPermissionsList();
  if (permissionsList) {
    permissionsList.addEventListener('click', async (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('[data-action]') as HTMLElement | null;
      if (!target) return;
      e.stopPropagation();

      const action = target.getAttribute('data-action');
      const origin = target.getAttribute('data-origin') || '';
      const permission = target.getAttribute('data-permission') || '';

      if (action === 'toggle') {
        const current = target.getAttribute('data-current') === 'true';
        await window.dataAPI.setPermissionDecision(origin, permission, !current);
        await renderPermissions();
      } else if (action === 'remove') {
        await window.dataAPI.removePermissionDecision(origin, permission);
        await renderPermissions();
      }
    });
  }

  const clearAllPermsBtn = getPermissionsClearAllBtn();
  if (clearAllPermsBtn) {
    clearAllPermsBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await window.dataAPI.clearAllPermissionDecisions();
      await renderPermissions();
    });
  }

  // Add-rule form
  const addRule = async (allowed: boolean) => {
    const originInput = getPermissionsAddOrigin();
    const typeSelect = getPermissionsAddType();
    if (!originInput || !typeSelect) return;

    const origin = normalizeOrigin(originInput.value);
    if (!origin) return;

    await window.dataAPI.setPermissionDecision(origin, typeSelect.value, allowed);
    originInput.value = '';
    await renderPermissions();
  };

  const allowBtn = getPermissionsAddAllowBtn();
  if (allowBtn) allowBtn.addEventListener('click', (e) => { e.stopPropagation(); void addRule(true); });

  const blockBtn = getPermissionsAddBlockBtn();
  if (blockBtn) blockBtn.addEventListener('click', (e) => { e.stopPropagation(); void addRule(false); });

  // Cache / site data actions
  const clearCacheBtn = getSiteDataClearCacheBtn();
  if (clearCacheBtn) {
    clearCacheBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await window.dataAPI.clearCache(partitionArg);
      await renderCacheAndDomains();
    });
  }

  const clearAllSiteDataBtn = getSiteDataClearAllBtn();
  if (clearAllSiteDataBtn) {
    clearAllSiteDataBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      await window.dataAPI.clearAllSiteData(partitionArg);
      await renderCacheAndDomains();
    });
  }

  const domainList = getSiteDataDomainList();
  if (domainList) {
    domainList.addEventListener('click', async (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('.clear-domain-btn') as HTMLElement | null;
      if (!target) return;
      e.stopPropagation();
      const domain = target.getAttribute('data-domain') || '';
      await window.dataAPI.clearSiteDataForDomain(domain, partitionArg);
      await renderCacheAndDomains();
    });
  }
}
