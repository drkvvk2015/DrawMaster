# DrawMaster Studio — Architecture

**Status:** proposed target architecture for the complete, offline-first product  
**Baseline:** Studio prototype on `feat/drawmaster-studio-upgrade`  
**Decision:** local-first core; network services are optional adapters, never runtime prerequisites for drawing or learning.

## 1. Product boundary

DrawMaster Studio combines two primary experiences in one application:

1. **Learn:** structured lessons, guided demonstrations, practice prompts, local progress and self-review.
2. **Create:** a free-form illustration workspace with non-destructive editing, reusable tools, project files and export.

Reference/camera tools support both experiences. Animation and advanced media workflows are later modules, not reasons to destabilise the current canvas.

### Non-goals for the offline core

- No mandatory sign-in, cloud account or network API.
- No claim that browser-local data is encrypted or protected from other users of the same browser profile.
- No dependence on Gemini or another hosted model for lesson feedback, drawing, saving or export.
- No claim of native Procreate-level latency, full 3D AR, automatic camera tracking or universal Apple Pencil palm rejection.

## 2. Logical architecture

```text
App Shell / PWA
  ├── Welcome & Local Learner Selector
  ├── Academy
  │    ├── Curriculum Catalog
  │    ├── Lesson Player / Demonstrations
  │    ├── Practice Session
  │    └── Progress & Self-review
  ├── Creative Studio
  │    ├── Document / Canvas Controller
  │    ├── Input Adapter (Pointer Events)
  │    ├── Brush Engine
  │    ├── Layer Compositor
  │    ├── Selection / Transform
  │    └── History (undo / redo)
  ├── Reference Studio
  │    ├── Image Import & Crop
  │    ├── Grid / Opacity / Guides
  │    └── Camera + planar perspective overlay
  ├── Local Data Services
  │    ├── IndexedDB Repository
  │    ├── Project / Asset Store
  │    ├── Lesson Progress Store
  │    └── Backup / Restore
  ├── Export Adapters (PNG first; additional formats later)
  └── Optional Integrations
       ├── Speech Synthesis Adapter
       ├── AI Feedback Adapter (explicit consent)
       └── Future Sync Adapter (disabled by default)
```

This is a target module boundary, not a claim that all modules already exist. Current files such as `app.js`, `features.js`, `experience.js` and `homography.js` remain the compatibility baseline while extraction proceeds incrementally.

## 3. Module responsibilities and contracts

| Module | Owns | Must not own |
|---|---|---|
| App shell | Navigation, view lifecycle, PWA install/update state | Drawing document internals |
| Academy | Lesson metadata, instructions, practice state, progress | Canvas persistence implementation |
| Document model | Canvas dimensions, layers, metadata, version | DOM controls or network calls |
| Input adapter | Pointer/touch/stylus normalization, pressure capability detection | Tool UI or storage |
| Brush engine | Stroke sampling, smoothing, brush parameters and raster/vector strategy | Learner identity |
| Renderer/compositor | Deterministic layer rendering and previews | User navigation |
| History | Undo/redo transactions and checkpoints | Direct IndexedDB writes |
| Local repository | Versioned project persistence, assets and migrations | UI rendering |
| Reference Studio | Reference assets, grids, crop and camera alignment | Project authentication |
| Integration adapters | Optional speech/AI/sync boundaries | Required core workflows |

Use explicit interfaces between modules. Avoid adding new feature logic to the existing monolithic entry point. Keep existing globals and DOM integration stable until the replacement module has parity tests and a migration path.

## 4. Project and persistence model

Use IndexedDB as the canonical local project store. Keep small preferences in localStorage only where appropriate. All persisted records carry a schema version.

Suggested entities:

- **LearnerProfile:** local profile ID, display label, created/updated timestamps and preferences. This is a device-local profile, not authentication.
- **LessonProgress:** learner ID, lesson ID, status, attempt count, completion timestamp and rubric/self-review responses.
- **Project:** project ID, title, dimensions, color-space declaration, document schema version, active layer ID and timestamps.
- **Layer:** layer ID, project ID, order, visibility, opacity, blend mode and content reference.
- **Asset:** asset ID, project ID, MIME type, byte length, dimensions, checksum and binary payload.
- **HistoryCheckpoint:** project ID, revision, operation batch and checkpoint reference.

### Data integrity rules

1. Save a consistent document snapshot; never serialize a mutable live canvas while asynchronous encoding is in progress.
2. Commit project metadata and referenced assets atomically where the IndexedDB transaction model permits.
3. Validate imported JSON, dimensions, asset MIME types, byte limits and schema versions before mutation.
4. Restore through a staging/validation step; retain the previous project until the new project is fully committed.
5. Make migrations explicit, idempotent and covered by fixtures from prior schema versions.
6. Treat quota errors and transaction aborts as user-visible save failures; never display success optimistically.
7. Offer user-controlled export/backup. Explain that backups may contain artwork and learner data.

## 5. Drawing document and rendering strategy

### Document model

A project is a resolution-aware document, not merely a screenshot. Store document dimensions and ordered layers. Keep layer metadata separate from pixel payloads so visibility, opacity and ordering do not require rewriting every asset.

### Incremental engine evolution

- Preserve the current canvas path as the fallback while the new engine is introduced behind a feature boundary.
- First add a stable document model and single-layer renderer.
- Add multiple layers and deterministic compositing next.
- Add transactional undo/redo using operation batches and periodic checkpoints.
- Add selection/transform only after transform math and hit-testing have isolated tests.
- Add blend modes and brush dynamics in small, independently testable increments.

Use OffscreenCanvas/Worker acceleration only as a progressive enhancement after profiling and compatibility testing. The main-thread path must remain functional in Safari and other supported browsers.

### Input capability model

Normalize Pointer Events into an internal sample containing position, timestamp, pointer type, pressure and optional tilt. Detect actual browser/device support at runtime. Do not assume pressure, tilt, coalesced events, hover or palm rejection. Apple Pencil 1st generation has no physical eraser tip or double-tap/squeeze shortcut; provide an accessible on-screen eraser.

## 6. Offline-first runtime

- The application shell and versioned static assets are precached by the service worker.
- The first successful online load establishes the offline cache; explain this requirement in onboarding.
- Local lessons, drawing, project save/open, progress, gallery and PNG export must work without a network.
- External AI feedback, optional cloud sync and remote content are adapters with clear offline/unavailable states.
- Never block opening or saving a local project while checking network status.
- Version caches deliberately; activate a new cache only after required assets are available, then remove obsolete app-shell caches.
- Provide an update notice when a new worker is waiting. Do not silently discard an in-progress drawing during an update.
- Test offline reload, cache upgrade, interrupted first load, storage quota and browser eviction scenarios.

Speech synthesis is browser-provided and may not be available offline on every device. Lessons must remain readable and usable without speech.

## 7. Privacy and optional network integrations

Default data path is on-device. AI image analysis is an explicit opt-in operation and must identify what leaves the device, why, and which provider receives it. No image upload occurs merely by opening a lesson or project.

Future sync is a separately approved feature requiring identity, authorization, conflict resolution, encryption in transit and at rest, retention/deletion controls, backup policy and a threat model. Do not add cloud sync as an implicit fallback.

## 8. Accessibility and device support

- Touch-first controls with keyboard support where relevant.
- Visible focus, adequate target sizes, accessible labels and reduced-motion support.
- Portrait and landscape layouts; avoid forcing a fixed toolbar layout.
- Separate navigation gestures from canvas gestures.
- On-screen undo, redo, eraser and tool selection; do not require stylus hardware shortcuts.
- Handle orientation/viewport changes without silently changing document coordinates.
- Test iPad Safari and Apple Pencil on actual hardware; automated tests cannot establish palm rejection or perceived latency.

## 9. Quality attributes

| Attribute | Acceptance principle |
|---|---|
| Offline resilience | Core lesson and create flows operate after the app shell is cached |
| Data durability | Save/restore is validated, versioned and failure-aware |
| Compatibility | Existing lesson/gallery/profile workflows remain available during migration |
| Performance | Rendering remains responsive on target tablets; profile before optimizing |
| Privacy | No silent upload; local-first defaults and explicit consent |
| Maintainability | Feature modules have narrow contracts and isolated tests |
| Accessibility | Keyboard/focus/reduced-motion and touch usability are tested |
| Recoverability | Backup export, validated restore and documented rollback |

## 10. Migration and release strategy

1. Establish regression fixtures and baseline tests for current lesson, profile, gallery, camera and backup flows.
2. Add architecture documentation and a module-boundary map without changing runtime behaviour.
3. Introduce the document model behind the current canvas; retain the existing renderer as fallback.
4. Add layer support and project persistence with migration tests.
5. Add history, selection/transform and export enhancements incrementally.
6. Add academy-to-studio handoff so a lesson can open as a practice document without duplicating drawing code.
7. Run automated tests, browser smoke tests, offline tests and physical iPad/Android QA.
8. Merge in dependency order only after all required checks pass; deploy production separately after explicit approval.

## 11. Definition of done

A feature is not complete merely because its UI exists. It must include:

- documented behaviour and unsupported-device fallback;
- automated unit/integration tests for core logic;
- regression coverage for existing flows it touches;
- save/restore and offline behaviour where applicable;
- accessibility review for new controls;
- verified preview build and CI result;
- physical-device test notes for camera/stylus-dependent behaviour.
