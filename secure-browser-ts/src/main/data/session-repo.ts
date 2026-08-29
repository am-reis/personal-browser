import { SessionTab } from '../../shared/types';
import { readEncryptedJson, writeEncryptedJson } from '../vault/encrypted-store';

const FILE = 'session.enc.json';

export function getSession(): SessionTab[] {
  return readEncryptedJson<SessionTab[]>(FILE, []);
}

export function setSession(tabs: SessionTab[]): void {
  writeEncryptedJson(FILE, tabs);
}
