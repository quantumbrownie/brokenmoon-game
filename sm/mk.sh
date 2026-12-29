set -eo pipefail
node --check /home/claude/sm/starmap.js; cd /home/claude/sh; bash mk.sh 2>&1 | tail -1; cp ../bm/gal.html out/index.html; cp ../bm/src.html ../bm/index.html
for d in out ../bm; do cp ../sm/mapdata.js ../sm/starmap.js ../sm/mapgalaxy.jpg ../sm/mapsky.jpg $d/; done
cp out/galleylight.js out/enginelight.js out/cockpitlight.js ../bm/; cp out/light_*.js ../bm/ # the light inside the ship's rooms (sh/galley/, see README)
cp out/hangshaders.js ../bm/ # the shaders for WebGPU (sh/gpu/, see README)
