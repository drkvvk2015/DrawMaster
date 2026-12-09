# DrawMaster Studio — Implementation Roadmap

**Product direction:** complete learning + professional illustration workspace  
**Deployment priority:** offline-first  
**Planning baseline:** current Studio prototype and its open dependency PR chain  
**Rule:** preserve working functionality; no direct-to-main feature development; no merge or production release without verified checks and explicit approval.

## Delivery sequence

### Phase 0 — Stabilise and establish a baseline

**Purpose:** make the existing application safe to extend.

- [ ] Resolve the open PR dependency chain in order after reviewing every diff: #1 Pages workflow, #2 learning/gallery, #3 voice/camera experience, #4 optional AI assessment, #5 data-integrity/security remediation, #6 onboarding, #7 Studio foundation.
- [ ] Do not merge stacked PRs blindly. Rebase/retarget only after confirming each parent branch and checking that no commits are lost or duplicated.
- [ ] Run the current Node test suite and syntax checks.
- [ ] Add regression tests for onboarding, lesson start/exit, learner switching, gallery save/restore/delete, backup/restore, CSV export, voice controls and service-worker cache.
- [ ] Record current browser behaviour and known limitations before changing the drawing engine.

**Exit gate:** CI green; no unresolved high-severity review finding; existing flows have regression coverage.

### Phase 1 — Professional drawing foundation

**Purpose:** evolve the practice canvas into a reliable illustration workspace without replacing it in one risky change.

1. Document model and project lifecycle.
2. Layer panel: create, rename, reorder, hide/show, opacity and delete with safe confirmation.
3. Brush presets: pencil, ink, marker, soft brush and eraser; configurable size, opacity and smoothing.
4. Color system: foreground/background color, palette, recent colors and eyedropper only if reliably supported.
5. History: undo/redo transactions, bounded memory and checkpoints.
6. Selection and transform: select, move, scale, rotate and flip with non-destructive preview.
7. Export: PNG first, then layered project backup; preserve dimensions and transparency.
8. Symmetry guides and grid as optional overlays.

**Acceptance:** multiple-layer project survives save/reload/export; undo/redo remains deterministic; old single-canvas artwork still opens; no data loss on quota/transaction failure.

### Phase 2 — Academy and Studio integration

**Purpose:** connect structured learning with free creation.

- [ ] Versioned curriculum metadata and lesson asset manifest.
- [ ] Lesson player with readable steps, optional voice narration and animated demonstrations.
- [ ] "Practice this lesson" opens a new project or safe copy with reference assets.
- [ ] Local progress records attempts/completion and transparent self-review responses.
- [ ] Skill feedback uses explicit, explainable criteria; do not label unvalidated heuristics as AI accuracy scores.
- [ ] Free-practice mode remains available without lesson selection.

**Acceptance:** lesson can launch practice, save artwork, return to the lesson and retain progress entirely offline.

### Phase 3 — Reference Studio

**Purpose:** make reference-assisted drawing useful on tablets.

- [ ] Import local image with type/size validation.
- [ ] Crop, rotate, scale, opacity and lock reference.
- [ ] Grid, centerline and proportion guides.
- [ ] Preserve existing four-corner planar homography and add visual calibration guidance.
- [ ] Test camera coordinate mapping, orientation and resize behaviour on physical iPad/Android devices.
- [ ] Consider paper-edge detection only after a separately evaluated on-device approach exists.

**Acceptance:** local image/reference workflows work offline; camera permission is optional; failure to access camera does not block drawing.

### Phase 4 — Animation and time-lapse

- [ ] Frame/timeline model and frame thumbnails.
- [ ] Onion-skin display as a non-destructive view.
- [ ] Frame duplication, reorder and playback.
- [ ] Local time-lapse recording with storage limits and explicit controls.
- [ ] Export an animation format only after performance and compatibility testing.

**Acceptance:** animation document can save/reopen offline without corrupting still-image projects.

### Phase 5 — Advanced illustration

- [ ] Brush engine profiling and sampling/smoothing improvements.
- [ ] Blend modes with visual reference tests.
- [ ] Tilt-aware brush dynamics only where the device reports valid tilt.
- [ ] Vector paths and shape tools.
- [ ] Text tool and typography handling.
- [ ] Optional worker/offscreen rendering after a tested main-thread fallback is established.

**Acceptance:** supported feature matrix documented; no unsupported hardware behaviour is implied.

### Phase 6 — Optional connected ecosystem (not part of offline MVP)

- [ ] Evaluate encrypted backup/sync and conflict resolution.
- [ ] Define identity, roles, classroom access, consent, retention and deletion before implementation.
- [ ] Keep AI feedback opt-in, explain provider data handling and provide a local self-review alternative.
- [ ] Add durable shared rate limiting and access controls before any public AI endpoint.
- [ ] Keep cloud sync disabled by default and never required to open/save local projects.

**Acceptance:** security/privacy review and explicit product approval before enabling any service.

## Proposed technical work packages

| ID | Work package | Dependencies | Primary tests |
|---|---|---|---|
| DM-01 | Baseline regression suite | Phase 0 | Existing user journeys |
| DM-02 | Versioned document model | DM-01 | Serialization, validation, migration |
| DM-03 | IndexedDB project repository | DM-02 | Transaction, quota, restore rollback |
| DM-04 | Layer model and compositor | DM-02 | Ordering, opacity, visibility, blend fixtures |
| DM-05 | History manager | DM-02 | Undo/redo, checkpoint, memory bounds |
| DM-06 | Brush preset engine | DM-02 | Deterministic stroke sampling |
| DM-07 | Selection/transform | DM-04 | Geometry, bounds, transform round-trip |
| DM-08 | Academy handoff | DM-02 | Lesson → practice → return |
| DM-09 | Reference Studio enhancements | Existing homography | Image validation, camera/device QA |
| DM-10 | Animation model | DM-02, DM-03 | Frame persistence and playback |
| DM-11 | Accessibility/performance | Each feature | Keyboard, touch, reduced motion, profiling |

## Regression and release gates

Run on every feature PR:

```bash
node --test tests/*.test.js
node --check app.js
node --check homography.js
node --check features.js
node --check experience.js
node --check vision-assessment.js
```

Add checks as modules are extracted. CI must fail on test failure; do not weaken assertions simply to make a branch green.

Before merge:
- [ ] Review full diff and PR base/head relationship.
- [ ] CI checks pass on the exact proposed head SHA.
- [ ] Existing lesson/profile/gallery/backup flows pass.
- [ ] Offline reload and cache upgrade pass.
- [ ] No secrets or learner images are committed.
- [ ] Accessibility and privacy notes are updated.
- [ ] Physical-device QA is recorded for camera/stylus changes.
- [ ] Rollback path is documented.

Before production:
- [ ] Explicit release approval.
- [ ] Preview smoke test on target devices.
- [ ] Backup/restore verified.
- [ ] Monitoring and rollback procedure ready.
- [ ] Optional external integrations reviewed and configured separately.

## Delivery priority for the first implementation cycle

1. Stabilise the open PR chain and verify regression coverage.
2. Add the versioned document model.
3. Add IndexedDB project repository and safe migrations.
4. Add layers and deterministic compositing.
5. Add brush presets and undo/redo.
6. Integrate lesson practice with the same project engine.

This order reduces the risk of building advanced tools on top of a canvas that cannot yet represent and persist a complete editable project.
