cd /home/claude/tp; python3 - <<'P'
R=lambda f:open('/home/claude/tp/src/'+f).read()
js='\n'.join(R(f) for f in('pose.js','core.js','faces.js','chars.js','sabre.js','blade.js','anim.js','world.js','light.js','salt.js','market.js','glass.js','storm.js','haul.js','places.js','bots.js','herd.js','choir.js','gpu.js','view.js','lens.js','fx.js','marks.js','../../sh/kit.js','snd.js','voicedata.js','voice.js','game.js'))
ui=R('ui.html').replace('<button id="ps" aria-label="Pause" style="display:none"></button>','').replace('<div id="hud" aria-hidden="true">','<div id="hud">').replace('<div id="say"></div></div>','<div id="say"></div></div>').replace('<div id="load"></div>','')
ui=ui.replace('<section class="s" id="menu">','<button id="ps" aria-label="Pause"></button><style>#ps{display:none;z-index:6;position:fixed}.play #ps{display:block}</style>\n<section class="s" id="menu">',1)
h='''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Long Dusk</title>
<meta name="claude:search" content="A stylish third-person shooter set in permanent sunset on TRAPPIST-1 e. Play as Barty the duellist, Moss the mechanic, Teo the pilot or Vale the android, and fight raider robots with guns, combos, dashes, slow-motion dodges and finishers, then a giant six-legged boss on a mirror lake. 3D action game for phone and computer.">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no"><meta name="theme-color" content="#1b0f1c">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;700;800&display=swap"></head><body>
'''+ui+'''
<script src="https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js"></script>
<script>'''+js.replace('</script','<\\/script')+'''</script></body></html>'''
open('/home/claude/tp/out/index.html','w').write(h);print(len(h)//1024,'KB')
P
python3 /home/claude/bm/scifi2.py
for f in glasslight.js marketlight.js dusklight.js saltlight.js stormlight.js gpushaders.js;do cp /home/claude/tp/out/$f /home/claude/sh/out/;cp /home/claude/tp/out/$f /home/claude/bm/;done
