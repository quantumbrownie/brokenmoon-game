# the instrument look for Ringfall and Long Dusk. python3 scifi2.py re-applies it.
import re,sys;sys.path.insert(0,'/home/claude/bm')
from scifi import FONT
BASE=""":root{--fs:Saira,system-ui,sans-serif;--fh:Chakra,Saira,system-ui,sans-serif;--ln:#9db8d44d;--am:#ffc46b;--ck:12px}
%PANEL%{--bg:#0b131fe6;border:1px solid var(--ln)!important;border-radius:0!important;box-shadow:none!important;clip-path:polygon(var(--ck) 0,100% 0,100% calc(100% - var(--ck)),calc(100% - var(--ck)) 100%,0 100%,0 var(--ck));background:linear-gradient(135deg,var(--ln) calc(var(--ck)*.7071 + .6px),#0000 0) 0 0/50% 100% no-repeat,linear-gradient(-45deg,var(--ln) calc(var(--ck)*.7071 + .6px),#0000 0) 100% 0/50% 100% no-repeat,var(--bg)!important;background-origin:border-box!important;color:#eaf4ff!important}
%PANEL%:hover{--ln:#c9dcf0b0}
%MAIN%{background:var(--am)!important;color:#1b1003!important;border-radius:0!important;box-shadow:none;clip-path:polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px)}%MAIN%:hover{background:#ffd798!important}
button:focus-visible{outline:2px solid #fff!important;outline-offset:-5px!important}%MAIN%:focus-visible{outline-color:#1b1003!important}
@keyframes swp{from{clip-path:inset(-10% 100% -20% -5%)}to{clip-path:inset(-10% -5% -20% -5%)}}@media(prefers-reduced-motion:reduce){h1,h2{animation:none!important}}
"""
def base(panel,main):
    each=lambda sel,suf:','.join(s+suf for s in sel.split(','))
    s=BASE
    for k,v in(('%PANEL%',panel),('%MAIN%',main)):
        s=s.replace(k+':hover',each(v,':hover')).replace(k+':focus-visible',each(v,':focus-visible')).replace(k,v)
    return FONT+s
RF=base('html #pz .q,html #re,html #hm,html #mute,html #pb,html #pk,html #pick button','html #go,html #pr')+"""
:root,:root.hub{--f:Saira,system-ui,sans-serif}button{font-weight:600}h1,h2,#pz h2,#pick h2,#card h1{font-family:var(--fh);font-weight:600!important;letter-spacing:-.02em}#card h1{font-size:clamp(56px,15vw,120px);line-height:.95}#card:not(.off) h1,#pz:not(.off) h2{animation:swp .45s cubic-bezier(.2,.8,.2,1) both}
#sc,#boss{font-weight:600}#mute,#pb{--ck:9px}#pk button{color:#eaf4ff!important}#pk button:hover{color:var(--am)!important}html #re{align-self:auto}
#pick button b{color:var(--am);font-weight:600}#pick button:hover{--bg:#17233a}
#xp i{-webkit-mask:repeating-linear-gradient(90deg,#000 0 10px,#0000 10px 12px);mask:repeating-linear-gradient(90deg,#000 0 10px,#0000 10px 12px)}#hp i{border-radius:0;transform:none;width:16px;clip-path:polygon(4px 0,100% 0,100% calc(100% - 4px),calc(100% - 4px) 100%,0 100%,0 4px)}
#boss i{border-radius:0;-webkit-mask:repeating-linear-gradient(90deg,#000 0 10px,#0000 10px 12px);mask:repeating-linear-gradient(90deg,#000 0 10px,#0000 10px 12px)}#say{font-family:var(--fh);font-weight:600}#say small{font-family:var(--fs)}
body:has(:is(#pz,#pick,#card):not(.off)) #say{visibility:hidden}#nova{box-shadow:inset 0 0 0 1px #eaf4ff66}
"""
LD=base('html .sec,html .hs button,html .op button,html #ps','html .big')+"""
html body{font-family:var(--fs)}h1,h2{font-family:var(--fh);font-weight:600;letter-spacing:-.02em}h1{font-size:clamp(50px,12vw,108px);line-height:.94}.s.on h1,.s.on h2{animation:swp .45s cubic-bezier(.2,.8,.2,1) both}
.big,.sec,.hs button,.op button,#hl,#who,#sc,#hl b,#es b{font-weight:600}.hs button,.op button,html #ps{--ck:9px}html .hs button[aria-pressed=true],html .op button[aria-pressed=true]{--bg:#3a2a10;--ln:var(--am);color:var(--am)!important}
.bar,.bar i,#rbw,#spc{border-radius:0}.bar{height:9px}.bar,#rbw{-webkit-mask:repeating-linear-gradient(90deg,#000 0 7px,#0000 7px 9px);mask:repeating-linear-gradient(90deg,#000 0 7px,#0000 7px 9px)}#spc{clip-path:polygon(7px 0,100% 0,100% calc(100% - 7px),calc(100% - 7px) 100%,0 100%,0 7px)}#spn{font-weight:600}
#rk,#bn{font-family:var(--fh);font-weight:600}#ht{border-radius:0;clip-path:polygon(9px 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%,0 9px);font-weight:600}#dead,#pause,#end{background:#0e0913d0}#es div{border-color:var(--ln)}input[type=range]{accent-color:var(--am)}html #ps::before,html #ps::after{border-radius:0;top:13px;left:14px}html #ps::after{left:25px}
"""
def put(f,css):
    s=open(f).read();s=re.sub(r'<style id="sf">.*?</style>','',s,flags=re.S)
    s=s.replace('</body>','<style id="sf">'+css+'</style></body>',1) if s.count('</body>')==1 else re.sub(r'</body>(?![\s\S]*</body>)',lambda m:'<style id="sf">'+css+'</style></body>',s)
    s=re.sub(r'<link[^>]*fonts\.googleapis[^>]*>','',s);open(f,'w').write(s)
if __name__=='__main__':
    s=open('/home/claude/rf/src.html').read();assert '/*KIT*/' in s;open('/home/claude/rf/index.html','w').write(s.replace('/*KIT*/',open('/home/claude/sh/kit.js').read(),1))# Ringfall starts from its source, with the shared sound workshop
    put('/home/claude/rf/index.html',RF);put('/home/claude/tp/out/index.html',LD)
    import shutil
    for d in('/home/claude/sh/out/','/home/claude/bm/'):
        shutil.copy('/home/claude/rf/index.html',d+'ringfall.html');shutil.copy('/home/claude/tp/out/index.html',d+'longdusk.html')
