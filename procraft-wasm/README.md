# DrawMaster · ProCraft WASM compatibility spike

This directory contains an isolated Rust-to-WebAssembly bridge around ProCraft's **platform-independent**
stroke builder. It is intentionally not loaded by DrawMaster's production/browser runtime yet.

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

The GitHub Actions workflow runs the same native smoke tests and WASM compile check.

## Integration status

- [x] Pin an exact ProCraft source revision.
- [x] Add a narrow wasm-bindgen adapter for mouse, finger, and stylus samples.
- [x] Add tests for stamp output and invalid sample rejection.
- [ ] Prove the crate compiles for `wasm32-unknown-unknown` in CI.
- [ ] Generate and serve the browser JS/WASM bundle.
- [ ] Add a feature-flagged renderer path with fallback to the existing canvas implementation.
- [ ] Validate pointer down/move/up and visible strokes on physical Android Chrome.

**Important:** WASM cannot repair a browser that never delivers pointer events. The browser input controller
must remain independently tested. Until the integration and physical-device gates pass, the existing
DrawMaster canvas implementation remains the runtime path.
