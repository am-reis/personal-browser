import { DownloadInfo } from '../../shared/types';
import { btnDownloads, getDownloadsBadge, getDownloadsPanel, getDownloadsList, escapeHtml } from '../dom';

const downloads = new Map<string, DownloadInfo>();

function formatBytes(bytes: number): string {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function render(): void {
  const list = getDownloadsList();
  const badge = getDownloadsBadge();
  if (!list || !badge) return;

  const entries = Array.from(downloads.values()).reverse();
  const activeCount = entries.filter(d => d.state === 'progressing').length;

  if (activeCount > 0) {
    badge.textContent = String(activeCount);
    badge.style.display = 'block';
  } else {
    badge.style.display = 'none';
  }

  if (entries.length === 0) {
    list.innerHTML = '<div class="downloads-empty">No downloads yet</div>';
    return;
  }

  list.innerHTML = entries.map(d => {
    const pct = d.totalBytes > 0 ? Math.round((d.receivedBytes / d.totalBytes) * 100) : 0;
    const meta = d.state === 'progressing'
      ? `${formatBytes(d.receivedBytes)} of ${formatBytes(d.totalBytes)}`
      : d.state === 'completed'
        ? formatBytes(d.receivedBytes)
        : d.state === 'cancelled'
          ? 'Cancelled'
          : 'Failed';

    const actions = d.state === 'completed'
      ? `<span data-action="open" data-path="${escapeHtml(d.savePath)}">Open</span><span data-action="folder" data-path="${escapeHtml(d.savePath)}">Show in folder</span>`
      : d.state === 'progressing'
        ? `<span data-action="cancel" data-id="${escapeHtml(d.id)}">Cancel</span>`
        : '';

    return `
      <div class="download-item">
        <div class="download-name">${escapeHtml(d.filename)}</div>
        <div class="download-meta">${meta}</div>
        ${d.state === 'progressing' ? `<div class="download-progress-bar"><div class="download-progress-fill" style="width:${pct}%"></div></div>` : ''}
        <div class="download-actions">${actions}</div>
      </div>
    `;
  }).join('');
}

export function initDownloads(): void {
  if (btnDownloads) {
    btnDownloads.addEventListener('click', (e: MouseEvent) => {
      e.stopPropagation();
      const panel = getDownloadsPanel();
      if (panel) panel.classList.toggle('show');
    });
  }

  document.addEventListener('click', () => {
    const panel = getDownloadsPanel();
    if (panel) panel.classList.remove('show');
  });

  const list = getDownloadsList();
  if (list) {
    list.addEventListener('click', (e: MouseEvent) => {
      e.stopPropagation();
      const target = (e.target as HTMLElement).closest('[data-action]') as HTMLElement | null;
      if (!target) return;

      const action = target.getAttribute('data-action');
      if (action === 'open') {
        window.dataAPI.openDownload(target.getAttribute('data-path') || '');
      } else if (action === 'folder') {
        window.dataAPI.showDownloadInFolder(target.getAttribute('data-path') || '');
      } else if (action === 'cancel') {
        window.dataAPI.cancelDownload(target.getAttribute('data-id') || '');
      }
    });
  }

  window.dataAPI.onDownloadUpdate((info: DownloadInfo) => {
    downloads.set(info.id, info);
    render();
  });

  render();
}
