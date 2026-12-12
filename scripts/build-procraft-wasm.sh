#!/usr/bin/env bash
set -euo pipefail

# Vercel's static output remains the repository root. This script only generates the
# browser-facing JS/WASM package consumed by procraft-engine.js.
if ! command -v curl >/dev/null 2>&1 || ! command -v tar >/dev/null 2>&1; then
  echo "curl and tar are required to build the ProCraft WebAssembly package." >&2
  exit 1
fi

export CARGO_HOME="${CARGO_HOME:-$HOME/.cargo}"
export RUSTUP_HOME="${RUSTUP_HOME:-$HOME/.rustup}"
mkdir -p "$CARGO_HOME/bin"

if [[ ! -x "$CARGO_HOME/bin/rustup" ]]; then
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs \
    | sh -s -- -y --profile minimal --default-toolchain 1.95.0
fi

# Vercel images can provide rustup without the shell initialisation file.
if [[ -f "$CARGO_HOME/env" ]]; then
  # shellcheck disable=SC1091
  source "$CARGO_HOME/env"
else
  export PATH="$CARGO_HOME/bin:$PATH"
fi
rustup toolchain install 1.95.0 --profile minimal --no-self-update
rustup default 1.95.0
rustup target add wasm32-unknown-unknown

if [[ ! -x "$CARGO_HOME/bin/wasm-pack" ]]; then
  tmp_dir="$(mktemp -d)"
  trap 'rm -rf "$tmp_dir"' EXIT
  wasm_pack_version="0.13.1"
  archive="wasm-pack-v${wasm_pack_version}-x86_64-unknown-linux-musl.tar.gz"
  curl -fsSL "https://github.com/rustwasm/wasm-pack/releases/download/v${wasm_pack_version}/${archive}" -o "$tmp_dir/wasm-pack.tar.gz"
  tar -xzf "$tmp_dir/wasm-pack.tar.gz" -C "$tmp_dir"
  install "$tmp_dir/wasm-pack-v${wasm_pack_version}-x86_64-unknown-linux-musl/wasm-pack" "$CARGO_HOME/bin/wasm-pack"
fi

"$CARGO_HOME/bin/wasm-pack" build procraft-wasm --target web --release --out-dir pkg --out-name drawmaster_procraft_wasm
test -s procraft-wasm/pkg/drawmaster_procraft_wasm.js
test -s procraft-wasm/pkg/drawmaster_procraft_wasm_bg.wasm

# Publish only browser assets; do not include Cargo's source/build cache in the static output.
output_dir="${VERCEL_OUTPUT_DIR:-dist}"
rm -rf "$output_dir"
mkdir -p "$output_dir" "$output_dir/assets" "$output_dir/procraft-wasm/pkg"
cp -- *.html *.css *.js *.webmanifest "$output_dir/"
cp -R assets/. "$output_dir/assets/"
cp -R procraft-wasm/pkg/. "$output_dir/procraft-wasm/pkg/"

echo "ProCraft WebAssembly browser package built successfully into $output_dir."
