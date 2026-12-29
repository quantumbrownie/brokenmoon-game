#!/bin/bash
# Rebuild every game and check the built pages were up to date, then open and play each one.
# bash check/check.sh         everything (needs node, python3 and playwright with its Chromium)
# bash check/check.sh dusk    only Long Dusk, and   bash check/check.sh ships   only the rest
# GitHub runs six parts side by side: ships split into games, walks (aboard, menus and home) and looks (drawing and speed), and Long Dusk split into near (shore, salt sea, market), far (glasshouse, storm shelf, Longer Haul) and webgpu
set -eo pipefail
cd "$(dirname "$0")/.."; ROOT=$PWD
[ -d check/node_modules/three ] || (cd check && npm ci --silent)

# the build scripts use fixed paths under /home/claude
mkdir -p /home/claude
for d in sh sm bm tp rf crew pl am; do
  [ -e /home/claude/$d ] || ln -s "$ROOT/$d" /home/claude/$d
  [ /home/claude/$d -ef "$ROOT/$d" ] || { echo "FAIL /home/claude/$d is a different copy of the code. Point it at $ROOT/$d first."; exit 1; }
done

PAGES="sh/out/index.html bm/index.html tp/out/index.html rf/index.html sh/out/longdusk.html bm/longdusk.html sh/out/ringfall.html bm/ringfall.html"
before=$(sha256sum $PAGES)
bash tp/build.sh
bash sm/mk.sh
if ! diff <(echo "$before") <(sha256sum $PAGES); then
  echo "FAIL the built pages did not match the source. They have been rebuilt now: look at the difference, then commit them."
  exit 1
fi
echo "ok   built pages match the source"
node c3/pack/pack.mjs --check
PART=${1:-}
case "$PART" in dusk|webgpu) DUMPS=tp;; near|far) DUMPS=;; ships|games) DUMPS=sh;; looks|walks) DUMPS=;; "") DUMPS="tp sh";; *) echo "FAIL there is no part called $PART"; exit 1;; esac
(for d in $DUMPS; do node $d/gpu/dump.js --check || exit 1; done) & shaders=$!
PART=$PART node check/play.js && played=0 || played=1
wait $shaders && exit $played
