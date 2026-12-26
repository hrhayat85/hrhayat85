# SMB CLOUD — Demo UI

**DEMO only — sample data, no real files.**

This is a static GitHub Pages demo of the SMB CLOUD personal NAS interface.
Everything runs in your browser:

- Dashboard with storage stats and file-type chart (sample numbers)
- File explorer with folders, breadcrumb, search, sort, grid/list view
- Photo gallery — scenes are generated SVG artwork, no image files
- Video player — animated canvas placeholder, no video file
- Music player — WebAudio-generated demo tone, no audio file
- Documents — inline sample text preview
- Global search, favorites, and recently viewed (saved in your browser)

Any password works on the demo login screen.

## Real app

The real SMB CLOUD runs on your own OpenMediaVault home server, on your
local network only (for example `http://192.168.0.144:8080`), where it
browses and streams your actual files. That version is delivered separately
as a ZIP — it is not hosted on GitHub, and your files never leave your home.

## Files

- `index.html` — page structure
- `style.css` — dark/light responsive theme
- `script.js` — demo data and all client-side logic

No build step, no dependencies, no binary assets.
