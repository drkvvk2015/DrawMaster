# DrawMaster · ProCraft WASM compatibility spike

This directory contains an isolated Rust-to-WebAssembly bridge around ProCraft's **platform-independent**
stroke builder. It is loaded by the guided practice canvas when the generated browser bundle is available. If the bundle is missing or cannot initialise, DrawMaster falls back to its existing JavaScript stroke renderer.

## Why this boundary

DrawMaster is a static browser application. ProCraft's full application UI and GPU renderer are native
Android/desktop components, not a drop-in HTML canvas. The engine crate has no GPU/platform dependency
at its public boundary and accepts finger, stylus, and mouse samples, so it is the smallest sensible
candidate for a browser adapter.

The bridge exposes one ProCraft round-pen stroke at a time. JavaScript supplies canvas-backing-store
coordinates, pressure, tilt/azimuth/roll in radians, and monotonic timestamps. It receives flattened
stamp geometry (seven floats per stamp) and paints it with the existing browser canvas renderer.

## Build locally

Install Rust 1.95 or newer and the WASM target:

```sh
rustup target add wasm32-unknown-unknown
cargo test --manifest-path procraft-wasm/Cargo.toml
cargo check --release --manifest-path procraft-wasm/Cargo.toml --target wasm32-unknown-unknown
```

The repository's build script uses Rust 1.95, the wasm32 target and wasm-pack 0.13.1. It is used by Vercel's preview build and by the GitHub Actions browser tests.

## Integration status

- [x] Pin an exact ProCraft source revision.
- [x] Add a narrow wasm-bindgen adapter for mouse, finger, and stylus samples.
- [x] Add tests for stamp output and invalid sample rejection.
- [x] Prove the crate compiles for `wasm32-unknown-unknown` in CI.
- [x] Generate the browser JS/WASM bundle in the build pipeline.
- [x] Connect ProCraft stamps to the guided canvas and editable project model, with the JavaScript renderer as fallback.
- [x] Add Chromium mouse and mobile touch regression tests for the ProCraft stroke path.
- [ ] Validate pointer down/move/up, visible strokes, undo, save/reopen and export on a physical Android device.

**Important:** WASM cannot repair a browser that never delivers pointer events. The browser input controller
must remain independently tested. Until the integration and physical-device gates pass, the existing
DrawMaster canvas implementation remains the runtime path.
