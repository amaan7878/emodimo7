# emodimo7 — Adsterra & Adsux Advertising Setup

This site runs **Adsterra** and **Adsux** side by side as independent advertising networks.

## Centralized Configuration
Manage both networks in `ad-config.js`:
- **Enable/disable Adsux:** set `AD_CONFIG.adsux.enabled = true | false`
- **Enable/disable Adsterra:** set `AD_CONFIG.adsterra.enabled = true | false`
- **Toggle individual spaces/placements:** toggle `enabled` on any entry in `AD_CONFIG.adsux.placements`, `AD_CONFIG.adsux.spaces`, or `AD_CONFIG.adsterra.placements`

## Adsux Setup
1. **Global Script:** Paste your exact Adsux `<script>` tag into `index.html` inside `<head>` at `<!-- [ADSUX_GLOBAL_SCRIPT_HERE] -->` (include `data-adsux-global="true"`), OR set `AD_CONFIG.adsux.globalScript.src` in `ad-config.js`.
2. **Direct Link (optional):** Set `AD_CONFIG.adsux.directLink.url` in `ad-config.js` (never auto-redirects or opens unwanted popups).
3. **All 12 Adsux Placement IDs configured in `ad-config.js`:**
   - `320x50`: `aw4_lmxy0x_320-50`
   - `300x600`: `aw4_lmxy0x_300-600`
   - `250x250`: `aw4_lmxy0x_250-250`
   - `728x90`: `aw4_lmxy0x_728-90`
   - `160x600`: `aw4_lmxy0x_160-600`
   - `300x250`: `aw4_lmxy0x_300-250`
   - `970x250`: `aw4_lmxy0x_970-250`
   - `160x300`: `aw4_lmxy0x_160-300`
   - `336x280`: `aw4_lmxy0x_336-280`
   - `468x60`: `aw4_lmxy0x_468-60`
   - `120x600`: `aw4_lmxy0x_120-600`
   - `300x150`: `aw4_lmxy0x_300-150`

## Adsterra Units (Preserved Intact in `index.html`)
1. Popunder (TOP) — `<head>`
2. Social Bar (TOP) — before `</body>`
3. Native Banner — `#adsterra-native-banner`
4. Banner 728x90 — `#adsterra-728x90`
5. Banner 468x60 — `#adsterra-468x60`
6. Banner 320x50 — `#adsterra-320x50`
7. Banner 300x250 — `#adsterra-300x250`
8. Banner 160x600 — `#adsterra-160x600`
9. Banner 160x300 — `#adsterra-160x300`
