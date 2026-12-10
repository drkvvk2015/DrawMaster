# DrawMaster Studio — implementation and release status

**Current classification:** pre-release candidate / local-first MVP  
**Source revision:** `3a1b422b4298d8932d1435025e8229b16df07f8a` on `fix/studio-reference-hardening`  
**Production status:** not yet certified or promoted

This document distinguishes implemented application behavior from capabilities that still need validation or implementation. A green source-level test suite and a successful preview deployment do not establish physical-device compatibility, security certification, or production readiness.

## Implemented capabilities

### Learning and learner experience
- Responsive installable PWA shell with service-worker caching and offline fallback after the first successful online load.
- Twenty-four guided lessons across five learning levels, with cartoon and realistic tracks.
- Step names, written instructions, and SVG reference guides.
- Welcome and returning-learner flows with browser-local learner profiles.
- Lesson completion tracking and per-lesson local drawing persistence.
- Voice instructions using the browser Speech Synthesis API; voice availability and offline support depend on the device and installed voices.

### Drawing and Studio
- Guided lesson canvas with Pointer Events for touch, mouse, and compatible stylus input.
- Pen, eraser, undo, clear, PNG export, and local drawing save/restore.
- Pressure-derived line width when the browser/device reports usable stylus pressure; pressure, width, tilt and timing metadata are retained where available.
- Brush presets, smoothing and opacity controls.
- Layered document editing with layer visibility, opacity, rename, reorder, deletion, and bounded undo/redo history.
- Rectangle/lasso selection, move, rotate, scale and flip operations on sampled stroke data.
- Optional grid and symmetry guides rendered on a non-interactive overlay.
- Device-local reference image import for PNG, JPEG and WebP, with type, size, decode and dimension validation.
- Versioned editable project save/open, export/import, learner-scoped project storage, reference-image inclusion in project backups, and Academy-to-Studio drawing handoff.

### Camera and review
- Browser camera permission flow, live preview, and image capture.
- Four manually selected paper corners with a planar 2D homography overlay.
- Manual alignment is required; automatic paper detection, continuous tracking, camera pose estimation, and full 3D AR are not implemented.
- The capture action saves the camera frame; it does not currently composite the reference overlay into the captured PNG.
- The guided practice check detects drawing activity/strokes. It is not semantic drawing recognition or an accuracy score.
- Trial drawing and five-lesson checkpoint assessment use a transparent self/teacher rubric (five criteria, each rated 0–4). It is not validated psychometric assessment or AI grading.
- Optional AI sketch feedback is a separate, explicit-consent flow using a server-side Vercel function and server-side `GEMINI_API_KEY`. The selected image is sent off-device only after the user consents and submits. The feedback is general critique, not a validated score or diagnostic result.

### Local data and teacher tools
- Learner profiles, lesson drawings, progress, assignments, ratings, gallery items, projects and reference images are stored in browser-local storage/IndexedDB.
- Teacher Mode supports local assignments, class ratings, progress summaries, CSV export and JSON backup/restore.
- Profiles are local labels, not authenticated accounts. There are no password-protected roles, shared classroom accounts, remote learner sync, or server-side tenant isolation.
- Browser-local data is not encrypted and can be cleared by browser/device storage actions. Exported backup files may contain learner information and must be handled securely.

## Latest engineering correction

The Android guided-lesson canvas was being composited by the Studio layer manager. The compositor cleared the drawing canvas but did not paint its white paper background when a layer already existed. With the canvas transparent over the dark Studio panel, dark ink was difficult to see. The compositor now paints a white background unless a reference image is intentionally visible; reference visibility now triggers a compositor refresh.

The offline app-shell cache is version `drawmaster-studio-v25` so clients can receive the corrected runtime.

## Automated verification evidence

- GitHub Actions workflow: **DrawMaster validation**.
- Source revision: `3a1b422b4298d8932d1435025e8229b16df07f8a`.
- Result: **PASS** (GitHub Actions run `48527657662`).
- Test command: `node --test tests/*.test.js`.
- JavaScript syntax and source/module wiring checks are included in the suite.
- Vercel preview deployment for the same revision: **READY**.

This is automated source-level validation. It does not test finger drawing in a physical Android browser, Apple Pencil behaviour, camera hardware, offline cold start on actual devices, accessibility with assistive technology, storage quota exhaustion, or a real external AI-provider request.

## Remaining production gates

1. **Physical device QA:** verify the guided lesson canvas on Android (finger and compatible stylus), iOS/iPadOS/Safari, and desktop; test continuous strokes, single taps, eraser, undo, clear, save/restore, PNG export and profile switching.
2. **Offline/PWA QA:** install and test cold start, app-shell refresh, cache upgrades, offline navigation and recovery on supported browsers.
3. **Security and privacy review:** define intended users and deployment scope; review local learner data, consent, child-image handling, data retention/deletion, backup handling, API origin controls, rate limiting, and provider terms before enabling external AI feedback.
4. **Access-control decision:** add authenticated roles and server-side isolation if shared devices, classrooms, or remote multi-user storage are required. Local browser profiles are not authentication.
5. **Accessibility review:** test keyboard navigation, screen readers, contrast, focus order, touch targets and reduced-motion behaviour.
6. **Operational readiness:** establish production environment variables, domain, monitoring, deployment rollback, incident ownership, backup/restore procedure and a release version/tag.
7. **Product-scope review:** the current 24-lesson catalogue is a starter curriculum, not a 100+ curated curriculum; no automated paper-edge detection, stable tracking, semantic drawing grading, or composited camera export is claimed.

## Release decision

**Do not label this revision production-certified or promote it solely because CI and the Vercel preview are green.** The Android canvas rendering correction is implemented and automated checks pass, but the physical Android retest and the broader applicable production gates above remain unverified. Production promotion should follow successful target-device QA and an explicit security/privacy review appropriate to the intended deployment.
