import { randomBytes, createCipheriv, createDecipheriv } from 'crypto';
import { argon2id } from 'hash-wasm';

export interface Argon2Params {
  memorySize: number; // KiB
  iterations: number;
  parallelism: number;
}

// Reasonable interactive defaults (~19 MiB, similar to OWASP's minimum
// recommendation). Tune upward if this only ever runs on desktop hardware.
export const DEFAULT_ARGON2_PARAMS: Argon2Params = {
  memorySize: 19456,
  iterations: 2,
  parallelism: 1
};

export interface EncryptedBlob {
  iv: string; // base64
  authTag: string; // base64
  ciphertext: string; // base64
}

export async function deriveKey(password: string, salt: Buffer, params: Argon2Params): Promise<Buffer> {
  const hash = await argon2id({
    password,
    salt,
    memorySize: params.memorySize,
    iterations: params.iterations,
    parallelism: params.parallelism,
    hashLength: 32, // 256-bit key for AES-256
    outputType: 'binary'
  });
  return Buffer.from(hash);
}

export function generateSalt(): Buffer {
  return randomBytes(16);
}

export function generateDek(): Buffer {
  return randomBytes(32); // AES-256 key
}

export function encrypt(plaintext: Buffer, key: Buffer): EncryptedBlob {
  const iv = randomBytes(12); // recommended IV length for GCM
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return {
    iv: iv.toString('base64'),
    authTag: authTag.toString('base64'),
    ciphertext: ciphertext.toString('base64')
  };
}

export function decrypt(blob: EncryptedBlob, key: Buffer): Buffer {
  const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(blob.iv, 'base64'));
  decipher.setAuthTag(Buffer.from(blob.authTag, 'base64'));
  return Buffer.concat([
    decipher.update(Buffer.from(blob.ciphertext, 'base64')),
    decipher.final()
  ]);
}
