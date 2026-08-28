import { app } from 'electron';

// Must be called before app.whenReady().
export function applyPrivacySwitches(): void {
  // 1. Enable Encrypted Client Hello (ECH)
  app.commandLine.appendSwitch('enable-features', 'EncryptedClientHello');

  // 2. Disable WebRTC IP Leakage (prevents exposing internal LAN IPs to websites)
  app.commandLine.appendSwitch('force-webrtc-ip-handling-policy', 'disable_non_proxied_udp');

  // 3. Disable telemetry & fingerprintable features
  app.commandLine.appendSwitch('disable-speech-api');
  app.commandLine.appendSwitch('no-pings'); // Blocks hyperlink auditing (<a ping>)
}
