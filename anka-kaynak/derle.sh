#!/bin/bash
# yerel ikili + wasm (skaler, simd) → dist/
set -e; cd "$(dirname "$0")"
RUSTFLAGS="-C target-cpu=native" cargo build --release --bin anka 2>&1 | grep -E "^(warning: unused|error|   Compiling|    Finished)|-->" || true
W="-C link-arg=-zstack-size=1048576"
RUSTFLAGS="$W" cargo build --release --lib --target wasm32-unknown-unknown --target-dir target/skaler $EK 2>&1 | grep -E "^error|-->" || true
RUSTFLAGS="$W -C target-feature=+simd128" cargo build --release --lib --target wasm32-unknown-unknown --target-dir target/simd $EK 2>&1 | grep -E "^error|-->" || true
cp target/release/anka dist/anka
cp target/skaler/wasm32-unknown-unknown/release/anka.wasm dist/anka.wasm
cp target/simd/wasm32-unknown-unknown/release/anka.wasm dist/anka-simd.wasm
ls -l dist
