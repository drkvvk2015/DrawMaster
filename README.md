# DrawMaster 🎨

**An offline-first drawing academy for learners of all ages.** DrawMaster helps beginners and developing artists learn drawing through guided lessons, hands-on practice, camera-assisted paper tracing, and locally stored progress.

> **Project status:** Functional prototype / MVP (v2). This repository is not yet a production release. The camera overlay and practice evaluator have the limitations documented below.

## Highlights

- **Five learning levels:** Foundations, Simple Objects, Animals & Cartoons, Human Drawing, and Advanced Art.
- **Two learning tracks:** Cartoon & Character and Realistic Drawing.
- **Guided lessons:** Step-by-step instructions with visual SVG references.
- **Multi-input drawing canvas:** Finger, mouse, and stylus input through browser pointer events.
- **Practice tools:** Pen, eraser, undo, clear, and per-lesson local save/restore.
- **Camera Studio:** Live camera preview, adjustable reference opacity and scale, tracing styles, and practice-photo capture.
- **Paper alignment:** Manually select the four paper corners to map the reference overlay onto the paper as a 2D planar approximation.
- **Local progress:** Lesson completion and practice progress are stored in the browser.
- **Teacher Mode:** Create local assignments, review a device-local summary, and export progress as JSON.
- **Installable PWA:** Responsive layout, web app manifest, and service-worker app-shell caching.
- **Privacy-first prototype:** No account required, no remote image upload, and no third-party font fetch in the current app shell.

## Supported platforms

- iPhone and iPad (Safari / Add to Home Screen)
- Android phones and tablets (modern browsers)
- Desktop browsers

The interface is responsive. Browser camera access and service workers require a secure context: HTTPS or localhost.

## Quick start

No build step or package installation is required for the current static prototype.

### Python

```bash
cd DrawMaster
python -m http.server 8080
```

Open [http://localhost:8080](http://localhost:8080).

### Node.js

```bash
npx serve .
```

Open the local URL printed by the server.

## Install as an app

1. Host the project on an HTTPS origin.
2. Open the site in Safari on iPhone/iPad or a supported browser on Android/desktop.
3. On iPhone/iPad, choose **Share → Add to Home Screen**.
4. Launch the installed app once while online so the service worker can cache the application shell.
5. Reopen the app; the cached shell and locally stored progress are available offline.

## Project structure

```text
DrawMaster/
├── assets/
│   └── icon.svg
├── index.html                 # Main application interface
├── styles.css                 # Responsive UI and drawing studio styles
├── app.js                     # Lessons, canvas, camera, local progress, teacher mode
├── sw.js                      # Service-worker cache
├── manifest.webmanifest       # PWA metadata
├── offline.html                # Offline fallback page
├── README.md
└── IMPLEMENTATION_STATUS.md   # Implemented scope and known limitations
```

## Current lesson catalogue

The prototype includes six starter lessons covering the five-level learning path:

| Level | Focus | Starter lessons |
|---|---|---|
| 1 | Foundations | Core drawing foundations |
| 2 | Simple Objects | House, flower |
| 3 | Animals & Cartoons | Cat, bird |
| 4 | Human Drawing | Human eye |
| 5 | Advanced Art | Sphere shading |

The curriculum is intentionally a starter set, not yet a complete 100+ lesson library.

## Camera Studio: how alignment works

1. Open a lesson and enter Camera Studio.
2. Allow camera access.
3. Position the device above a flat, well-lit sheet of paper.
4. Select **Scan paper corners**.
5. Tap the paper corners in this order: top-left, top-right, bottom-right, bottom-left.
6. Adjust reference opacity and size, then trace.
7. Capture a practice photo if required.

The current implementation uses a tiled 2D planar approximation. It is **not** persistent 6DoF tracking and does not use ARKit or ARCore. If the device or paper moves, realign the four corners.

## Privacy and data handling

- No sign-in or cloud account is required.
- Lesson progress, saved drawings, and teacher assignments are stored locally in browser storage.
- Camera access is requested by the browser and processed in the local page.
- The current prototype does not upload practice images to a server.
- Browser storage is device- and browser-specific and may be cleared by the user.
- Do not use real children's personal information in this prototype.
- Before production, add clear consent flows, profile isolation, parent/teacher access controls, data export/deletion, and a documented retention policy.

## Known limitations — read before deployment

- Paper corners are selected manually; automatic paper detection is not implemented.
- Overlay alignment is a 2D planar approximation, not full ARKit/ARCore world tracking or stable 6DoF tracking.
- The practice evaluator measures drawing activity / ink coverage. It does not determine whether the subject is correctly drawn and is **not AI assessment**.
- Semantic drawing assessment requires a validated on-device model or an explicitly consent-based backend vision service. Never place private API keys in browser JavaScript.
- Teacher Mode is local to one device; there are no user accounts, remote classroom sync, or role-based access controls.
- Offline availability begins after the app shell has been loaded online once.
- Local browser storage can be cleared and is not a backup system.
- Real-device testing on iOS/iPadOS, Android, camera hardware, stylus input, and offline reload is still required.

## Roadmap

### Next engineering priorities

1. Expand the curated curriculum to 100+ lessons using a versioned lesson schema.
2. Add automatic paper-edge detection with manual-corner fallback.
3. Implement perspective homography, lens correction, and stable frame-to-frame paper tracking.
4. Define per-step drawing rubrics, expected paths, and geometric tolerances.
5. Evaluate on-device semantic drawing assessment; provide opt-in consent for any remote processing.
6. Add learner profiles, parent/teacher permissions, export/delete controls, and safer child-oriented defaults.
7. Add accessibility improvements and test touch, stylus, keyboard, camera, and offline behavior on physical devices.
8. Complete security review, CSP, dependency policy, deployment configuration, and backup strategy.
9. Consider Capacitor or a native SwiftUI/ARKit client if App Store distribution and persistent AR tracking become requirements.

## Development and contribution

The current project is a small static PWA and can be modified with any editor. Keep the offline-first and privacy-first design goals intact. Update `IMPLEMENTATION_STATUS.md` whenever implementation scope or limitations change.

Before proposing a production release, verify:
- HTTPS deployment and service-worker behavior
- iOS/iPadOS and Android installation
- Camera permission and camera shutdown behavior
- Canvas touch / stylus / mouse behavior
- Offline first-load and subsequent offline reload
- Local progress persistence, export, and deletion
- Child privacy, consent, and security requirements

## License

No license has been added yet. Unless a license is added to this repository, reuse and redistribution are not granted by default.
