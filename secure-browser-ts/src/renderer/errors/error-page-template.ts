import { escapeHtml } from '../dom';

export function generateErrorPageHtml(url: string, description: string, errorCode: number): string {
  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <title>Page Unavailable</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          margin: 0;
          height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #f8f9fa;
          color: #202124;
        }
        .container { max-width: 480px; padding: 40px; text-align: center; }
        .icon { font-size: 48px; margin-bottom: 16px; }
        h1 { font-size: 20px; font-weight: 500; margin: 0 0 8px; }
        p { color: #5f6368; font-size: 14px; margin: 0 0 4px; word-break: break-all; }
        .code { color: #9aa0a6; font-size: 12px; margin-top: 8px; }
        button {
          margin-top: 20px;
          background: #1a73e8;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 13px;
        }
        button:hover { background: #1765cc; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="icon">⚠️</div>
        <h1>This page couldn't load</h1>
        <p>${escapeHtml(url)}</p>
        <p class="code">${escapeHtml(description)} (${errorCode})</p>
        <button onclick="location.href='${escapeHtml(url)}'">Retry</button>
      </div>
    </body>
    </html>
  `;
}
