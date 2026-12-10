# DrawMaster — implementation status

## Implemented in this repository

- Responsive static PWA interface, web app manifest, service worker, and offline fallback.
- Twenty-four guided lessons spanning the five-level learning path.
- Cartoon and realistic tracks.
- SVG step references and step-by-step instructions.
- Canvas input through pointer events (finger, mouse, stylus-compatible).
- Pen, eraser, undo, clear, and per-lesson browser-local drawing persistence.
- Local lesson completion and progress display.\n- Tracing overlay with adjustable opacity.\n- Saved drawing gallery with thumbnail, restore and PNG export.\n- Practice activity metrics and teacher rubric ratings (not AI scoring).\n- Class CSV export and full JSON backup/restore with basic validation.
- Camera permission flow and live video preview.
- Manual four-point selection; current overlay placement uses a bounding rectangle derived from the selected points.
- Adjustable reference opacity.
- Local Teacher Mode assignments, summary, and JSON export.
- Browser-local storage; no remote image upload or account system.

## Not implemented / limitations

- The current lesson set is 24 examples, not a 100+ curriculum.
- Foundations is a learning-path category but does not yet have its own dedicated lesson.
- Paper corner selection is manual. There is no automatic paper detection.
- The camera overlay is a simple 2D bounding-box approximation. It is not perspective-corrected and does not use homography, stable tracking, ARKit, or ARCore.
- The current practice check detects whether drawing strokes exist. It does not measure semantic correctness, ink coverage, or AI-based drawing quality.
- Photo capture saves the camera frame; it does not currently composite the overlay into the saved image.
- Teacher Mode is local-only. There are no accounts, remote classroom sync, or role-based access controls.
- LocalStorage is browser/device-specific, may be cleared, and is not cloud backup.
- Camera and service-worker APIs require HTTPS or localhost. The app shell must be loaded online once for service-worker caching.
- No physical-device QA, accessibility audit, security review, or production deployment validation has been completed.

## Remaining production priorities

1. Continue expanding the 24-lesson curriculum toward 100+ curated lessons and add a versioned lesson schema.
2. Add automatic paper quadrilateral detection with manual fallback.
3. Implement perspective homography, lens correction, and stable frame-to-frame paper tracking.
4. Define expected paths, tolerances, and per-step drawing rubrics.
5. Add semantic assessment using a validated on-device model or an explicitly consent-based backend vision service. Never expose private API keys in frontend code.
6. Add learner profiles, parent/teacher access controls, and data export/deletion.
7. Test touch, stylus, camera, offline behavior, and installation on physical iOS/iPadOS and Android devices.
8. Complete accessibility, security, CSP, deployment, and backup reviews.

**Release classification:** Starter prototype / MVP. Not production-certified.


## Maintenance fixes applied (December 2026)

- Camera photo export now creates a genuine PNG Blob rather than saving a text data URL with a `.png` extension.
- Camera streams are stopped when leaving Camera Studio and on page hide/unload.
- Local progress and drawing writes handle storage quota/security errors without crashing the app.
- iOS Home Screen metadata and mobile viewport accessibility improvements are included.
- Service worker cache is versioned; navigation is network-first with an offline fallback, and only same-origin GET requests are cached.
- Keyboard focus indicators and reduced-motion preferences are supported.

These changes still require hands-on iPad Safari testing. GitHub-hosted runner allocation is controlled by GitHub and cannot be repaired solely by changing repository source.


## P3 — optional AI sketch feedback integration

- Added a consent-gated frontend action; no image is sent until the user checks the permission box and explicitly submits.
- Added a Vercel serverless endpoint using a server-side `GEMINI_API_KEY`; no provider secret is present in client code.
- Added input validation (JPEG/PNG/WebP, 5 MB limit), structured JSON response handling, and safe text-only DOM rendering.
- Kept offline checklist feedback available as a fallback.
- The endpoint is not executable on GitHub Pages. AI assessment requires a Vercel (or equivalent serverless) deployment and environment-variable configuration.
- Provider data handling depends on the account tier and current terms. The Gemini API free tier may use content to improve Google products; do not use it for identifiable learner/child images. Obtain appropriate permission and use an approved data-protected configuration.
- This first AI pass gives general visual critique only. It does not compare with the lesson reference, draw annotations on the uploaded image, or provide a validated score.
- No live provider call or physical iPad test has been performed in this repository session. Deployment configuration and end-to-end verification remain pending.

\n## P4 — learner profile, trial draw and skill examinations (December 2026)
\n- Added a learner dashboard to each existing device-local profile, showing current skill tier, rank, best rubric score, assessment history and five-lesson checkpoint progress.
- Added a baseline trial drawing canvas and a drawing examination unlocked after five newly completed lessons. Repeating a previously completed lesson does not advance the exam counter.
- Assessment rubric: shape/proportion, line control, observation, detail/finish, and effort/completion. Each criterion is rated 0–4 and normalized to 0–100.
- Skill tiers: Beginner (0–44), Emerging Artist (45–64), Developing Artist (65–79), Advanced Artist (80–89), Master Artist (90–100). Ranks: Starter, Bronze, Silver, Gold, Diamond.
- Exam scores are transparent guided self-assessments; teacher review is encouraged. They are not objective AI grading or validated psychometric measures. No image is uploaded; profile, rubric scores and drawing activity remain browser-local.
- Exam checkpoint resets after submission. A learner may take the trial draw at any time.
- Automated CI and physical iPad/Safari/Apple Pencil QA remain to be verified for this branch.

\n## P5 — project portability and Academy-to-Studio handoff (December 2026)
\n- Added versioned `drawmaster-project-export` JSON downloads for a selected editable project, preserving all normalized document layers, visibility, opacity, blend modes, brush metadata and strokes.
- Added project import with a 10 MB file-size ceiling, JSON/format-version checks, document-model validation, fresh local project identity and reassignment to the active local learner. Invalid files do not alter existing projects.
- Added Academy-to-Studio transfer from trial/exam canvas: converts the drawn stroke paths to a normalized editable Studio layer, saves a new local project, then opens it in the lesson Studio.
- Added a layer-manager document loading API so imported and transferred projects restore the full layer stack instead of flattening it.
- Bumped offline service-worker cache to v22 and added regression coverage for script wiring, import validation, full-layer restoration and Academy handoff.
- Project files remain on-device; export creates a user-controlled backup file. No cloud upload or external image processing is involved.
- Automated CI and physical iPad/Safari/Apple Pencil testing are pending on this branch.


## P6 — local reference images (December 2026)

- Added per-project reference-image import for PNG, JPEG and WebP, with decoded-image validation, 5 MB file-size ceiling and 12,000 × 12,000 pixel dimension ceiling.
- Reference images are stored as Blob records in a separate browser-local IndexedDB database; no image is uploaded or sent to an external service.
- Added fit-to-canvas display, opacity control, visibility toggle and removal.
- Project JSON export embeds the selected project's reference image; import restores it into local reference storage.
- Updated the offline app-shell cache to v23 and added regression checks for module wiring, local persistence and input limits.
- Browser automation/visual rendering checks and physical iPad Safari/Apple Pencil QA remain required. Reference image display currently uses a non-interactive visual overlay; it is not yet a transformable/perspective-warped layer.


## P7 — reference-image and backup hardening (December 2026)

- IndexedDB reference-image operations now report success only after the transaction completes; aborted transactions surface an error instead of being mistaken for successful writes.
- Added explicit media-type and encoded-size validation for embedded reference images and made visibility state independent of the browser's resolved empty-image URL.
- Project import accepts up to 20 MB so a valid project export can include a reference image near the 5 MB source-image ceiling plus document JSON overhead.
- Import writes the reference blob before creating the project record and removes the temporary blob if project creation fails, avoiding orphaned reference-image records.
- Added regression checks for transaction completion/abort handling, import rollback wiring and JavaScript syntax validation; bumped the offline cache to v24.
- This remains automated/source-level hardening. Browser integration tests, storage-quota simulation, visual overlay verification, and physical iPad Safari/Apple Pencil QA remain outstanding.
