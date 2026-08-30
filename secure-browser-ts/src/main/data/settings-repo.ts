import { BrowserSettings } from '../../shared/types';
import { readEncryptedJson, writeEncryptedJson } from '../vault/encrypted-store';

const FILE = 'settings.enc.json';

const DEFAULTS: BrowserSettings = {
  homepageUrl: 'https://1.1.1.1/help',
  newTabBehavior: 'favorites'
};

export function getSettings(): BrowserSettings {
  return { ...DEFAULTS, ...readEncryptedJson<Partial<BrowserSettings>>(FILE, {}) };
}

export function setSettings(settings: BrowserSettings): void {
  writeEncryptedJson(FILE, settings);
}
