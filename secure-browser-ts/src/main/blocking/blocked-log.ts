import { BlockedLogEntry } from '../../shared/types';

const MAX_LOG = 200;
let log: BlockedLogEntry[] = [];

export function logBlockedRequest(url: string, hostname: string): void {
  log.unshift({ url, hostname, timestamp: Date.now() });
  if (log.length > MAX_LOG) log.pop();
}

export function getBlockedLog(): BlockedLogEntry[] {
  return log;
}

export function clearBlockedLog(): void {
  log = [];
}
