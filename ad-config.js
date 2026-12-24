/**
 * Centralized Advertising Configuration for emodimo7
 * Manages Adsterra and Adsux independently without modifying existing Adsterra scripts.
 */
window.AD_CONFIG = {
  adsterra: {
    enabled: true,
    // Existing Adsterra placements in index.html (preserved intact)
    placements: {
      popunder: { enabled: true },
      socialBar: { enabled: true },
      nativeBanner: { enabled: true, containerId: 'adsterra-native-banner' },
      banner728x90: { enabled: true, containerId: 'adsterra-728x90' },
      banner468x60: { enabled: true, containerId: 'adsterra-468x60' },
      banner320x50: { enabled: true, containerId: 'adsterra-320x50' },
      banner300x250: { enabled: true, containerId: 'adsterra-300x250' },
      banner160x600: { enabled: true, containerId: 'adsterra-160x600' },
      banner160x300: { enabled: true, containerId: 'adsterra-160x300' },
    },
  },

  adsux: {
    enabled: true,

    // Paste your Adsux global script src/attributes here if loading dynamically,
    // or paste the exact <script> tag in index.html <head> at [ADSUX_GLOBAL_SCRIPT_HERE].
    globalScript: {
      src: '',
      attributes: {
        async: true,
      },
    },

    // Adsux Direct Link (stored separately; never auto-redirects or force-opens)
    directLink: {
      enabled: false,
      url: '', // Paste complete Adsux Direct Link URL from dashboard
      openInNewTab: true,
    },

    // All 12 exact Adsux placement IDs (do not modify IDs)
    placements: {
      '320x50':  { enabled: true, axid: 'aw4_lmxy0x_320-50',  width: 320, height: 50 },
      '300x600': { enabled: true, axid: 'aw4_lmxy0x_300-600', width: 300, height: 600 },
      '250x250': { enabled: true, axid: 'aw4_lmxy0x_250-250', width: 250, height: 250 },
      '728x90':  { enabled: true, axid: 'aw4_lmxy0x_728-90',  width: 728, height: 90 },
      '160x600': { enabled: true, axid: 'aw4_lmxy0x_160-600', width: 160, height: 600 },
      '300x250': { enabled: true, axid: 'aw4_lmxy0x_300-250', width: 300, height: 250 },
      '970x250': { enabled: true, axid: 'aw4_lmxy0x_970-250', width: 970, height: 250 },
      '160x300': { enabled: true, axid: 'aw4_lmxy0x_160-300', width: 160, height: 300 },
      '336x280': { enabled: true, axid: 'aw4_lmxy0x_336-280', width: 336, height: 280 },
      '468x60':  { enabled: true, axid: 'aw4_lmxy0x_468-60',  width: 468, height: 60 },
      '120x600': { enabled: true, axid: 'aw4_lmxy0x_120-600', width: 120, height: 600 },
      '300x150': { enabled: true, axid: 'aw4_lmxy0x_300-150', width: 300, height: 150 },
    },

    // Dedicated Adsux spaces mapped to responsive sizes by breakpoint
    // Breakpoints: wide (>=1024px), tablet (640px-1023px), mobile (<640px)
    spaces: {
      'adsux-home-top': {
        network: 'adsux',
        enabled: true,
        sizes: { wide: '970x250', tablet: '728x90', mobile: '320x50' },
      },
      'adsux-games-grid-break': {
        network: 'adsux',
        enabled: true,
        sizes: { wide: '728x90', tablet: '468x60', mobile: '300x150' },
      },
      'adsux-mid-content': {
        network: 'adsux',
        enabled: true,
        sizes: { wide: '336x280', tablet: '300x250', mobile: '250x250' },
      },
      'adsux-home-bottom': {
        network: 'adsux',
        enabled: true,
        sizes: { wide: '728x90', tablet: '468x60', mobile: '320x50' },
      },
      'adsux-rail-left': {
        network: 'adsux',
        enabled: true,
        sizes: { wide: '120x600', tablet: null, mobile: null },
      },
      'adsux-rail-right': {
        network: 'adsux',
        enabled: true,
        sizes: { wide: '300x600', tablet: null, mobile: null },
      },
      'adsux-game-top': {
        network: 'adsux',
        enabled: true,
        sizes: { wide: '468x60', tablet: '468x60', mobile: '320x50' },
      },
      'adsux-game-bottom': {
        network: 'adsux',
        enabled: true,
        sizes: { wide: '300x150', tablet: '300x150', mobile: '320x50' },
      },
    },
  },
};
