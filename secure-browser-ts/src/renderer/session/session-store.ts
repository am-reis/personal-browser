import { SessionTab } from '../../shared/types';

let saveTimer: ReturnType<typeof setTimeout> | null = null;

export async function getSessionTabs(): Promise<SessionTab[]> {
  try {
    return await window.dataAPI.getSession();
  } catch {
    return [];
  }
}

// Debounced so rapid navigation events don't spam IPC/disk writes.
export function scheduleSessionSave(getTabs: () => SessionTab[]): void {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    void window.dataAPI.setSession(getTabs());
  }, 400);
}
