/**
 * Centralized Ad Manager for emodimo7
 * Safely manages Adsux global script loading, reusable placement rendering,
 * responsive size selection, and independent Adsterra/Adsux toggles.
 */
(function () {
  'use strict';

  function getBreakpoint() {
    var w = window.innerWidth || document.documentElement.clientWidth || 1024;
    if (w >= 1024) return 'wide';
    if (w >= 640) return 'tablet';
    return 'mobile';
  }

  function findExistingAdsuxScript() {
    return document.querySelector('script[data-adsux-global="true"], script[src*="cdn.adsux.com/request/"]');
  }

  function hasAdsuxGlobalScript(cfg) {
    if (!cfg || !cfg.enabled) return false;
    if (window.__ADSUX_GLOBAL_LOADED__) return true;
    if (findExistingAdsuxScript()) return true;
    return Boolean(cfg.globalScript && cfg.globalScript.src);
  }

  function hideAllAdsuxSpaces() {
    document.querySelectorAll('.adsux-slot').forEach(function (el) {
      el.style.display = 'none';
    });
  }

  function ensureAdsuxGlobalScript(cfg) {
    try {
      if (!cfg || !cfg.enabled) return false;
      if (window.__ADSUX_GLOBAL_LOADED__) return true;

      // Check if user already pasted the Adsux script tag in <head>
      var existing = findExistingAdsuxScript();
      if (existing) {
        window.__ADSUX_GLOBAL_LOADED__ = true;
        return true;
      }

      var scriptCfg = cfg.globalScript || {};
      if (!scriptCfg.src) {
        // Global script URL not configured yet; fail silently without breaking site
        return false;
      }

      var s = document.createElement('script');
      s.src = scriptCfg.src;
      s.setAttribute('data-adsux-global', 'true');
      if (scriptCfg.attributes) {
        Object.keys(scriptCfg.attributes).forEach(function (attr) {
          var val = scriptCfg.attributes[attr];
          if (val === true) s.setAttribute(attr, '');
          else if (val !== false && val != null) s.setAttribute(attr, String(val));
        });
      }
      s.onerror = function () {
        // Never let ad script failure crash the application; collapse empty Adsux spaces
        window.__ADSUX_GLOBAL_FAILED__ = true;
        hideAllAdsuxSpaces();
      };
      document.head.appendChild(s);
      window.__ADSUX_GLOBAL_LOADED__ = true;
      return true;
    } catch (_) {
      return false;
    }
  }

  function applyAdsterraVisibility(cfg) {
    try {
      if (!cfg) return;
      var globalEnabled = cfg.enabled !== false;
      var placements = cfg.placements || {};
      Object.keys(placements).forEach(function (key) {
        var item = placements[key];
        if (!item || !item.containerId) return;
        var el = document.getElementById(item.containerId);
        if (!el) return;
        var isVisible = globalEnabled && item.enabled !== false;
        el.style.display = isVisible ? '' : 'none';
      });
    } catch (_) {
      // Keep site running
    }
  }

  function renderAdsuxSpace(containerId, spaceCfg, placementsMap, breakpoint) {
    var container = document.getElementById(containerId);
    if (!container) return;

    if (!spaceCfg || spaceCfg.enabled === false || spaceCfg.network !== 'adsux') {
      container.style.display = 'none';
      return;
    }

    var sizeKey = spaceCfg.sizes ? spaceCfg.sizes[breakpoint] : null;
    if (!sizeKey) {
      container.style.display = 'none';
      return;
    }

    var placement = placementsMap[sizeKey];
    if (!placement || placement.enabled === false || !placement.axid) {
      container.style.display = 'none';
      return;
    }

    container.style.display = '';
    container.style.width = placement.width + 'px';
    container.style.minHeight = placement.height + 'px';
    container.setAttribute('data-active-size', sizeKey);

    // Prevent duplicate placement initialization in the same container
    var current = container.querySelector('[data-axid]');
    if (current && current.getAttribute('data-axid') === placement.axid) {
      return;
    }

    container.innerHTML = '';
    var slot = document.createElement('div');
    slot.setAttribute('data-axid', placement.axid);
    slot.className = 'adsux-unit';
    container.appendChild(slot);
  }

  function renderAllAdsuxSpaces() {
    try {
      var config = window.AD_CONFIG;
      if (!config || !config.adsux) return;

      var adsuxCfg = config.adsux;
      if (!adsuxCfg.enabled || window.__ADSUX_GLOBAL_FAILED__ || !hasAdsuxGlobalScript(adsuxCfg)) {
        hideAllAdsuxSpaces();
        return;
      }

      var loaded = ensureAdsuxGlobalScript(adsuxCfg);
      if (!loaded) {
        hideAllAdsuxSpaces();
        return;
      }

      var bp = getBreakpoint();
      var spaces = adsuxCfg.spaces || {};
      var placements = adsuxCfg.placements || {};

      Object.keys(spaces).forEach(function (spaceId) {
        renderAdsuxSpace(spaceId, spaces[spaceId], placements, bp);
      });
    } catch (_) {
      // Never crash the app if Adsux fails
    }
  }

  function initAds() {
    var config = window.AD_CONFIG || {};
    applyAdsterraVisibility(config.adsterra);
    renderAllAdsuxSpaces();
  }

  // Re-evaluate responsive placements on viewport resize (debounced)
  var resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(renderAllAdsuxSpaces, 200);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAds);
  } else {
    initAds();
  }

  window.AdManager = {
    refreshAdsux: renderAllAdsuxSpaces,
    applyAdsterraVisibility: function () {
      applyAdsterraVisibility((window.AD_CONFIG || {}).adsterra);
    },
    getAdsuxDirectLink: function () {
      var dl = ((window.AD_CONFIG || {}).adsux || {}).directLink || {};
      if (!dl.enabled || !dl.url) return null;
      return { url: dl.url, openInNewTab: dl.openInNewTab !== false };
    },
  };
})();
