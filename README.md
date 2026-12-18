# DrawMaster Studio ⚡

**An offline-first drawing academy with guided lessons, a pressure-aware canvas, local learner profiles, and perspective-assisted paper tracing.**

DrawMaster Studio turns a modern browser into a guided creative learning space. It combines a step-by-step drawing curriculum, touch/stylus practice canvas, voice instructions, a local artwork gallery, learner progress, teacher feedback tools, camera-assisted tracing, and optional AI sketch feedback.

> **Release status:** Development / pre-release. The Studio upgrade is being developed on [PR #7](https://github.com/drkvvk2015/DrawMaster/pull/7), based on the welcome/onboarding work in [PR #6](https://github.com/drkvvk2015/DrawMaster/pull/6). This repository is not yet a verified production v1.0.0 release. Features below are labelled by their current implementation status.

## Product principles

The implementation plan for the complete offline-first Studio is maintained in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) and [`docs/IMPLEMENTATION_ROADMAP.md`](docs/IMPLEMENTATION_ROADMAP.md).

- **Practice-first:** short, guided drawing steps with an interactive canvas.
- **Local-first:** learner profiles, progress and drawings are stored in the browser by default.
- **Offline-capable:** a service worker caches the application shell for repeat visits and offline use after a successful first load.
- **Device-adaptive:** responsive layouts for phones, tablets and desktop browsers.
- **Honest AI:** external AI analysis is optional, requires an explicit user action, and is not described as offline or private processing.

## Learner journey

1. **Welcome:** animated glassmorphism welcome screen.
2. **Returning learner:** select an existing browser-local learner profile.
3. **New learner:** create a local profile using a display name, username and optional interests.
4. **Academy dashboard:** review progress, saved drawings and learning levels.
5. **Guided lesson:** follow the reference guide and instructions.
6. **Practice:** draw with touch, mouse or a compatible stylus; use pen, eraser, undo, tracing overlay and PNG export.
7. **Review:** use the local self-review checklist, save artwork, or explicitly opt in to external AI feedback where configured.

Local profiles are not password-protected accounts and do not sync across devices.

## Learning curriculum

The starter curriculum is organised into five learning tiers:

| Tier | Learning focus |
|---|---|
| 1 | Foundations — lines, curves and basic shapes |
| 2 | Spatial objects — everyday objects and simple construction |
| 3 | Characters and fauna — animals, cartoons and natural forms |
| 4 | Human anatomy foundations — introductory facial features |
| 5 | Masterclass rendering — shading and tonal practice |

Lessons contain step names, written instructions and SVG-based reference guides. Cartoon/stylized and realistic tracks are available in the current starter experience. Curriculum depth and lesson count will evolve; the project does not claim a complete professional art-school syllabus.

## Studio capabilities

### Animated glassmorphism interface — implemented

- Welcome and learner entry screen.
- Responsive glass surfaces, gradient accents and subtle motion.
- Reduced-motion preference support.
- Existing dashboard, lesson, teacher and camera views retained.

### ProCraft Rust brush engine — preview, device validation pending

The guided canvas can use ProCraft's platform-independent Rust `StrokeBuilder` compiled to WebAssembly. Browser Pointer Events remain owned by DrawMaster, while ProCraft generates brush stamps that DrawMaster renders into its existing canvas and editable layer model. The browser build is pinned to upstream ProCraft revision `b87e46843b9886d3769586dd6bd41aaba6deb9cd`.

If WebAssembly initialisation fails, the guided canvas falls back to the existing JavaScript renderer. This engine does not fix an OS/browser that fails to deliver pointer events. Physical Android Chrome testing is still a release gate; Chromium automation is not a substitute for testing the user's actual device.

### Practice canvas — pressure-aware input implemented, hardware-dependent

- Pointer Events for touch, mouse and stylus.
- Pressure-derived stroke width when a pen device and browser report usable pressure values.
- Coalesced pointer events where supported.
- Stored pressure, width, tilt and timing metadata for new points.
- Pen, eraser, undo, clear, local save and PNG export.

Pressure and tilt behaviour depends on the stylus, OS, browser and device. A stored tilt value is telemetry only; tilt-driven brush orientation, brush libraries, vector paths, palm rejection guarantees and a native low-latency engine are not claimed. Legacy strokes without pressure metadata continue to render using their saved base size.

### Editable projects — initial version implemented

- Versioned drawing document schema (`drawmaster-document`, version 1) with dimensions, background, ordered layer metadata and editable stroke samples.
- Local IndexedDB project repository, separated from the legacy lesson-drawing keys and gallery database.
- Save and reopen editable projects from the lesson canvas; projects are scoped to the active browser-local learner profile.
- Validation for project identity, document dimensions, layer count/IDs, blend modes, brush values, point coordinates and optional pressure/tilt metadata.
- Project modules are included in the service-worker app-shell cache.

**Current scope:** this first increment stores the existing drawing as one editable layer. Multi-layer editing, compositing UI, layer operations, transactional undo/redo and migration of legacy drawings into projects are not yet implemented. Browser-local IndexedDB is not encrypted; projects remain on this browser/device and do not sync.

### Camera Studio — four-point planar homography implemented

The Camera Studio includes a JavaScript perspective engine in `homography.js`:

- Solves a four-corner planar projective transform (homography).
- Maps the reference guide into a manually selected quadrilateral.
- Renders the guide using a subdivided triangle mesh and affine triangle mapping.
- Validates singular/degenerate corner configurations.
- Provides a fallback unwarped reference view when no four-corner alignment is selected.

**How to use:** open Camera Studio on HTTPS, start the camera, choose **Select paper corners**, then tap the paper corners clockwise in this order: top-left, top-right, bottom-right, bottom-left. Keep the camera and paper still while tracing.

This is a planar 2D projective overlay, not full 3D AR. There is no depth sensing, automatic paper-edge detection, continuous tracking, camera pose estimation, motion compensation, or automatic re-locking after movement. Browser camera access requires HTTPS (or localhost) and permission. Perspective quality must be validated on the target camera/device.

### Voice tutor — browser speech synthesis

The lesson tutor uses the browser's Speech Synthesis API with play, pause, stop, language and speed controls. Voice availability and offline speech support depend on installed OS voices and the browser. Speech synthesis is not bundled as an offline voice engine.

### Gallery and progress — browser-local

- IndexedDB-backed artwork gallery where supported.
- Local lesson progress and learner profiles.
- Teacher assignments, feedback and rating records.
- JSON backup/restore and CSV export.
- PNG export for individual drawings.

Local browser storage is not automatically encrypted. Anyone with access to the same browser profile may be able to access local learner data. Back up important work and protect exported files.

### Optional AI sketch assessment — external service

The optional Gemini-backed endpoint is `/api/assess-sketch`. The learner must choose the image, confirm permission, and explicitly submit it. The image is then sent to the configured backend/provider for analysis. This is **not** an offline feature and it is not covered by a zero-upload guarantee.

The endpoint has origin checks, bounded image/request size, timeout and bounded output protections. Its current per-instance in-memory throttle is best-effort and is not a durable global quota or authentication layer. Do not enable public traffic until shared rate limiting, access controls, provider terms, consent, retention and privacy requirements are reviewed. Configure `GEMINI_API_KEY` only as a server-side deployment secret; never commit it or put it in browser code.

## Platform and input support

| Platform | Expected input | Camera / installation notes |
|---|---|---|
| iPadOS / iOS Safari | Touch; Apple Pencil where Safari exposes pointer input and pressure | HTTPS camera permission; Safari → Share → Add to Home Screen |
| Android Chrome | Touch; compatible stylus where browser exposes pointer pressure | HTTPS camera permission; installable PWA where browser criteria are met |
| Desktop Chrome / Edge / Firefox / Safari | Mouse, touchscreens and supported pen/tablet input | Webcam permission; browser-specific PWA support |

Apple Pencil (1st generation) can provide stylus input on compatible iPads, but it has no physical eraser tip, double-tap or squeeze gesture. Use the on-screen eraser. Actual pressure reporting, latency and palm rejection require device testing.

## Offline behaviour

The service worker uses a versioned cache and precaches the app shell, stylesheets, scripts, manifest and icon. Navigation is network-first with cached app-shell fallback; same-origin static assets are served cache-first after they have been cached.

Offline use requires a successful online visit first. Dynamic serverless API calls, external AI assessment, camera permission prompts, and browser-provided speech voices are not guaranteed to work offline. There is no Background Sync implementation or automatic background asset synchronisation claim.

## Privacy and security

- Learner profiles, progress and artwork are stored in browser-local storage/IndexedDB by default.
- Browser-local storage is not encrypted storage and is not a secure authentication boundary.
- Camera preview is rendered in the browser; camera use requires user permission.
- Optional AI assessment sends a selected image off-device only after explicit consent and submit action.
- Do not store sensitive personal data or identifiable child photographs in this prototype.
- Before school-wide or public deployment, add and review identity/access controls, learner isolation, parental consent where applicable, retention/deletion policy, secure backup, auditability and incident response.

## Quick start

The existing JavaScript fallback can run as a static site without a frontend build step. To enable the optional ProCraft Rust brush engine locally, run `bash scripts/build-procraft-wasm.sh` (Rust 1.95 and wasm-pack 0.13.1). Vercel runs this build automatically. When the generated package is unavailable, DrawMaster continues using its JavaScript canvas renderer.

**Python**
```bash
python -m http.server 8080
```

**Node.js**
```bash
npx serve -s . -l 8080
```

Open [http://localhost:8080](http://localhost:8080). Camera and service-worker APIs are available on localhost for development. The serverless AI endpoint will not run on a basic static server.

## Deployment

Deploy the static application directory to an HTTPS host such as Vercel, Netlify, Cloudflare Pages or GitHub Pages.

- GitHub Pages can serve the static PWA but cannot execute the `/api/assess-sketch` serverless route.
- Vercel can serve the static application and compatible serverless API route.
- Keep API secrets in server-side environment variables.
- Test a preview deployment before merging to the release branch.
- A successful deployment does not replace browser, accessibility, privacy, security or physical-device testing.

## Architecture

The complete target module boundaries, local data model, offline runtime, privacy boundaries and migration strategy are documented in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). The phased delivery sequence, work packages, regression gates and release criteria are in [docs/IMPLEMENTATION_ROADMAP.md](docs/IMPLEMENTATION_ROADMAP.md).


```text
DrawMaster/
├── index.html
├── styles.css
├── studio.css
├── welcome.css
├── app.js
├── homography.js
├── curriculum.js
├── features.js
├── experience.js
├── experience.css
├── vision-assessment.js
├── vision-assessment.css\n├── project-model.js\n├── project-store.js\n├── project-studio.js
├── sw.js
├── manifest.webmanifest
├── offline.html
├── api/
│   └── assess-sketch.js
├── tests/
│   ├── api-assess-sketch.test.js
│   └── homography.test.js
└── .github/
    └── workflows/
        └── validate.yml
```

## Verification

The homography engine includes dependency-free Node tests for identity mapping, perspective corner mapping, degenerate quadrilaterals and invalid dimensions. Run the complete test suite with:

```bash
node --test tests/*.test.js
```

Check JavaScript syntax with:

```bash
node --check app.js
node --check homography.js
node --check features.js
node --check experience.js
node --check vision-assessment.js
```

The automated geometry tests do not replace a real canvas visual test. The mesh renderer, camera coordinate mapping, stylus pressure behaviour and camera preview must be verified on physical devices.

## Editable project layers (preview)\n\nThe Studio preview now supports multiple independently editable stroke layers, layer visibility, opacity, rename, reorder, deletion, and a bounded 60-state undo/redo history. Layered projects are stored in the existing local IndexedDB project repository; the document model already validates multiple layers, so earlier single-layer projects remain readable. This is browser-local preview functionality and still requires real-device interaction testing. The existing legacy lesson-drawing storage remains separate.\n\n## Current release gates

- [ ] Merge and test the welcome/onboarding and Studio upgrade PRs in dependency order.
- [ ] Validate four-corner tracing on Android and iPad cameras under real lighting.
- [ ] Validate stylus pressure reporting, touch input, undo, save/restore and PNG export on target devices.
- [ ] Test offline cold start, cache refresh and upgrade behaviour.
- [ ] Complete accessibility, privacy, security and backup/restore reviews.
- [ ] Add durable shared rate limiting and suitable access controls before public AI assessment.
- [ ] Live-test Gemini only with a replacement server-side key after approvals.
- [ ] Complete production deployment and rollback procedures.

## Roadmap

1. Complete the current Studio preview and physical-device test cycle.
2. Add automated camera calibration and paper-edge detection research.
3. Evaluate camera motion tracking and perspective re-locking.
4. Add brush presets, smoothing and tilt-aware rendering after device capability testing.
5. Add stroke telemetry analysis only after defining measurable, validated learning indicators.
6. Improve classroom identity, roles, consent, retention and secure data export for institutional use.
7. Expand curriculum coverage with reviewed lesson content and versioned lesson metadata.

## Branding and distribution

The product name in this repository is **DrawMaster Studio**. No verified Google Play listing or public store release is asserted by this README. Add official distribution links only after the app has been published and the URLs are confirmed.

## License

No open-source license has been added. Reuse and redistribution are not granted by default.
