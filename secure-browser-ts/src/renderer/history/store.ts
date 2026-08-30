import { HistoryEntry } from '../../shared/types';
import { IS_INCOGNITO } from '../state';

export async function getStoredHistory(): Promise<HistoryEntry[]> {
  try {
    return await window.dataAPI.getHistory();
  } catch {
    return [];
  }
}

export async function saveHistoryEntry(url: string, title: string): Promise<void> {
  if (IS_INCOGNITO) return;
  if (!url || url.startsWith('data:') || url === 'about:blank') return;
  try {
    await window.dataAPI.saveHistoryEntry(url, title);
  } catch {
    // best-effort; a failed history write shouldn't break navigation
  }
}

export async function clearHistory(): Promise<void> {
  try {
    await window.dataAPI.clearHistory();
  } catch {
    // best-effort
  }
}
