import { Session } from 'electron';
import { TRACKER_HOSTNAMES } from './tracker-list';
import { getShieldSettings } from '../data/shield-settings-repo';
import { logBlockedRequest } from './blocked-log';

function computeBlockedList(): string[] {
  const settings = getShieldSettings();
  const defaults = TRACKER_HOSTNAMES.filter(h => !settings.disabledDefaults.includes(h));
  return [...defaults, ...settings.customBlocked];
}

function isBlockedHost(hostname: string, blockedList: string[]): boolean {
  return blockedList.some(h => hostname === h || hostname.endsWith('.' + h));
}

// Only ever blocks subresources (scripts, images, xhr, etc.), never the
// top-level page navigation itself - blocking mainFrame requests would risk
// breaking sites outright rather than just stripping trackers from them.
export function registerTrackerBlocking(target: Session, onBlocked?: (url: string, hostname: string) => void): void {
  target.webRequest.onBeforeRequest((details, callback) => {
    if (details.resourceType === 'mainFrame') {
      callback({ cancel: false });
      return;
    }

    const settings = getShieldSettings();
    if (!settings.enabled) {
      callback({ cancel: false });
      return;
    }

    try {
      const hostname = new URL(details.url).hostname;
      if (isBlockedHost(hostname, computeBlockedList())) {
        logBlockedRequest(details.url, hostname);
        onBlocked?.(details.url, hostname);
        callback({ cancel: true });
        return;
      }
    } catch {
      // malformed URL - let it through, not our job to validate it
    }

    callback({ cancel: false });
  });
}
