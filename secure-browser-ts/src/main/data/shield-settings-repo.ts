import { ShieldSettings } from '../../shared/types';
import { readEncryptedJson, writeEncryptedJson } from '../vault/encrypted-store';

const FILE = 'shield-settings.enc.json';

const DEFAULTS: ShieldSettings = {
  enabled: true,
  disabledDefaults: [],
  customBlocked: [],
  spoofFingerprint: true
};

// Cached in memory: this is read on every subresource request, and hitting
// the encrypted-at-rest file (a decrypt operation) on every single request
// would be a real performance cost. Cache is populated on first read and
// refreshed on every write.
let cache: ShieldSettings | null = null;

export function getShieldSettings(): ShieldSettings {
  if (!cache) {
    cache = { ...DEFAULTS, ...readEncryptedJson<Partial<ShieldSettings>>(FILE, {}) };
  }
  return cache;
}

export function setShieldSettings(settings: ShieldSettings): void {
  cache = settings;
  writeEncryptedJson(FILE, settings);
}
