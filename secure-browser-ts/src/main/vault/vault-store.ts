import { app } from 'electron';
import * as fs from 'fs';
import * as path from 'path';
import { Argon2Params, EncryptedBlob } from './crypto';

export interface VaultFile {
  version: 1;
  salt: string; // base64
  argon2: Argon2Params;
  wrappedDek: EncryptedBlob; // DEK encrypted with the key derived from the password
}

function getVaultPath(): string {
  return path.join(app.getPath('userData'), 'vault.json');
}

export function vaultExists(): boolean {
  return fs.existsSync(getVaultPath());
}

export function readVaultFile(): VaultFile {
  const raw = fs.readFileSync(getVaultPath(), 'utf-8');
  return JSON.parse(raw) as VaultFile;
}

export function writeVaultFile(vault: VaultFile): void {
  const dir = path.dirname(getVaultPath());
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(getVaultPath(), JSON.stringify(vault), { mode: 0o600 });
}
