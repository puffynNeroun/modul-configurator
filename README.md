# MODUL / Workspace Builder — v0.2 (release candidate)

Independent interactive portfolio concept, not a commercial store or client case. Prices and dimensions are illustrative. No checkout, authentication, network requests or paid services.

## Run
- Open `MODUL.html` directly in a modern browser (standalone build with all code embedded).
- For modular development: `python3 -m http.server 8080 --bind 127.0.0.1` from this directory, then open http://127.0.0.1:8080/.
- Rebuild standalone: `python3 build-standalone.py`.
- Unit tests: `npm test` (Node 18+; no dependencies).
- Optional browser smoke: `python3 tests/browser.py` with Python Playwright and installed Chromium. Set `MODUL_CHROMIUM` to a system Chromium executable if needed. The test uses `page.set_content` on the standalone file; it does not test hosting or URL navigation.

## Compact specification
- Product: one parametric desk with a 70 cm depth, three widths (120/140/160 cm), three surfaces (walnut/oak/white), two frames (graphite/silver), two optional extras (drawer/LED strip).
- 72 combinations. Single configuration state is shared by controls, geometry and pricing; invalid URL options are normalized.
- Camera: orbit drag, scroll zoom, front/top/3D presets, keyboard controls; responsive layout 320 px and above.
- Save: actual downloadable JSON specification; copy JSON when local, share URL when served over HTTP(S). Local storage is best effort; browser restrictions are handled gracefully.
- Design: industrial editorial typography, warm paper and pale olive studio canvas, graphite text, one muted green accent. No stock images, copied commercial assets, gratuitous glass effects, gradients on cards or fake checkout.

## Architecture
`config.js` pure catalog, validation and pricing; `scene.js` procedural rounded meshes, camera, WebGL renderer and Canvas software fallback with depth buffer; `app.js` state, UI, persistence and export; `styles.css` responsive visual system; `index.html` semantic structure. No external runtime dependencies. WebGL and software share the same geometry. The software renderer is a prototype, not a production 3D engine.

## Research and implementation decisions (2026-12-01)
- UPLIFT Desk: https://www.upliftdesk.com/custom-laminate-4-leg-standing-desk/ — desk sizes, finishes and accessories. Use immediate option feedback, not their assets/layout.
- USM: https://www.usm.com/en-uk/how-to-buy/configurator — model-first modular planning, modification and handoff. Adopt a dedicated model area and export.
- Tylko: https://dstm-nuxt.public.cloud.tylko.com/en-pl/faq/articles/shelves/what-is-the-configurator — dimension/material selection. Keep controls grouped by decision type.
- Three.js, MIT: https://github.com/mrdoob/three.js and https://threejs.org/docs/pages/OrbitControls — selected candidate for production 3D renderer. Use OrbitControls and standard materials, not a custom engine long term.
- React Three Fiber and Drei, MIT: https://github.com/pmndrs/react-three-fiber and https://github.com/pmndrs/drei — alternative when React component composition provides clear benefit. Not needed for this small prototype. Verify matching versions and lockfile on the workstation before installing.
- Actual implementation uses native JS instead of React/Vite/Three because package registry DNS is unavailable in the test container. No third-party source or assets copied. No AWCTL changes.

## QA results and known limitations
- 7 unit tests passed, including all 72 valid combinations, URL serialization and validation.
- Real Chromium at 1440×1000, 390×844, 320×800: all browser smoke scenarios passed. Actual renderer was Canvas software fallback; it is interactive 3D geometry with a per-pixel depth buffer, not an image. Initial rendering artifact (occluded frame showing through top) fixed. Actual screenshots in `qa/`.
- Verified option controls, prices, geometry changes, camera presets/keyboard, JSON download, copy fallback, reset, no horizontal overflow or page errors.
- HTTP navigation in container blocked by administrator policy; WebGL context unavailable there. Hardware WebGL branch, HTTP(S) sharing and persistence across reloads, touch gestures on actual phones, color contrast audit and GPU/CPU performance still need testing on user hardware. No public deployment yet.
- The LED is modeled as an emissive-colored strip, not physically accurate bounced lighting. Desk geometry and material textures are procedural and not manufacturing specifications. Realistic PBR materials, anti-aliasing and refined lighting are v0.2 priorities; avoid shipping a custom general-purpose renderer as a production dependency.
- Portfolio label: Independent Concept / Interactive Demo. No invented clients, orders, metrics or commercial claims.

## v0.2 changes
- Preserved the desktop design, geometry, pricing, offline architecture and camera elevation limits.
- Shared pointer input for both renderers, with two-finger pinch zoom and per-pointer cancellation. Touch-aware hints and larger touch targets.
- Explicit URL configuration now takes precedence even when localStorage throws.
- 9 unit tests passed; original 3 browser smoke scenarios passed in Canvas fallback. `MODUL_CHROMIUM=/usr/bin/chromium python tests/touch.py` checks touch presets before gestures, pinch, orbit, touch target sizes and overflow at 390 and 320 px. A synthetic tap immediately after gestures was not consistently delivered by Chromium at 320 px; this is an open manual check, not a confirmed fix. Physical-phone testing, WebGL regression on user hardware, real HTTPS sharing and reload persistence remain release checks.
- WebGL context-loss recovery is not implemented; reload restores the renderer if available. No infrastructure changes.

## v0.3 — mobile layout fix
- Physical-phone v0.2 screen recording (44.4 s) showed material-dependent wrapping of the camera controls. Touch orbit, pinch and configuration changes worked; the download prompt appeared. Downloaded file contents and public HTTPS share behavior were not checked on the phone.
- Fixed the preview footer layout on narrow screens, plus touch-enabled split layouts through 1050 px. The label stays on its own row without wrapping; the camera controls remain stationary. No changes to JavaScript, geometry or pricing.
- 9 unit tests and 3 Chromium browser smoke scenarios passed. `MODUL_CHROMIUM=/usr/bin/chromium python tests/layout.py` checks 15 viewport widths (320–1440 px), both touch and non-touch contexts and 9 material/width combinations per context: 270 transitions passed (run in two batches). Checks exact toolbar geometry and label vertical geometry, containment, overlap and horizontal overflow. Screenshots at 320 and 390 px in `qa/layout-*.png`.
- Physical-phone v0.3 retest and deployment still pending. Container browser used Canvas fallback; previous physical-device WebGL results apply to v0.2. No new dependencies or infrastructure changes.
