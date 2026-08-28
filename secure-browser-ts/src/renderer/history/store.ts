import { HistoryEntry } from '../../shared/types';

export function getStoredHistory(): HistoryEntry[] {
  try {
    const data = localStorage.getItem('browser_history');
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveHistoryEntry(url: string, title: string): void {
  if (!url || url.startsWith('data:') || url === 'about:blank') return;

  const history = getStoredHistory();
  const newEntry: HistoryEntry = {
    url,
    title: title || url,
    timestamp: Date.now(),
  };

  if (history.length > 0 && history[0].url === url) {
    history[0].timestamp = newEntry.timestamp;
    history[0].title = newEntry.title;
  } else {
    history.unshift(newEntry);
  }

  if (history.length > 1000) history.pop();

  localStorage.setItem('browser_history', JSON.stringify(history));
}
