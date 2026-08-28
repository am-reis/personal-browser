import { escapeHtml } from '../dom';
import { getStoredHistory } from './store';

// A clicked "Clear Browsing Data" inside the generated page cannot call back
// into the app directly (the guest page has no dataAPI access), so it just
// navigates in-page to this fragment. tab-manager watches for it and handles
// the actual clear + regenerate.
export const CLEAR_HISTORY_FRAGMENT = '#clear-history';

export async function generateHistoryPageHtml(): Promise<string> {
  const history = await getStoredHistory();
  const rows = history.map(item => {
    const dateStr = new Date(item.timestamp).toLocaleString();
    return `
      <tr>
        <td style="color: #5f6368; font-size: 13px; padding: 12px; width: 180px;">${dateStr}</td>
        <td style="padding: 12px;"><a href="${escapeHtml(item.url)}" class="history-link" style="color: #1a0dab; text-decoration: none; font-size: 14px;">${escapeHtml(item.title)}</a></td>
        <td style="color: #70757a; font-size: 12px; padding: 12px; word-break: break-all;">${escapeHtml(item.url)}</td>
      </tr>
    `;
  }).join('');

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>History</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin: 0; padding: 40px; background: #f8f9fa; color: #202124; }
        .container { max-width: 900px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        h1 { font-weight: 400; margin-bottom: 20px; font-size: 24px; }
        table { width: 100%; border-collapse: collapse; }
        tr:hover { background-color: #f1f3f4; }
        a.clear-btn { display: inline-block; background: #d93025; color: white; text-decoration: none; padding: 8px 16px; border-radius: 4px; font-size: 13px; margin-bottom: 20px; }
        a.clear-btn:hover { background: #c5221f; }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>History</h1>
        <a class="clear-btn" href="${CLEAR_HISTORY_FRAGMENT}">Clear Browsing Data</a>
        <table>
          ${rows || '<tr><td colspan="3" style="padding: 20px; text-align: center; color: #5f6368;">No history yet.</td></tr>'}
        </table>
      </div>
    </body>
    </html>
  `;
}
