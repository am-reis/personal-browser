import { session, BrowserWindow, Session, shell } from 'electron';
import * as path from 'path';
import { DownloadInfo } from '../shared/types';

let idCounter = 0;
const items = new Map<string, Electron.DownloadItem>();

function toInfo(id: string, item: Electron.DownloadItem, state: DownloadInfo['state']): DownloadInfo {
  return {
    id,
    filename: path.basename(item.getSavePath() || item.getFilename()),
    url: item.getURL(),
    state,
    receivedBytes: item.getReceivedBytes(),
    totalBytes: item.getTotalBytes(),
    savePath: item.getSavePath()
  };
}

export function registerDownloadHandler(getMainWindow: () => BrowserWindow | null, target?: Session): void {
  const sess = target ?? session.defaultSession;
  sess.on('will-download', (_event, item) => {
    const id = `dl-${Date.now()}-${idCounter++}`;
    items.set(id, item);

    const send = (state: DownloadInfo['state']) => {
      getMainWindow()?.webContents.send('downloads:update', toInfo(id, item, state));
    };

    send('progressing');

    item.on('updated', (_e, state) => {
      if (state === 'interrupted') {
        send('interrupted');
      } else {
        send('progressing');
      }
    });

    item.once('done', (_e, state) => {
      if (state === 'completed') {
        send('completed');
      } else if (state === 'cancelled') {
        send('cancelled');
      } else {
        send('interrupted');
      }
      items.delete(id);
    });
  });
}

export function showDownloadInFolder(savePath: string): void {
  if (savePath) shell.showItemInFolder(savePath);
}

export function openDownload(savePath: string): void {
  if (savePath) shell.openPath(savePath);
}

export function cancelDownload(id: string): void {
  items.get(id)?.cancel();
}
