// Electron's <webview> custom element does not always expose the full
// WebviewTag API (getURL, isDevToolsOpened, canGoBack, etc.) the instant
// it's created/appended - there's a brief window before Electron finishes
// attaching the guest view where calling those methods throws
// "X is not a function". Every direct webview method call goes through
// this helper so that race never becomes an uncaught exception.
export function safeWebviewCall<T>(
  webview: Electron.WebviewTag | null | undefined,
  fn: (wv: Electron.WebviewTag) => T,
  fallback: T
): T {
  if (!webview) return fallback;
  try {
    return fn(webview);
  } catch {
    return fallback;
  }
}
