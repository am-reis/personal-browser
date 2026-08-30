import { Session } from 'electron';
import { hardenSession } from './session-hardening';
import { registerPermissionHandler } from './permissions';
import { registerTrackerBlocking } from './blocking/tracker-blocker';

export function applySessionProtections(target: Session, onTrackerBlocked?: (url: string) => void): void {
  hardenSession(target);
  registerPermissionHandler(target);
  registerTrackerBlocking(target, onTrackerBlocked);
}
