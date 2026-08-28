import { BookmarkEntry } from '../../shared/types';
import { readEncryptedJson, writeEncryptedJson } from '../vault/encrypted-store';

const FILE = 'bookmarks.enc.json';

export function getBookmarks(): BookmarkEntry[] {
  return readEncryptedJson<BookmarkEntry[]>(FILE, []);
}

export function setBookmarks(bookmarks: BookmarkEntry[]): void {
  writeEncryptedJson(FILE, bookmarks);
}
