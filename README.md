# DrawMaster 🎨

**An offline-first, mobile-friendly drawing academy for beginners and developing artists.**

DrawMaster combines a guided drawing curriculum, an interactive practice canvas, local learner profiles, saved artwork, a voice tutor, camera-assisted practice, teacher tools, and optional AI sketch feedback. The experience is designed for phones, tablets, desktop browsers, and iPad Safari.

> **Project status (9 December 2026):** Active prototype / MVP. Security and data-integrity remediation is merged into the P3 development branch. The animated welcome and learner onboarding experience is proposed in [PR #6](https://github.com/drkvvk2015/DrawMaster/pull/6), which is open as a draft. Do not treat this branch or preview as a production release. See [Implementation status](IMPLEMENTATION_STATUS.md).

## Contents

- [Product experience](#product-experience)
- [Learner onboarding and profiles](#learner-onboarding-and-profiles)
- [Learning curriculum](#learning-curriculum)
- [Drawing workspace](#drawing-workspace)
- [Voice tutor and sketch review](#voice-tutor-and-sketch-review)
- [Gallery, progress and teacher tools](#gallery-progress-and-teacher-tools)
- [Camera Studio and tracing](#camera-studio-and-tracing)
- [Optional AI sketch assessment](#optional-ai-sketch-assessment)
- [Privacy, security and data handling](#privacy-security-and-data-handling)
- [Platform support and Apple Pencil](#platform-support-and-apple-pencil)
- [Run locally](#run-locally)
- [Deploy](#deploy)
- [Project structure](#project-structure)
- [Verification and known limitations](#verification-and-known-limitations)
- [Roadmap](#roadmap)

## Product experience

The intended first-use journey is:

1. **Welcome screen** — an animated glassmorphism introduction to DrawMaster.
2. **Returning learner** — choose a previously created local learner profile and continue.
3. **New learner registration** — enter a display name, username, and optional drawing interests.
4. **Learning dashboard** — explore levels, lessons, and progress.
5. **Guided lesson** — follow the reference and instructions, then draw on the practice canvas.
6. **Save and review** — keep artwork, track completed lessons, and optionally use the self-review or AI feedback tools.

The welcome/onboarding implementation is on [PR #6](https://github.com/drkvvk2015/DrawMaster/pull/6). It includes responsive glass styling, subtle motion, floating decorative elements, and reduced-motion handling. The dashboard and existing lesson experience remain part of the application. Physical-device visual and interaction testing is still required before calling this flow complete.

## Learner onboarding and profiles

The onboarding flow supports:

- Returning learners selecting a previously stored profile.
- First-time profile creation with display name and username.
- Optional drawing interests.
- Separate learner completion/progress and profile-associated practice data.
- Continuing to the learning dashboard after entry.

**Account boundary:** these are browser-local learner profiles, not secure accounts. There is no password authentication, verified identity, cloud synchronisation, or cross-device profile recovery. Anyone with access to the same browser profile may be able to access its local learner data. Do not use this mechanism as a substitute for school, parent, or clinical-grade identity and access management.

Existing local progress should be backed up before testing major changes or clearing browser data.

## Learning curriculum

The starter catalogue contains 24 guided lessons organised across five learning levels:

| Level | Focus | Example lesson topics |
|---|---|---|
| 1 | Foundations | Lines, curves and basic shapes |
| 2 | Simple objects | Flower, house, apple, cup and saucer |
| 3 | Animals and cartoons | Friendly cat, bird, butterfly and tree study |
| 4 | Human drawing | Human eye and introductory figure work |
| 5 | Advanced art | Shading and advanced foundational practice |

The application includes cartoon and realistic learning tracks and step-by-step lesson instructions with reference guides. The catalogue is a starter curriculum, not yet a complete 100+ lesson academy. Lesson coverage and content depth will continue to expand.

## Drawing workspace

The browser-based practice workspace includes:

- Pointer-based drawing input for finger, mouse, and compatible stylus devices.
- Pen and eraser tools.
- Undo and clear actions.
- Step reference and tracing overlay with adjustable opacity.
- Per-lesson drawing save and restore.
- PNG export and a saved-artwork gallery.
- Responsive layout, including an iPad portrait arrangement with the reference guide above the practice canvas.

The exact drawing feel, palm rejection, latency, and stylus behaviour depend on the browser, operating system, and input hardware. Test on the target device before classroom use.

## Voice tutor and sketch review

### Voice drawing tutor

The tutor uses the browser/device Speech Synthesis API and provides playback controls, language selection, and adjustable speech speed. Available voices depend on the operating system, browser, and installed voice packs. Tamil and English voice availability and offline operation vary by device.

The current implementation includes pause/resume handling, stopping narration when leaving a lesson, and guards against delayed speech from a previous lesson.

### Photo/sketch self-review

Learners can select or capture a sketch, preview and rotate it, and use an offline self-review checklist to generate a practice plan. The checklist is a learning aid, not a validated assessment of drawing quality or ability. Image preview and self-review do not by themselves imply that an image has been uploaded.

## Gallery, progress and teacher tools

- Local lesson completion and progress tracking.
- IndexedDB-backed saved gallery entries where supported.
- Drawing restoration and PNG export.
- Local teacher mode with assignments and learner progress summaries.
- Teacher rubric ratings and written feedback.
- CSV class-summary export.
- JSON backup and restore for local learner data and artwork.

### Data integrity and export safeguards

The P3 security/data-integrity remediation includes:

- Gallery rendering through DOM APIs and validation of stored local PNG data URLs.
- IndexedDB operations that wait for transaction completion.
- Removal of learner-owned gallery records when a learner profile is deleted.
- Validation of learner, drawing, and gallery records during backup restore.
- Rollback handling for failed local-storage/IndexedDB restore operations.
- Backup export failure rather than silently omitting gallery data when a gallery read fails.
- Snapshotting learner, lesson, and strokes before asynchronous PNG encoding.
- CSV formula-injection neutralisation.

Backups can contain learner labels, progress, feedback, assignments, and drawings. Store exported files securely and share them only with authorised people.

## Camera Studio and tracing

Camera Studio uses browser camera permissions and provides a camera preview, manual four-corner paper selection, reference opacity, and practice support.

Current geometry is a simple bounding-box approximation based on manually selected points. It is **not** full perspective homography, automatic paper-edge detection, continuous paper tracking, or true augmented reality. If the paper or device moves, realign it manually. Camera access requires HTTPS or localhost and explicit browser permission.

## Optional AI sketch assessment

The offline self-review remains available without an AI service. An optional Gemini-backed endpoint is provided at:

`/api/assess-sketch`

The frontend is designed to require an explicit consent action before sending a selected sketch for AI feedback. The endpoint includes same-origin checks, request and image size limits, an upstream timeout, bounded response output, and best-effort per-instance throttling.

### Configuration

The endpoint is a serverless function and requires a compatible deployment platform such as Vercel. GitHub Pages is static hosting and cannot execute this API route.

To enable the integration:

1. Review the privacy, security, provider, and consent implications first.
2. Deploy the backend to Vercel or adapt the route to a trusted server.
3. Configure `GEMINI_API_KEY` as a server-side Vercel environment variable.
4. Never put the API key in HTML, frontend JavaScript, source control, screenshots, or chat messages.
5. Test only with non-identifiable sample drawings until the required approvals and safeguards are in place.

The current integration targets `gemini-3.1-flash-lite`. The endpoint's request/image limit in the current remediation is **2 MB**. Gemini has not been live-verified in this project because no replacement API key is configured after the previous key was revoked.

### AI feedback boundaries

AI feedback is intended to provide descriptive suggestions about visible features and a possible next exercise. It is not a validated grade, diagnosis, identity check, or reliable measure of artistic ability. Reference-aware comparison and annotated overlays are not established capabilities of this release.

The current in-memory, per-instance rate limiter is best-effort only. It is not a durable global quota or authentication system. Add a shared rate limiter and appropriate access controls before enabling the endpoint for public traffic. Review the provider's current data-use terms and applicable consent requirements before sending learner images.

## Privacy, security and data handling

- Most learner profiles, drawings, progress, assignments, and teacher feedback are stored locally in the browser/device.
- Local storage is not encrypted account storage and does not synchronise across devices.
- Camera and sketch features should not be assumed to upload data unless the explicit AI submission flow is used.
- AI submission requires consent in the user interface, but UI consent alone is not a complete privacy or authorisation system.
- The server endpoint applies origin and payload guards, but additional durable rate limiting and access controls are required before public exposure.
- Do not enter children's full names, contact information, sensitive information, or identifiable school records in this prototype.
- Before classroom or production deployment, implement and review appropriate parent/guardian consent, role-based access, learner isolation, retention/deletion, auditability, secure backup, and incident-response procedures.

## Platform support and Apple Pencil

The PWA is intended for modern mobile and desktop browsers. Camera access and service-worker installation require HTTPS or localhost.

For iPad:

- Open the deployed HTTPS site in Safari.
- Use **Share → Add to Home Screen** to install the PWA.
- Launch once while online so the service worker can cache the app shell.
- Test drawing and lesson navigation in both Safari and the installed Home Screen app.

Apple Pencil (1st generation) can be used as a stylus where iPadOS Safari exposes pointer input. It has no physical eraser tip, double-tap gesture, or squeeze gesture. Use the on-screen eraser tool. Pencil latency, palm rejection, and pointer behaviour must be confirmed on the actual iPad model and iPadOS version.

## Run locally

No build step or package installation is required for the static application.

**Python**
```bash
python -m http.server 8080
```

Open [http://localhost:8080](http://localhost:8080).

**Node.js**
```bash
npx serve .
```

Open the local URL printed by the server. Camera access and service workers require localhost or HTTPS. The AI API route will not run on a basic static server.

## Deploy

### Static PWA

Deploy the static application files to an HTTPS host that supports serving the PWA assets and service worker. GitHub Pages can host the static app but cannot run the `/api/assess-sketch` serverless function.

### Vercel

Vercel can host the static app and the serverless assessment route. Use a preview deployment for branch testing. Configure secrets only in Vercel project environment variables. Do not enable live learner-image assessment until the API protections, consent process, provider terms, and privacy approvals have been reviewed.

The welcome/onboarding branch is a draft PR and should be tested in a preview before merge. A READY deployment indicates deployment completion, not full functional or device validation.

## Project structure

Core application files include:

```text
DrawMaster/
├── index.html
├── styles.css
├── app.js
├── curriculum.js
├── experience.js
├── experience.css
├── features.js
├── sw.js
├── manifest.webmanifest
├── offline.html
├── welcome.css
├── api/
│   └── assess-sketch.js
├── tests/
│   └── api-assess-sketch.test.js
├── .github/
│   └── workflows/
│       └── validate.yml
├── assets/
│   └── icon.svg
├── README.md
└── IMPLEMENTATION_STATUS.md
```

Some optional files may differ by branch or deployment target. Check the branch's actual tree before relying on a path.

## Verification and known limitations

### Automated checks already recorded for the P3 remediation

- Dependency-free Node test suite: **8/8 tests passed** on the remediation branch.
- JavaScript syntax checks and HTML script-reference checks passed.
- API guard smoke tests covered method rejection, origin rejection, oversized request rejection, missing-key handling, and best-effort throttling.
- GitHub Actions validation workflow passed for the verified remediation commit.
- Vercel preview deployment reached READY and the preview HTML/API method response were checked.

These checks are scoped to the commits and environment tested. They do not prove every interaction works on every device.

### Outstanding validation and limitations

- PR #5 security/data-integrity remediation is merged into the P3 development branch, not proof of a production release.
- PR #6 welcome/onboarding is open as a draft and requires review, CI, preview deployment, and device testing.
- Physical Android, iPad Safari, iPad Home Screen PWA, and Apple Pencil testing remain outstanding.
- Browser automation and end-to-end lesson navigation must be completed.
- Gemini live integration has not been tested because the replacement API key is not configured.
- The Gemini rate limiter is per-instance best-effort, not durable or global.
- Local learner profiles are not authenticated accounts or cloud-synced identities.
- Camera Studio is not full AR or perspective-corrected tracing.
- Self-review and activity indicators are not validated AI/artistic scoring.
- Accessibility review beyond implemented responsive and reduced-motion support remains outstanding.
- Production security, privacy, and deployment review remains required.

## Roadmap

1. Complete PR #6 review, automated validation, preview deployment, and welcome-to-dashboard device testing.
2. Verify first-time registration, returning learner selection, progress isolation, and backward compatibility with existing local profiles.
3. Test Next/Previous lesson navigation, pen, eraser, undo, save/restore, gallery, and voice tutor on Android and iPad.
4. Complete the stacked PR review and merge sequence into the intended release branch.
5. Add durable shared API rate limiting and suitable authentication/abuse controls before public AI assessment.
6. Configure and live-test a replacement Gemini key only after privacy and security approvals.
7. Expand the curriculum with a versioned lesson schema and curated lesson content.
8. Improve camera geometry with perspective correction and robust paper tracking.
9. Complete accessibility, privacy, security, backup/restore, and production deployment reviews.
10. Consider Capacitor or native SwiftUI if App Store distribution becomes a requirement.

## License

No license has been added. Reuse and redistribution are not granted by default.
