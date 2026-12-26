#!/bin/sh
# needs: npm i three@0.169 esbuild (run from a folder that has them), then: sh build.sh <that folder>
# names are kept (not shortened) while testing so error reports name the real function; use --minify for launch
cd "$(dirname "$0")" && NODE_PATH="$1/node_modules" "$1/node_modules/.bin/esbuild" src/game.js --bundle --format=esm --minify-whitespace --minify-syntax --target=es2021 --outfile=play/game.js
