(function applyPrivacyDefenses(): void {
  try {
    // 1. Canvas Noise Generator
    const originalToDataURL = HTMLCanvasElement.prototype.toDataURL;
    HTMLCanvasElement.prototype.toDataURL = function (type?: string, quality?: any): string {
      try {
        const context = this.getContext('2d');
        if (context && this.width > 0 && this.height > 0) {
          const imageData = context.getImageData(0, 0, 1, 1);
          imageData.data[0] = (imageData.data[0] + 1) % 255;
          context.putImageData(imageData, 0, 0);
        }
      } catch (e) {
        console.error('[privacy-preload] noise injection failed:', e);
      }
      return originalToDataURL.apply(this, [type, quality]);
    };

    // 2. WebGL Hardware Masking
    if (typeof WebGLRenderingContext !== 'undefined') {
      const getParameter = WebGLRenderingContext.prototype.getParameter;
      WebGLRenderingContext.prototype.getParameter = function (parameter: number): any {
        if (parameter === 37445) return 'Generic Graphics Vendor';
        if (parameter === 37446) return 'Generic Graphics Renderer';
        return getParameter.apply(this, [parameter]);
      };
    }

    // 3. User-Agent Client Hints Masking
    Object.defineProperty(navigator, 'userAgentData', {
      get: () => ({
        brands: [
          { brand: 'Chromium', version: '124' },
          { brand: 'Google Chrome', version: '124' },
          { brand: 'Not-A.Brand', version: '99' }
        ],
        mobile: false,
        platform: 'Windows',
        getHighEntropyValues: () => Promise.resolve({
          platform: 'Windows',
          platformVersion: '10.0',
          architecture: 'x86',
          model: '',
          uaFullVersion: '124.0.0.0'
        })
      })
    });

    console.log('[privacy-preload] loaded');
  } catch (err) {
    console.error('Preload script execution failed:', err);
  }
})();
