import { BrowserWindow, ipcMain } from "electron";


export function registerWinTraffiLights(win: BrowserWindow): void {

    //
    ipcMain.handle('win:minimize', () => {
        win.minimize();
    } ) ;

    ipcMain.handle('win:toggleMaximize', () =>{
        win.isMaximized() ? win.unmaximize() : win.maximize();
    });


    ipcMain.handle('win:close', () => {
        win.close();
    });
}