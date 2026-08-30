import { app, Menu, MenuItem, clipboard, net, nativeImage } from 'electron';
import { ImageMetadata } from '../shared/types';

const METADATA_FETCH_TIMEOUT_MS = 2500;

function extensionFromContentType(contentType: string, url: string): string {
  const map: Record<string, string> = {
    'image/png': 'PNG',
    'image/jpeg': 'JPEG',
    'image/gif': 'GIF',
    'image/webp': 'WEBP',
    'image/svg+xml': 'SVG',
    'image/bmp': 'BMP',
    'image/x-icon': 'ICO'
  };
  if (map[contentType]) return map[contentType];

  const match = url.match(/\.([a-zA-Z0-9]+)(?:\?|#|$)/);
  return match ? match[1].toUpperCase() : 'unknown';
}

// Fetches an image's bytes so we can report real dimensions/size/type in
// the context menu, the way most desktop browsers do. Bounded by a short
// timeout so a slow/hanging image host can't delay the menu appearing.
function fetchImageMetadata(url: string): Promise<ImageMetadata | null> {
  return new Promise(resolve => {
    let settled = false;
    const finish = (result: ImageMetadata | null) => {
      if (settled) return;
      settled = true;
      resolve(result);
    };

    const timeout = setTimeout(() => finish(null), METADATA_FETCH_TIMEOUT_MS);

    try {
      const request = net.request(url);
      const chunks: Buffer[] = [];
      let contentType = '';

      request.on('response', response => {
        contentType = String(response.headers['content-type'] || '').split(';')[0].trim();
        response.on('data', (chunk: Buffer) => chunks.push(chunk));
        response.on('end', () => {
          clearTimeout(timeout);
          try {
            const buffer = Buffer.concat(chunks);
            const size = nativeImage.createFromBuffer(buffer).getSize();
            finish({
              extension: extensionFromContentType(contentType, url),
              width: size.width,
              height: size.height,
              sizeBytes: buffer.length
            });
          } catch {
            finish(null);
          }
        });
        response.on('error', () => { clearTimeout(timeout); finish(null); });
      });
      request.on('error', () => { clearTimeout(timeout); finish(null); });
      request.end();
    } catch {
      clearTimeout(timeout);
      finish(null);
    }
  });
}

function formatMetadataLabel(meta: ImageMetadata): string {
  const mb = (meta.sizeBytes / (1024 * 1024)).toFixed(meta.sizeBytes < 1024 * 1024 ? 3 : 2);
  return `${meta.extension} · ${meta.width}×${meta.height} · ${mb} MB`;
}

export function registerWebviewContextMenu(): void {
  app.on('web-contents-created', (_event, contents) => {
    if (contents.getType() !== 'webview') return;

    contents.on('context-menu', async (_e, params) => {
      const host = contents.hostWebContents;
      let imageMetadata: ImageMetadata | null = null;

      if (params.hasImageContents && params.srcURL) {
        imageMetadata = await fetchImageMetadata(params.srcURL);
      }

      const menu = new Menu();

      if (params.linkURL) {
        menu.append(new MenuItem({
          label: 'Open Link in New Tab',
          click: () => host?.send('webview:open-link-in-new-tab', params.linkURL)
        }));
        menu.append(new MenuItem({
          label: 'Copy Link Address',
          click: () => clipboard.writeText(params.linkURL)
        }));
        menu.append(new MenuItem({ type: 'separator' }));
      }

      if (params.hasImageContents && params.srcURL) {
        if (imageMetadata) {
          menu.append(new MenuItem({ label: formatMetadataLabel(imageMetadata), enabled: false }));
          menu.append(new MenuItem({ type: 'separator' }));
        }

        menu.append(new MenuItem({
          label: 'Save Image',
          click: () => contents.session.downloadURL(params.srcURL)
        }));
        menu.append(new MenuItem({
          label: 'Open Image in New Tab',
          click: () => host?.send('webview:open-link-in-new-tab', params.srcURL)
        }));
        menu.append(new MenuItem({
          label: 'Copy Image Address',
          click: () => clipboard.writeText(params.srcURL)
        }));
        menu.append(new MenuItem({ type: 'separator' }));
      }

      if (params.isEditable) {
        menu.append(new MenuItem({ label: 'Cut', role: 'cut', enabled: params.editFlags.canCut }));
        menu.append(new MenuItem({ label: 'Copy', role: 'copy', enabled: params.editFlags.canCopy }));
        menu.append(new MenuItem({ label: 'Paste', role: 'paste', enabled: params.editFlags.canPaste }));
        menu.append(new MenuItem({ label: 'Select All', role: 'selectAll' }));
        menu.append(new MenuItem({ type: 'separator' }));
      } else if (params.selectionText) {
        menu.append(new MenuItem({ label: 'Copy', role: 'copy' }));
        menu.append(new MenuItem({ type: 'separator' }));
      }

      menu.append(new MenuItem({
        label: 'View Page Source',
        click: () => host?.send('webview:open-link-in-new-tab', 'view-source:' + contents.getURL())
      }));
      menu.append(new MenuItem({
        label: 'Inspect Element',
        click: () => contents.inspectElement(params.x, params.y)
      }));

      menu.popup();
    });
  });
}
