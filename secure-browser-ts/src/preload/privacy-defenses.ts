import { ipcRenderer } from 'electron';

// contextIsolation is true (correctly, for security), which means this
// preload runs in its own private JS realm. Patching prototypes here only
// patches the preload's own copies - the actual page's HTMLCanvasElement,
// WebGLRenderingContext, navigator, etc. are completely separate objects
// and never see these changes. The only way to actually affect what the
// page (and its fingerprinting scripts) observe is to inject real code
// into the page's own main world via a <script> tag.
(function applyPrivacyDefenses(): void {
  try {
    const spoofFingerprint = ipcRenderer.sendSync('shield:getSpoofFingerprintSync');
    if (!spoofFingerprint) return;

    // Fresh random noise every navigation (this preload re-runs on every
    // page load), so repeated fingerprint tests produce different results
    // instead of the same deterministic hash every time.
    const canvasNoise = Math.floor(Math.random() * 254) + 1;
    const audioNoise = (Math.random() * 0.0002) - 0.0001;

    const injected = `(function() {
      try {
        // 1. Canvas noise - patch both the toDataURL export path and the
        // direct getImageData() read path (many fingerprint scripts use
        // the latter directly instead of exporting an image).
        var canvasNoise = ${canvasNoise};
        var origGetImageData = CanvasRenderingContext2D.prototype.getImageData;
        CanvasRenderingContext2D.prototype.getImageData = function() {
          var imageData = origGetImageData.apply(this, arguments);
          for (var i = 0; i < imageData.data.length; i += 4) {
            imageData.data[i] = (imageData.data[i] + canvasNoise) % 255;
            imageData.data[i + 1] = (imageData.data[i + 1] + canvasNoise) % 255;
            imageData.data[i + 2] = (imageData.data[i + 2] + canvasNoise) % 255;
          }
          return imageData;
        };
        var origToDataURL = HTMLCanvasElement.prototype.toDataURL;
        HTMLCanvasElement.prototype.toDataURL = function() {
          try {
            var ctx = this.getContext('2d');
            if (ctx && this.width > 0 && this.height > 0) {
              var imgData = origGetImageData.call(ctx, 0, 0, this.width, this.height);
              for (var i = 0; i < imgData.data.length; i += 4) {
                imgData.data[i] = (imgData.data[i] + canvasNoise) % 255;
              }
              ctx.putImageData(imgData, 0, 0);
            }
          } catch (e) {}
          return origToDataURL.apply(this, arguments);
        };

        // 2. Audio fingerprint noise (AudioBuffer channel data + analyser output)
        var audioNoise = ${audioNoise};
        if (typeof AudioBuffer !== 'undefined') {
          var origGetChannelData = AudioBuffer.prototype.getChannelData;
          AudioBuffer.prototype.getChannelData = function() {
            var data = origGetChannelData.apply(this, arguments);
            for (var i = 0; i < data.length; i += 100) {
              data[i] = data[i] + audioNoise;
            }
            return data;
          };
        }

        // 3. WebGL vendor/renderer masking - both WebGL1 and WebGL2, since
        // they are separate prototype chains and a site can use either.
        function maskGlParameter(ctor) {
          if (typeof ctor === 'undefined') return;
          var origGetParameter = ctor.prototype.getParameter;
          ctor.prototype.getParameter = function(parameter) {
            if (parameter === 37445) return 'Generic Graphics Vendor'; // UNMASKED_VENDOR_WEBGL
            if (parameter === 37446) return 'Generic Graphics Renderer'; // UNMASKED_RENDERER_WEBGL
            return origGetParameter.apply(this, arguments);
          };
        }
        maskGlParameter(window.WebGLRenderingContext);
        maskGlParameter(window.WebGL2RenderingContext);

        // 4. navigator.platform / hardwareConcurrency - kept consistent
        // with the spoofed Windows user-agent (a UA/platform mismatch is
        // itself a well-known bot-detection signal).
        Object.defineProperty(navigator, 'platform', { get: function() { return 'Win32'; } });
        Object.defineProperty(navigator, 'hardwareConcurrency', { get: function() { return 8; } });

        // 5. Screen dimensions - generic common resolution instead of the real one.
        Object.defineProperty(screen, 'width', { get: function() { return 1920; } });
        Object.defineProperty(screen, 'height', { get: function() { return 1080; } });
        Object.defineProperty(screen, 'availWidth', { get: function() { return 1920; } });
        Object.defineProperty(screen, 'availHeight', { get: function() { return 1040; } });

        // 6. Timezone / language - generic values instead of the real locale.
        Date.prototype.getTimezoneOffset = function() { return 0; };
        if (window.Intl && Intl.DateTimeFormat) {
          var origResolvedOptions = Intl.DateTimeFormat.prototype.resolvedOptions;
          Intl.DateTimeFormat.prototype.resolvedOptions = function() {
            var result = origResolvedOptions.apply(this, arguments);
            result.timeZone = 'UTC';
            return result;
          };
        }
        Object.defineProperty(navigator, 'language', { get: function() { return 'en-US'; } });
        Object.defineProperty(navigator, 'languages', { get: function() { return ['en-US', 'en']; } });

        // 7. navigator.connection - generic values instead of real network characteristics.
        if (navigator.connection) {
          try {
            Object.defineProperty(navigator.connection, 'downlink', { get: function() { return 10; } });
            Object.defineProperty(navigator.connection, 'rtt', { get: function() { return 50; } });
            Object.defineProperty(navigator.connection, 'effectiveType', { get: function() { return '4g'; } });
          } catch (e) {}
        }

        // 8. Fake chrome.* APIs - Electron's Chromium build doesn't ship
        // Google's proprietary chrome.csi/loadTimes/app, and their absence
        // is itself used as a "not really Chrome" signal by some sites.
        window.chrome = window.chrome || {};
        window.chrome.csi = function() {
          return {
            startE: performance.timing.navigationStart,
            onloadT: performance.timing.domContentLoadedEventEnd,
            pageT: Date.now() - performance.timing.navigationStart,
            tran: 15
          };
        };
        window.chrome.loadTimes = function() {
          var t = performance.timing;
          return {
            requestTime: t.navigationStart / 1000,
            startLoadTime: t.navigationStart / 1000,
            commitLoadTime: t.responseStart / 1000,
            finishDocumentLoadTime: t.domContentLoadedEventEnd / 1000,
            finishLoadTime: (t.loadEventEnd || t.domContentLoadedEventEnd) / 1000,
            firstPaintTime: t.responseStart / 1000,
            firstPaintAfterLoadTime: 0,
            navigationType: 'Other',
            wasFetchedViaSpdy: false,
            wasNpnNegotiated: false,
            npnNegotiatedProtocol: 'unknown',
            wasAlternateProtocolAvailable: false,
            connectionInfo: 'http/1.1'
          };
        };
        window.chrome.app = {
          isInstalled: false,
          InstallState: { DISABLED: 'disabled', INSTALLED: 'installed', NOT_INSTALLED: 'not_installed' },
          RunningState: { CANNOT_RUN: 'cannot_run', READY_TO_RUN: 'ready_to_run', RUNNING: 'running' }
        };

        // 9. Fake plugins/mimeTypes - a real Chrome profile reports 5
        // PDF-viewer-related plugin entries by default; a real prototype
        // chain (Object.create(Plugin.prototype)) so instanceof checks pass.
        if (typeof Plugin !== 'undefined' && typeof PluginArray !== 'undefined') {
          var pluginData = [
            { name: 'PDF Viewer', filename: 'internal-pdf-viewer', description: 'Portable Document Format' },
            { name: 'Chrome PDF Viewer', filename: 'internal-pdf-viewer', description: 'Portable Document Format' },
            { name: 'Chromium PDF Viewer', filename: 'internal-pdf-viewer', description: 'Portable Document Format' },
            { name: 'Microsoft Edge PDF Viewer', filename: 'internal-pdf-viewer', description: 'Portable Document Format' },
            { name: 'WebKit built-in PDF', filename: 'internal-pdf-viewer', description: 'Portable Document Format' }
          ];
          var fakePlugins = pluginData.map(function(p) {
            var plugin = Object.create(Plugin.prototype);
            Object.defineProperties(plugin, {
              name: { value: p.name, enumerable: true },
              filename: { value: p.filename, enumerable: true },
              description: { value: p.description, enumerable: true },
              length: { value: 1, enumerable: true }
            });
            return plugin;
          });
          var fakePluginArray = Object.create(PluginArray.prototype);
          fakePlugins.forEach(function(p, i) {
            fakePluginArray[i] = p;
            fakePluginArray[p.name] = p;
          });
          Object.defineProperty(fakePluginArray, 'length', { value: fakePlugins.length, enumerable: true });
          fakePluginArray.item = function(i) { return fakePlugins[i]; };
          fakePluginArray.namedItem = function(name) {
            return fakePlugins.filter(function(p) { return p.name === name; })[0];
          };
          Object.defineProperty(navigator, 'plugins', { get: function() { return fakePluginArray; } });
        }

        // 10. Notification.permission - report the real, unmodified default
        // ('default', i.e. not yet asked) rather than anything overridden.
        if (window.Notification) {
          Object.defineProperty(Notification, 'permission', { get: function() { return 'default'; } });
        }
      } catch (e) {
        console.error('[privacy-defenses] injected script failed:', e);
      }
    })();`;

    const script = document.createElement('script');
    script.textContent = injected;

    function inject(): void {
      (document.head || document.documentElement).appendChild(script);
      script.remove(); // the code already ran synchronously; this just tidies the DOM
    }

    // This preload runs at document-start, before the HTML parser has
    // necessarily created <html>/<head> yet - document.documentElement can
    // still be null at this point. Wait for it via MutationObserver rather
    // than assuming it already exists.
    if (document.documentElement) {
      inject();
    } else {
      const observer = new MutationObserver(() => {
        if (document.documentElement) {
          observer.disconnect();
          inject();
        }
      });
      observer.observe(document, { childList: true });
    }
  } catch (err) {
    console.error('[privacy-defenses] preload failed:', err);
  }
})();
