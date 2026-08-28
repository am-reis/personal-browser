import { app } from 'electron';
import * as fs from 'fs';
import * as path from 'path';
import { encrypt, decrypt, EncryptedBlob } from './crypto';
import { getDek } from './vault-manager';

function getDataPath(fileName: string): string {
  return path.join(app.getPath('userData'), 'data', fileName);
}

export function readEncryptedJson<T>(fileName: string, fallback: T): T {
  const filePath = getDataPath(fileName);
  if (!fs.existsSync(filePath)) return fallback;

  try {
    const blob = JSON.parse(fs.readFileSync(filePath, 'utf-8')) as EncryptedBlob;
    const plaintext = decrypt(blob, getDek());
    return JSON.parse(plaintext.toString('utf-8')) as T;
  } catch {
    // Corrupt file or wrong key (shouldn't happen post-unlock) - fail safe.
    return fallback;
  }
}

export function writeEncryptedJson<T>(fileName: string, data: T): void {
  const filePath = getDataPath(fileName);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });

  const plaintext = Buffer.from(JSON.stringify(data), 'utf-8');
  const blob = encrypt(plaintext, getDek());
  fs.writeFileSync(filePath, JSON.stringify(blob), { mode: 0o600 });
}
