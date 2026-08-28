import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('lockAPI', {
  isVaultInitialized: (): Promise<boolean> => ipcRenderer.invoke('vault:isInitialized'),
  createVault: (password: string): Promise<{ success: boolean; error?: string }> =>
    ipcRenderer.invoke('vault:create', password),
  unlockVault: (password: string): Promise<{ success: boolean; error?: string }> =>
    ipcRenderer.invoke('vault:unlock', password),
  notifyUnlocked: (): void => ipcRenderer.send('app:unlocked')
});
