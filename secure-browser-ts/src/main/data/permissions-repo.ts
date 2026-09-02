import { PermissionDecision } from '../../shared/types';
import { readEncryptedJson, writeEncryptedJson } from '../vault/encrypted-store';

const FILE = 'permissions.enc.json';

function key(origin: string, permission: string): string {
  return `${origin}::${permission}`;
}

export function findDecision(origin: string, permission: string): boolean | undefined {
  const decisions = readEncryptedJson<PermissionDecision[]>(FILE, []);
  const match = decisions.find(d => key(d.origin, d.permission) === key(origin, permission));
  return match?.allowed;
}

export function getAllDecisions(): PermissionDecision[] {
  return readEncryptedJson<PermissionDecision[]>(FILE, []);
}

export function saveDecision(origin: string, permission: string, allowed: boolean): void {
  const decisions = readEncryptedJson<PermissionDecision[]>(FILE, []);
  const filtered = decisions.filter(d => key(d.origin, d.permission) !== key(origin, permission));
  filtered.push({ origin, permission, allowed });
  writeEncryptedJson(FILE, filtered);
}

export function removeDecision(origin: string, permission: string): void {
  const decisions = readEncryptedJson<PermissionDecision[]>(FILE, []);
  const filtered = decisions.filter(d => key(d.origin, d.permission) !== key(origin, permission));
  writeEncryptedJson(FILE, filtered);
}

export function clearDecisions(): void {
  writeEncryptedJson(FILE, []);
}
