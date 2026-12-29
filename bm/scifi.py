import base64
B=lambda f:base64.b64encode(open('/home/claude/bm/'+f,'rb').read()).decode()
FONT=''.join(f"@font-face{{font-family:Saira;font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{B(f'sa{w}.woff2')}) format('woff2')}}" for w in(400,500,600))+f"@font-face{{font-family:Chakra;font-weight:600;font-display:swap;src:url(data:font/woff2;base64,{B('cp6.woff2')}) format('woff2')}}"
I=dict(
home='<path d="M3 11.5 12 4l9 7.5M5.5 9.8V20h13V9.8M9.5 20v-5.5h5V20"/>',
missions='<circle cx="12" cy="12" r="6.5"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
map='<path d="M5 18.5 9.500 11l6 3.200L19 5.500" stroke-width="1.4"/><g fill="currentColor" stroke="none"><circle cx="5" cy="18.500" r="2.300"/><circle cx="9.500" cy="11" r="1.900"/><circle cx="15.500" cy="14.200" r="1.900"/><circle cx="19" cy="5.500" r="2.700"/></g>',
ships='<path d="M12 2.5 14.2 10 21 15.5v2.6l-6.6-1.7-.9 4.1h-3l-.9-4.1L3 18.1v-2.6L9.8 10z"/>',
crew='<circle cx="12" cy="8" r="4.200"/><path d="M4 20.500v-1.500l3-3.700h10l3 3.700v1.500"/>',
workshop='<path d="M20.5 7.2a5 5 0 0 1-6.6 5.9L6.6 20.4a2.1 2.1 0 0 1-3-3l7.3-7.3a5 5 0 0 1 5.9-6.6l-3 3 .5 3.2 3.2.5z"/>')
svg=lambda p:f'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">{p}</svg>'
NAV='<nav id="nav" class="ui off" aria-label="Rookery">'+''.join(f'<button data-t="{k}" aria-label="{k.capitalize()}">{svg(v)}<span>{k.capitalize()}</span></button>' for k,v in I.items())+'<span class="sc"><b id="scr">0</b> scrap</span></nav>'
SCI=FONT+""":root{--f:Saira,'Barlow Condensed',system-ui,sans-serif;--h:Chakra,Saira,system-ui,sans-serif;--ln:#9db8d44d;--am:#ffc46b;--pn:#0b131fe0;--ck:12px}
#hm h2,#hn,#pz h2,#pk h2,#say,#card h1,#cut b{font-family:var(--h);letter-spacing:-.01em}#hm h3{font-family:var(--h);display:flex;align-items:center;gap:14px}#hm h3:after{content:"";flex:1;height:7px;border-bottom:1px solid var(--ln);border-right:1px solid var(--ln)}
/* a panel with two cut corners and a line all the way round */
#hm .ms,#hm .up,#hm .chat,.sm .card,.sm .go,.sm .hits,#pkc button,#hm .q,#hg .q,#pz .q,#hk button:not(#hf),.wx,#wa .q,#hm .chip,#hc button,#hm .sm .jump button,#hm .sm .side button,.sm .find>button,.sm .find input{--bg:var(--pn);border:1px solid var(--ln);border-radius:0!important;clip-path:polygon(var(--ck) 0,100% 0,100% calc(100% - var(--ck)),calc(100% - var(--ck)) 100%,0 100%,0 var(--ck));background:linear-gradient(135deg,var(--ln) calc(var(--ck)*.7071 + .6px),#0000 0) 0 0/50% 100% no-repeat,linear-gradient(-45deg,var(--ln) calc(var(--ck)*.7071 + .6px),#0000 0) 100% 0/50% 100% no-repeat,var(--bg)!important;background-origin:border-box!important}
#hm .ms:hover,#hm .chat:hover,#hm .sm .go:hover,#pkc button:hover{--bg:#17233a;--ln:#c9dcf0a0;color:#fff}
#hm .q,#hg .q,#pz .q,#hk button:not(#hf),.wx,#wa .q{--bg:#0f1a2ad0;color:#eaf4ff!important}#hm .q:hover,#pz .q:hover,#hk button:hover,#wa .q:hover{--ln:#c9dcf0b0}
/* the one button that matters */
button{border-radius:0;font-family:var(--f)}#hm .row>button:not(.q),#hf,#pr,#go,#hm .up button,#pd,#wa button:not(.q){background:var(--am);color:#1b1003;clip-path:polygon(12px 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%,0 12px)}#hm .row>button:not(.q):hover,#hf:hover,#pr:hover,#go:hover,#hm .up button:not(:disabled):hover{background:#ffd798}#hm.p-crew .row>button:not(.q){background:var(--a);color:#0a0f19}
#hm button:disabled{opacity:1;background:#1a2536!important;color:#a5b4c6!important}
button:focus-visible{outline:2px solid #fff;outline-offset:-5px}#hm .row>button:not(.q):focus-visible,#hf:focus-visible,#go:focus-visible,#pr:focus-visible{outline-color:#1b1003}
/* menu */
#nav{right:0;padding:max(6px,env(safe-area-inset-top)) 76px 0 max(22px,env(safe-area-inset-left));gap:0;height:calc(58px + max(0px,env(safe-area-inset-top) - 6px));background:linear-gradient(#04070de0,#04070d00);overflow:visible}
#nav:after{content:"";position:absolute;left:max(22px,env(safe-area-inset-left));right:22px;bottom:0;height:5px;border-top:1px solid var(--ln);background:repeating-linear-gradient(90deg,var(--ln) 0 1px,#0000 1px 48px);pointer-events:none}
#nav button{position:relative;display:flex;align-items:center;gap:8px;padding:0 13px;min-width:48px;height:50px;min-height:0;color:#a9bbcf;font-size:16px;font-weight:500}#nav svg{width:24px;height:24px;flex:none}#nav button:hover{color:#fff}#nav button[aria-current=true]{color:var(--am);box-shadow:none}#nav [aria-current=true]:after{content:"";position:absolute;left:8px;right:8px;bottom:-2px;height:3px;background:var(--am);z-index:1}
#nav button:not([aria-current=true]) span{position:absolute;top:56px;left:50%;transform:translateX(-50%);padding:4px 10px;background:#0b131f;border:1px solid var(--ln);color:#eaf4ff;font-size:15px;opacity:0;pointer-events:none}@media(hover:hover){#nav button:hover span,#nav button:focus-visible span{opacity:1}}
#nav .sc{margin-left:auto;padding:0;color:var(--am)}#mute,#pb{background:#0b131fc0;border:1px solid var(--ln);border-radius:0!important;clip-path:polygon(9px 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%,0 9px)}#mute{z-index:4}
/* small parts */
#hm .chip,#hc button,#hm .sm .jump button{--ck:8px;color:#cbd9e8;border-radius:0}#hm .chip[aria-pressed=true],#hc [aria-pressed=true],#hm .sm .jump [aria-current=true]{--bg:#3a2a10;--ln:var(--am);color:var(--am);font-weight:600}#hl [aria-current=true]{color:var(--am);box-shadow:inset 0 -3px 0 var(--am)}
#hm .dots,#hm .pips{gap:9px;padding-left:2px}#hm .dots u,#hm .pips u{border-radius:0!important;width:10px!important;height:10px!important;transform:rotate(45deg);background:#0000!important;box-shadow:inset 0 0 0 1.5px #8ea3ba}#hm .dots .on,#hm .pips .on{background:var(--am)!important;box-shadow:none}
#hs i,#top i{border-radius:0!important;-webkit-mask:repeating-linear-gradient(90deg,#000 0 7px,#0000 7px 9px);mask:repeating-linear-gradient(90deg,#000 0 7px,#0000 7px 9px);height:9px!important;overflow:hidden}#hs i b{border-radius:0!important;background:var(--am)!important}
#hp button{border-radius:0!important;transform:rotate(45deg) scale(.8)}#hu input{accent-color:var(--am)}
#hm .meds span{border-radius:0}#hm .meds .on{background:var(--am)}#hm .ms{gap:14px;align-items:stretch}#hm .ms .ic{margin:0;width:124px!important;height:auto!important;min-height:124px;align-self:stretch!important;}#hm .ms .tx{padding:9px 12px 11px 0;align-self:center}#hm .ms .dots{margin-top:8px}#hm .ms .at{display:block;font-size:15px;color:var(--am);margin:0 0 1px;font-style:normal}
#hm .chat{border-radius:0}#hm .chat canvas,.cr .faces button,.cr .faces canvas,#rad canvas{border-radius:0!important}
#hm.p-missions,#hm.p-workshop{background:repeating-radial-gradient(circle at 100% 0,#0000 0 119px,#9db8d412 119px 120px),linear-gradient(200deg,#0e1a2b,#070b13 60%)}
.cr .big{color:#0000!important;-webkit-text-stroke:1.5px color-mix(in srgb,var(--a) 42%,#0000);font-family:var(--h)}@media(min-width:821px) and (min-aspect-ratio:1/1){.cr .big{-webkit-mask:linear-gradient(90deg,#0000 24%,#000 62%);mask:linear-gradient(90deg,#0000 24%,#000 62%)}}
#pad button{background:#0a1524b8;box-shadow:inset 0 0 0 1px #eaf4ff66,inset 0 0 0 5px #0a152480,inset 0 0 0 6px #eaf4ff2e}
/* pages switch on like a display */
#hm.in h2{animation:swp .42s cubic-bezier(.2,.8,.2,1) both}#hm.in .ms,#hm.in .up{animation:lit .34s both;animation-delay:calc(var(--i,0)*28ms)}@keyframes swp{from{clip-path:inset(-10% 100% -20% 0)}to{clip-path:inset(-10% -5% -20% 0)}}@keyframes lit{0%{opacity:0}35%{opacity:.75}55%{opacity:.35}100%{opacity:1}}
body:has(#pz:not(.off)) :is(#say,#rad,#top){visibility:hidden}
@media(prefers-reduced-motion:reduce){#hm.in *{animation:none!important}}
#hm .box:not(.wide){max-height:calc(100% - 84px)}#hm.p-home .box{width:min(560px,48vw)}
@media(min-width:821px) and (min-aspect-ratio:1/1){#hi{top:66px}#hm .box:not(.wide){bottom:30px}#hm.p-home h2{font-size:clamp(44px,5vw,78px)}}
@media(max-width:820px),(max-aspect-ratio:1/1){#nav{padding-left:4px;padding-right:56px;right:0}#nav:after{left:10px;right:10px}#nav button{padding:0 8px;min-width:42px;gap:5px}#nav button[data-t] span{font-size:15px}#nav [data-t=workshop]{font-size:16px}#nav [data-t=workshop]::after{content:""!important;font-size:0}#nav .sc{display:none}#hm.p-home .box{width:auto}.cr .big{-webkit-text-stroke-width:1px}#hm .box:not(.wide){max-height:none}}
@media(max-height:480px) and (min-aspect-ratio:1/1){#hm .box:not(.wide),#hi{top:62px!important;max-height:none!important;overflow-y:auto;pointer-events:auto;scrollbar-width:none;justify-content:flex-start!important;padding-top:10px}#hm .box:not(.wide){bottom:0!important;padding-bottom:20px}#hi{bottom:114px!important;width:min(420px,48vw)!important}#hm .cr .box:not(.wide){bottom:96px!important;width:min(480px,56vw)!important}#pz,#pk{gap:7px}#pz h2,#pk h2{font-size:34px;margin:0 0 4px}#pz button{min-height:44px}#hm h2,#hn{font-size:38px!important}#hm .row>button,#hk button{min-height:46px;padding:0 20px}.cr .faces{bottom:16px!important}.sm:has(.find.open) .side{visibility:hidden}}
@media(max-width:379px){#nav button[data-t] span{display:none}}
"""
