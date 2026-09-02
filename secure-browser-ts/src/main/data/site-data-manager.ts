import { session, Session } from 'electron';

export async function getCacheSize(target: Session = session.defaultSession): Promise<number> {
  return target.getCacheSize();
}

export async function clearCache(target: Session = session.defaultSession): Promise<void> {
  await target.clearCache();
}

export async function clearAllSiteData(target: Session = session.defaultSession): Promise<void> {
  await target.clearStorageData();
}

export async function clearSiteData(origin: string, target: Session = session.defaultSession): Promise<void> {
  await target.clearStorageData({ origin });
}

// Cookies are the simplest reliable way to enumerate "sites with data" -
// Electron doesn't expose a direct API to list origins with localStorage/
// IndexedDB/etc, but almost every site with meaningful stored data also
// has cookies, so this is a solid proxy for a per-site data list.
export async function listSiteDomains(target: Session = session.defaultSession): Promise<string[]> {
  const cookies = await target.cookies.get({});
  const domains = new Set(cookies.filter(c => c.domain).map(c => (c.domain as string).replace(/^\./, '')));
  return Array.from(domains).sort();
}
