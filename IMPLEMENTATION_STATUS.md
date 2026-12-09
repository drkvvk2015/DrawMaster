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
