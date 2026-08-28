interface LockApi {
  isVaultInitialized(): Promise<boolean>;
  createVault(password: string): Promise<{ success: boolean; error?: string }>;
  unlockVault(password: string): Promise<{ success: boolean; error?: string }>;
  notifyUnlocked(): void;
}

declare global {
  interface Window {
    lockAPI: LockApi;
  }
}

export {};
