# DrawMaster v2 — implementation status

## Implemented in this prototype

- Responsive PWA shell, web app manifest, and service-worker caching.
- Six starter lessons spanning five learning levels.
- Cartoon and realistic lesson tracks with step-by-step SVG references.
- Drawing canvas with finger, mouse, and stylus-compatible pointer events.
- Pen, eraser, undo, clear, and per-lesson local save/restore.
- Local lesson completion and progress tracking.
- Camera access with browser permission.
- Manual four-corner paper alignment (top-left, top-right, bottom-right, bottom-left).
- Tiled planar reference overlay mapped to the selected quadrilateral.
- Adjustable overlay opacity and scale, tracing styles, and practice-photo capture.
- Local drawing-activity and ink-coverage estimates with an explicit non-AI disclaimer.
- Local Teacher Mode assignments, summary, and JSON progress export.
- No remote image upload and no third-party font fetch required by the current app shell.

## Known limitations

- Four-corner selection is manual; automatic paper detection is not implemented.
- The overlay is a 2D planar approximation. It may distort under strong perspective or lens distortion.
- This is not persistent 6DoF AR tracking and does not use ARKit/ARCore. If the device or paper moves, the learner must realign.
- The evaluator reports drawing activity and canvas ink coverage. It does not understand semantic correctness (for example, whether a cat's ears are correctly placed) and must not be described as AI assessment.
- Browser camera access and service-worker caching require HTTPS or localhost.
- The PWA must be opened online once to cache its app shell.
- LocalStorage is browser/device-specific, can be cleared, and is not cloud backup.
- Teacher Mode is local-only: no accounts, remote classroom synchronization, or role-based access controls.
- The current lesson set is a six-lesson starter catalogue, not a complete 100+ lesson curriculum.
- Real-device QA, accessibility review, security review, and production deployment validation remain outstanding.

## Recommended production work

1. Expand the curriculum to 100+ curated lessons with a versioned content schema.
2. Add automatic paper quadrilateral detection (for example, OpenCV.js) with manual fallback.
3. Implement perspective homography, lens-distortion correction, and stable frame-to-frame paper tracking.
4. Define expected paths, tolerances, and a per-step drawing rubric.
5. Add semantic assessment using a validated on-device model or an explicitly consent-based backend vision service. Never expose private API keys in frontend code.
6. Add parent/teacher access controls, learner profile isolation, and data export/deletion.
7. Test camera, touch, stylus, accessibility, PWA installation, and offline reload on physical iOS/iPadOS and Android devices.
8. Complete security review, CSP, deployment, and backup strategy.

**Release classification:** Functional prototype / MVP. Not production-certified.
