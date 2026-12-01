# MODUL — Workspace Builder

**Live demo:** [Open MODUL](https://modul-configurator.pages.dev/)

An independent interactive product configurator for a fictional workspace brand. Explore a parametric desk in 3D, choose dimensions and finishes, add accessories, and export a configuration with its calculated price.

![MODUL desktop preview](docs/screenshots/desktop.png)

## Features

- 72 configurations: three widths, three surfaces, two frames and two optional accessories.
- Native WebGL rendering with procedural rounded geometry, orbit controls, camera presets and pinch zoom. A Canvas software renderer supports browsers without WebGL.
- Responsive controls, live USD estimate, keyboard camera navigation, JSON export, share URLs and best-effort local persistence.
- Zero third-party runtime dependencies, no backend, checkout, external assets or application telemetry.

## Quick start

Requirements: Node.js 22+ for tests, Python 3 for the static build. No package installation is required.

```sh
npm test
python3 build-standalone.py
python3 tests/build_test.py
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open <http://127.0.0.1:8080/>. You can also open `dist/index.html` directly; sharing uses JSON rather than a URL in file mode. On Windows, use `py -3` instead of `python3` if necessary.

## Architecture

| File | Responsibility |
| --- | --- |
| `config.js` | Catalog, normalized state, pricing and URL serialization |
| `scene.js` | Procedural meshes, WebGL and software renderers, shared camera input |
| `app.js` | UI, state changes, local storage, export and sharing |
| `index.html`, `styles.css` | Semantic page and responsive design |
| `build-standalone.py` | Dependency-free UTF-8 standalone build and deployment headers |

Only the generated `dist/` directory is deployed. Source, test files and screenshots are not part of the hosted output.

## Quality checks

`npm test` checks pricing, invalid input, all 72 combinations, URL round trips and storage behavior. CI checks syntax, deterministic build output and CSP script integrity. Optional browser QA (development tooling only):

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install playwright==1.57.0
python -m playwright install chromium
python tests/browser.py
python tests/layout.py
python tests/touch.py
python tests/csp.py
```

On Linux, browser system libraries may also be required. Set `MODUL_CHROMIUM` to an existing Chromium executable if preferred. Browser tests use the generated page with `set_content`; they are not live deployment tests. See [verification and limitations](docs/verification.md).

<img src="docs/screenshots/mobile.png" alt="Mobile layout of MODUL" width="310">

## Deployment — Cloudflare Pages

Connect the repository through the Pages Git integration (not a Worker or direct upload). Select `main`, framework preset **None**, build command `npm test && python3 build-standalone.py && python3 tests/build_test.py`, output directory `dist`, root directory left at the repository root. No environment secrets, database or paid backend is needed. The build generates `_headers` for the static responses.

## Project status and rights

Independent portfolio concept, not a commissioned client case or a real store. Prices and dimensions are illustrative; the model is not a manufacturing specification. The LED is a colored emissive strip rather than physically simulated lighting. No open-source license has been granted at this time. The repository is for evaluation; platform terms still apply. The owner may choose a license later. No commercial asset or third-party library is bundled.
