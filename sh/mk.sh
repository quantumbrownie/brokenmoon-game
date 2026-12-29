set -e
cd /home/claude/sh; python3 - <<'P'
import os
s5=open('ships5.js').read()+open('ships6.js').read()+open('ships7.js').read()+open('ships8.js').read()+open('ships9.js').read()+open('ships10.js').read()+open('ships11.js').read()+open('ships12.js').read()+open('ships13.js').read()+open('ships14.js').read()+open('ships15.js').read()
q=open('ships.src.js').read();open('ships.js','w').write(q.replace('/*SCHOOLS*/', open('ships2.js').read().replace('/*S5*/',s5)))
P
cd ../bm; python3 hang.py; [ -f more.py ] && python3 more.py; python3 build.py; python3 build.py gal; node --check /tmp/a.js; python3 webgpu.py
