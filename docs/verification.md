# Release verification — 1.0.0 candidate

The visual design and application source are unchanged from MODUL v0.3. The generated index.html is byte-identical to the previously tested standalone artifact (SHA-256 `a2311f193643a3af20d45e6b47f86dfec4fca3ae1bc2e579b0a42f1fa0e7089e`). The new work is repository organization, deterministic build, CI, deployment headers and documentation.

## Evidence

- Prior v0.3: 9 unit tests, 3 Chromium scenarios, 270 layout transitions (15 widths, touch and mouse contexts, 9 material/width combinations). The actual mobile recordings were manually reviewed; the material-dependent camera toolbar jump was no longer observed. Native WebGL was observed on the user's desktop in v0.2; v0.3 changes were CSS/layout only. Actual mobile gestures and configuration changes were observed; frame rate was not benchmarked.
- Fresh audit of v0.3: 9 unit tests, JS syntax checks, 3 Chromium smoke scenarios (1440, 390, 320 px), Canvas software mode. Screenshots in this repository are real test output, not generated mockups.
- This repository adds a deterministic build check, a CSP script hash and basic security headers. Fresh repository tests: 9 unit tests, JS syntax, deterministic build and CSP hash, 3 browser smoke scenarios in Canvas mode, and an offline meta-CSP smoke test (configuration, rendering, export and copy fallback). An intercepted HTTPS navigation attempt was blocked by the test environment (ERR_BLOCKED_BY_ADMINISTRATOR); real HTTP response headers, clipboard and persistence remain unverified. CI has not yet executed on GitHub; Cloudflare has not yet served these headers. A regex scan for common GitHub/OpenAI/AWS credentials, JWTs and private keys found no matches; no dedicated Gitleaks binary was available.

## Security scope

Application state from URLs and local storage is normalized to enumerated catalog values; rendered text uses textContent or input values, not user-supplied markup. No application API, network calls, analytics, runtime packages, credentials or private customer data were identified in the reviewed source. This is a bounded source review, not a penetration test. Git history is new; secret scanning should still be run before pushing. No external references were bundled as code/assets. Research references (not dependencies): UPLIFT Desk, USM configurator, Tylko; Three.js, React Three Fiber and Drei were considered but are not included.

## Open checks

- Live HTTPS URL, clipboard and share restoration, reload persistence, response headers and download on real hosted page.
- GPU performance and broader browser compatibility; software fallback is a small custom renderer, not a production-grade general-purpose engine.
- WebGL context loss requires reload. Physical materials and lighting are illustrative.
- Prior synthetic post-gesture tap was inconsistent at 320 px; real mobile v0.3 recording did not reveal a blocking issue, but this is not an exhaustive device matrix.
- The release uses the default copyright position rather than granting a new license. Public GitHub visibility enables viewing and platform-permitted forking. Trademark clearance for commercial use of the fictional name has not been performed.
