import {
  deriveKey,
  generateSalt,
  generateDek,
  encrypt,
  decrypt,
  DEFAULT_ARGON2_PARAMS
} from './crypto';
import { vaultExists, readVaultFile, writeVaultFile, VaultFile } from './vault-store';

// The data-encryption key lives here, in memory, only for the life of the
// process, only after a correct password has been supplied. It is never
// written to disk in the clear and never sent to the renderer.
let dek: Buffer | null = null;

export function isUnlocked(): boolean {
  return dek !== null;
}

export function isVaultInitialized(): boolean {
  return vaultExists();
}

// First run: pick a master password, wrap a fresh random DEK with a key
// derived from that password via argon2id, and persist the wrapping.
export async function createVault(password: string): Promise<void> {
  if (vaultExists()) {
    throw new Error('Vault already initialized');
  }
  if (!password || password.length < 8) {
    throw new Error('Password must be at least 8 characters');
  }

  const salt = generateSalt();
  const wrapKey = await deriveKey(password, salt, DEFAULT_ARGON2_PARAMS);
  const newDek = generateDek();
  const wrappedDek = encrypt(newDek, wrapKey);

  const vault: VaultFile = {
    version: 1,
    salt: salt.toString('base64'),
    argon2: DEFAULT_ARGON2_PARAMS,
    wrappedDek
  };

  writeVaultFile(vault);
  dek = newDek;
}

// Returns true/false rather than throwing on a wrong password, since a
// failed unlock attempt is an expected, common outcome, not an error state.
export async function unlockVault(password: string): Promise<boolean> {
  if (!vaultExists()) {
    throw new Error('No vault to unlock');
  }

  const vault = readVaultFile();
  const salt = Buffer.from(vault.salt, 'base64');
  const wrapKey = await deriveKey(password, salt, vault.argon2);

  try {
    dek = decrypt(vault.wrappedDek, wrapKey);
    return true;
  } catch {
    // Wrong password -> AES-GCM auth tag check fails -> decrypt throws.
    dek = null;
    return false;
  }
}

export function lockVault(): void {
  dek = null;
}

export function getDek(): Buffer {
  if (!dek) {
    throw new Error('Vault is locked');
  }
  return dek;
}
