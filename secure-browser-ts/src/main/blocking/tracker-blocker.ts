import { Session } from 'electron';
import { TRACKER_HOSTNAMES } from './tracker-list';

function isBlockedHost(hostname: string): boolean {
  return TRACKER_HOSTNAMES.some(h => hostname === h || hostname.endsWith('.' + h));
}

// Only ever blocks subresources (scripts, images, xhr, etc.), never the
// top-level page navigation itself - blocking mainFrame requests would risk
// breaking sites outright rather than just stripping trackers from them.
export function registerTrackerBlocking(target: Session, onBlocked?: (url: string) => void): void {
  target.webRequest.onBeforeRequest((details, callback) => {
    if (details.resourceType === 'mainFrame') {
      callback({ cancel: false });
      return;
    }

    try {
      const hostname = new URL(details.url).hostname;
      if (isBlockedHost(hostname)) {
        onBlocked?.(details.url);
        callback({ cancel: true });
        return;
      }
    } catch {
      // malformed URL - let it through, not our job to validate it
    }

    callback({ cancel: false });
  });
}
