import { HistoryEntry } from '../../shared/types';
import { readEncryptedJson, writeEncryptedJson } from '../vault/encrypted-store';

const FILE = 'history.enc.json';
const MAX_ENTRIES = 1000;

export function getHistory(): HistoryEntry[] {
  return readEncryptedJson<HistoryEntry[]>(FILE, []);
}

export function saveHistoryEntry(url: string, title: string): void {
  if (!url || url.startsWith('data:') || url === 'about:blank') return;

  const history = getHistory();
  const newEntry: HistoryEntry = { url, title: title || url, timestamp: Date.now() };

  if (history.length > 0 && history[0].url === url) {
    history[0].timestamp = newEntry.timestamp;
    history[0].title = newEntry.title;
  } else {
    history.unshift(newEntry);
  }

  if (history.length > MAX_ENTRIES) history.pop();

  writeEncryptedJson(FILE, history);
}

export function clearHistory(): void {
  writeEncryptedJson(FILE, []);
}
