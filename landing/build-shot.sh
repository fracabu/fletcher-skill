#!/bin/sh
# Rebuilds assets/shot/shot3d.js from src/ (three.js r187 + esbuild).
# Usage, from landing/:  sh build-shot.sh [path/to/three.module.js] [outfile]
# Without a path it uses node_modules/three (npm i three@0.187.0).
THREE="${1:-node_modules/three/build/three.module.js}"
OUT="${2:-assets/shot/shot3d.js}"
npx esbuild src/shot3d.js --bundle --minify --format=esm --target=es2020 \
  --alias:three="$THREE" --legal-comments=none \
  --banner:js="/* Fletcher shot. Includes three.js r187 (MIT, see THREE-LICENSE.txt) */" \
  --outfile="$OUT"
