# DrawMaster 🎨

**An offline-first drawing academy for learners of all ages.** DrawMaster helps beginners and developing artists learn drawing through guided lessons, hands-on practice, camera-assisted paper tracing, and locally stored progress.

> **Status:** Functional starter prototype / MVP. This repository is not a production release. See [IMPLEMENTATION_STATUS.md](IMPLEMENTATION_STATUS.md) for verified scope and limitations.

## Features

- Five-level learning path: Foundations, Simple Objects, Animals & Cartoons, Human Drawing, and Advanced Art.
- Cartoon and realistic learning tracks.
- Twenty-four guided lessons with step-by-step instructions and SVG reference guides.
- Responsive drawing canvas with finger, mouse, and stylus-compatible pointer events.
- Pen, eraser, undo, clear, and per-lesson local drawing save/restore.
- Local lesson completion and progress tracking.
- Tracing mode with adjustable reference opacity.
- Saved drawing gallery with restore and PNG export.
- Practice activity indicators and teacher rubric ratings; these are not AI accuracy scores.
- Class progress CSV and full local JSON backup/restore.
- Camera Studio with browser camera access and adjustable reference opacity.
- Manual four-corner paper selection with a simple 2D bounding-box overlay approximation.
- Local Teacher Mode: create assignments, review a local summary, and export progress as JSON.
- Installable PWA with web app manifest, iPad Home Screen metadata, service-worker caching, and offline fallback.
- No sign-in, remote image upload, or external font dependency in the current prototype.

## Platforms

Responsive for iPhone, iPad, Android phones/tablets, and desktop browsers. Camera access and service workers require HTTPS or localhost.

## Quick start

No build step or package installation is required.

**Python**
```bash
python -m http.server 8080
```
Open http://localhost:8080.

**Node.js**
```bash
npx serve .
```

## Install on iPhone or iPad

1. Deploy the project to an HTTPS host.
2. Open the URL in Safari.
3. Choose **Share → Add to Home Screen**.
4. Launch the installed app once while online so the service worker can cache the app shell.
5. Reopen the app. The shell and browser-local progress are available offline.

## Project structure

```text
DrawMaster/
├── assets/icon.svg
├── index.html
├── styles.css
├── app.js
├── sw.js
├── manifest.webmanifest
├── offline.html
├── README.md
└── IMPLEMENTATION_STATUS.md
```

## Starter curriculum

| Level | Focus | Included lessons |
|---|---|---|
| 1 | Foundations | Lines and curves; basic shapes |
| 2 | Simple objects | Flower, house, apple, cup and saucer |
| 3 | Animals & cartoons | Cat, bird, butterfly and tree study |
| 4 | Human drawing | Human eye |
| 5 | Advanced art | Shaded sphere |

The catalogue now contains 24 starter lessons. It is still not a complete 100+ lesson curriculum.

## Drawing gallery, tracing, assessment and backup\n\nTracing mode places the current step reference over the canvas with adjustable opacity. The gallery stores a snapshot and editable stroke data in IndexedDB when available, with browser-local fallback behavior. Teachers can export a CSV class summary and a full JSON device backup, and restore a validated backup. Practice metrics report activity such as stroke count and completion; they are not AI assessment, semantic correctness, or a validated measure of artistic ability.\n\nBackups may contain learner labels, progress, teacher comments and drawings. Store exported files securely, share only with authorized people, and delete them when no longer needed. Local profiles are not authentication or access control.\n\n## Camera Studio

1. Open Camera Studio and grant browser camera permission.
2. Place the device above a flat, well-lit sheet of paper.
3. Select **Select paper corners** and tap the four visible corners clockwise.
4. Adjust reference opacity and practise tracing.

**Important:** the current code uses the selected points to calculate a bounding rectangle. It does not perform perspective homography, paper-edge detection, frame-to-frame tracking, or true AR. If the paper or device moves, realign. The current practice check only confirms drawing activity; it is not semantic or AI assessment. The photo capture currently saves the camera frame, not a composited tracing overlay.

## Privacy and data

- No account is required.
- Drawings, progress, and assignments are stored in browser localStorage.
- Camera access is requested by the browser; the prototype does not upload images.
- Local data is browser/device-specific and can be cleared. It is not cloud backup.
- Avoid entering children's identifying information in this prototype.
- Production use needs consent, learner-profile isolation, parent/teacher permissions, retention rules, and data export/deletion controls.

## Known limitations

- Six starter lessons only; no full lesson authoring system or 100+ lesson library.
- No automatic paper detection or perspective-corrected AR overlay.
- No semantic drawing verification or AI scoring.
- Teacher Mode is local-only; no login, remote classroom sync, or role-based access.
- Offline caching starts after the app shell is first loaded online.
- Real-device QA on supported iPadOS versions and production deployment validation are outstanding. Basic keyboard focus and reduced-motion support are included, but a full accessibility audit remains outstanding.

## Roadmap

1. Expand the curriculum to 100+ curated lessons with a versioned lesson schema.
2. Add automatic paper-edge detection and perspective homography, with manual fallback.
3. Add stable paper tracking and optional native ARKit/ARCore integration.
4. Define per-step drawing rubrics, expected paths, and geometric tolerances.
5. Evaluate on-device semantic drawing assessment or an explicitly consent-based backend.
6. Add parent/teacher access controls, profile isolation, and data export/deletion.
7. Complete accessibility, iOS/iPadOS/Android device testing, security review, CSP, and deployment hardening.
8. Consider Capacitor or native SwiftUI for App Store distribution.

## License

No license has been added. Reuse and redistribution are not granted by default.


## Learner profiles and class ratings

The local prototype supports multiple learner profiles on one browser/device. Each profile has a username, display name, interests, separate lesson completion, separate practice drawings, assignments, and a teacher rating history. Teacher Mode can record a 1–5 follow-up rating for a lesson/class, select a skill area, and add written feedback. Progress exports as JSON.

**Important privacy/security boundary:** usernames are profile labels, not authenticated accounts. Profiles and ratings are stored locally in the browser and are not protected from another person using the same device, synchronized across devices, or backed up remotely. Do not enter children's full names, contact details, sensitive information, or identifiable school records. Before classroom or production use, add secure authentication, teacher/student roles, parent/guardian consent where applicable, server-side access controls, audit logs, retention/deletion controls, and a privacy review.


## Colourful interface, voice tutor and sketch review

- Colourful responsive home-screen activity tiles and updated learning theme.
- Step-by-step voice tutor using the browser/device Speech Synthesis API, with English (India), English (US), Tamil, playback controls and adjustable speed. Available voices depend on the browser and installed device voices; speech synthesis support and offline voice availability vary by platform.
- Camera/photo sketch submission with local preview, rotation, and a learner self-review checklist that produces a practice plan.
- Sketch images are processed locally in the browser and are not uploaded by this feature.
- **AI assessment is not yet enabled.** Reliable visual comparison and annotated AI feedback require a configured vision model (on-device or consent-based backend); no API key is embedded in this static frontend.


## Optional AI sketch assessment (P3)

The offline checklist remains available without an AI service. An optional AI feedback action sends the selected image only after the learner/guardian/teacher checks the consent box and taps **Send sketch for AI feedback**.

### Deployment

The AI endpoint is a Vercel serverless function at `/api/assess-sketch`. GitHub Pages is static hosting and cannot run this function. To enable AI assessment, deploy the repository to Vercel (or adapt the endpoint to another trusted server), then configure the server-side environment variable:

- `GEMINI_API_KEY` — Google Gemini API key. Store it in Vercel project Environment Variables; never put it in HTML, JavaScript, or a committed file.

The endpoint currently uses `gemini-3.1-flash-lite`, accepts JPEG/PNG/WebP up to 5 MB, limits prompt/output lengths, and returns structured suggestions. The image is not stored by this application endpoint. Provider processing and retention are governed by the provider's terms and account tier. Google states that free-tier content may be used to improve its products; review the current terms before enabling this for learner images. For sensitive or children's images, do not use the free tier; obtain appropriate guardian/teacher permission and use a provider configuration with suitable data protections. See [Gemini API pricing and data-use notes](https://ai.google.dev/gemini-api/docs/pricing).

### What AI feedback does and does not do

- Gives descriptive feedback on visible strengths, proportions, placement, line quality, details and shading.
- Suggests a short next exercise in supportive language.
- Does not identify the learner, assign a validated grade, or establish artistic ability.
- Does not compare against the lesson reference image in this initial integration. A reference-aware comparison and annotated overlays are a later stage.
- The offline self-review continues to work if the backend is not configured or unavailable.

### Local development

The static app can still be run with a static server, but the AI route will return an unavailable message. To test the serverless route, deploy a preview to Vercel with the environment variable configured. Do not test with identifiable children's photos.
