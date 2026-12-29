// ---------------- a slash of ink takes one place away and brings in the next, instead of a fade to black ----------------
// Nothing that changes the place knows about this. They all turn #fade black (opacity 1), change the place, and clear it again (opacity 0). This watches #fade: at 1 the ink comes over the old place, and at 0 it wipes away from the new one. In between, faint printed dots drift over it for as long as the place takes to get ready.
// People who ask for less motion get the plain fade, and so does another game opening on top
const CHG={st:0,t0:0,i0:0,r:null,i:0,has:0,on:'0',now:()=>performance.now()};
const INK_OUT=.38,INK_IN=.5;// seconds to cover the old place, and to show the new one
// A: the picture. t: seconds since the change began. i0: when the new place starts to show
const inkM=sm(`uniform sampler2D A;uniform float t,i0,asp;
float sat(float x){return clamp(x,0.,1.);}float ez(float x){x=sat(x);return x*x*(3.-2.*x);}float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=(u-.5)*vec2(asp,1.),n=normalize(vec2(1.,.42)),m=vec2(-n.y,n.x);float d=dot(p,n),w=dot(p,m),R=.5*asp*n.x+.5*n.y+.28;
 // g1: how far behind the brush, g2: how far behind the edge of the new place. Both edges are ragged, like a dry brush
 float brush=(vn(vec2(w*9.,1.))-.5)*.10+(vn(vec2(w*34.,4.))-.5)*.035,g1=mix(-R,R,ez(t/${INK_OUT}))+brush-d,g2=(t<i0?-9.:mix(-R,R,ez((t-i0)/${INK_IN.toFixed(2)})))+brush-d;
 vec3 pic=texture2D(A,u).rgb,q=pic;float dt=length(fract(mat2(.819,.574,-.574,.819)*p*34.)-.5),E=.20;
 q=mix(q,vec3(.028,.020,.040),max(step(0.,g1),step(dt,sat(1.+g1/E)*.72)*step(-E,g1)));
 q=mix(q,vec3(1.,.76,.25),step(0.,g1)*smoothstep(.030,.026,g1)*step(t,${INK_OUT}));
 if(t>${INK_OUT}&&t<i0)q+=step(dt,(.10+.13*sin(d*7.-t*5.))*smoothstep(0.,.4,t-${INK_OUT}))*vec3(.13,.09,.19);
 q=mix(q,pic,max(step(0.,g2),step(dt,sat(1.+g2/E)*.72)*step(-E,g2)));gl_FragColor=vec4(q,1.);}`,{A:{value:null},t:{value:0},i0:{value:0},asp:{value:1}});
function chSet(v){if(v==CHG.on)return;CHG.on=v;const f=$('fade'),n=CHG.now();clearTimeout(CHG.w);f.style.animation='';if(calm||!LOOK.change||window.__hold&&!window.__change){f.style.transition=f.style.background='';CHG.st=0;return}
 if(v=='1'){f.style.transition='opacity .3s .95s';f.style.background='none';CHG.st=1;CHG.t0=n;CHG.i0=0;CHG.has=0;
  // another game is about to cover this one, so its picture stands still: go to black
  CHG.w=setTimeout(()=>{if(COVER&&CHG.on=='1'){f.style.background='';f.style.transition='none';f.style.animation='swb .2s forwards'}},450)}
 else if(CHG.st==1&&CHG.has&&!f.style.animation){f.style.transition='opacity .12s';CHG.st=2;CHG.i=1-CHG.i}else{f.style.transition=f.style.background='';CHG.st=0}}
// the last pass of a frame goes through here
function change(m){if(!CHG.st){if(CHG.r){CHG.r.forEach(r=>r.dispose());CHG.r=null;$('fade').style.background=''}pass(m,null);return}
 const w=ren.domElement.width,h=ren.domElement.height,u=inkM.uniforms,t=(CHG.now()-CHG.t0)/1e3;if(!CHG.r)CHG.r=[RT(w,h),RT(w,h)];const now=CHG.r[CHG.i];if(now.width!=w||now.height!=h)now.setSize(w,h);pass(m,now);u.asp.value=w/h;u.t.value=t;u.A.value=now.texture;
 if(CHG.st==1){CHG.has=1;u.i0.value=1e4}
 // the new place waits until the old one is out of sight, and its clock starts with its first picture, however long that took to get ready
 else{if(!CHG.i0)CHG.i0=Math.max(INK_OUT+.06,t);u.i0.value=CHG.i0;if(t<CHG.i0)u.A.value=CHG.r[1-CHG.i].texture;if(t>=CHG.i0+INK_IN)CHG.st=0}
 pass(inkM,null)}
{const f=$('fade'),c=document.createElement('style');c.textContent='@keyframes swb{from{opacity:0}to{opacity:1}}';document.head.append(c);new MutationObserver(()=>chSet(f.style.opacity=='1'?'1':'0')).observe(f,{attributes:true,attributeFilter:['style']})}
