// ---------------- the crew page in 3D: whoever has a model (CREW3 in walk.js) stands there in person, and you can drag to turn them. Everyone else keeps their painting, and so do those in ROUGH ----------------
// The page covers the whole screen, so nothing else is being drawn: this has the main canvas to itself. The backdrop and the big name are painted once on a flat picture (stgBack), as the page's own ones would be in front of it
const LOOKS={moss:'moss0',jun:'jun0',ishaan:'ishaan0'},STG={id:'',sc:null,c:null,r:null,b:null,by:'',ac:{},y:0,vy:0,k:0,dn:null},
// the models are of each person as they look now, so an older look is always the painting (Teo's two are both current, and his model wears the racing one)
hasBody=id=>!!CREW3[id]&&!ROUGH[id]&&!C3F[id],inBody=id=>hasBody(id)&&!SAVE.paint&&!SAVE[LOOKS[id]];
const stgM=sm(`uniform sampler2D S,B;uniform vec4 q;uniform float k;void main(){vec3 b=texture2D(B,u).rgb;vec2 p=(u-q.xy)/q.zw;vec4 m=texture2D(S,clamp(p,0.,1.));m*=step(0.,p.x)*step(p.x,1.)*step(0.,p.y)*step(p.y,1.);
vec3 h=max(m.rgb/max(m.a,.001),0.)*1.18;h=h*mat3(.59719,.35458,.04823,.076,.90834,.01566,.0284,.13383,.83777);h=(h*(h+.0245786)-.000090537)/(h*(.983729*h+.432951)+.238081);h=h*mat3(1.60475,-.53108,-.07367,-.10208,1.10813,-.00605,-.00327,-.07276,1.07602);h=pow(clamp(h,0.,1.),vec3(1./2.2));h=mix(h,h*h*(3.-2.*h),.18);
gl_FragColor=vec4(mix(b,h,clamp(m.a,0.,1.)*k),1.);}`,{S:{value:null},B:{value:null},q:{value:new T.Vector4()},k:{value:0}});
function stgBack(){const w=cv.width,h=cv.height,e=document.querySelector('.cr .big');if(!e)return;const y=[CSEL,w,h,document.fonts?document.fonts.status:''].join();if(STG.by==y)return;STG.by=y;if(STG.b)STG.b.dispose();
 const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),A=PIL.C[CSEL].ac,g=x.createLinearGradient(0,0,0,h),s=getComputedStyle(e),r=e.getBoundingClientRect(),k=w/VW;g.addColorStop(0,'#0a0f19');g.addColorStop(.5,'#101828');g.addColorStop(1,mixIn(A,'#0c1220',.46));x.fillStyle=g;x.fillRect(0,0,w,h);
 // the name fades out behind the words on a wide screen, as the page's own does
 const nc=document.createElement('canvas'),n=nc.getContext('2d');nc.width=w;nc.height=h;n.scale(k,k);n.font=`${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;if('letterSpacing'in n)n.letterSpacing=s.letterSpacing;const m=n.measureText(e.textContent),up=m.fontBoundingBoxAscent,dn=m.fontBoundingBoxDescent,b=r.top+(r.height+up-dn)/2;n.fillStyle=s.webkitTextFillColor||s.color;n.fillText(e.textContent,r.left,b);const l=parseFloat(s.webkitTextStrokeWidth);if(l){n.lineWidth=l;n.lineJoin='round';n.strokeStyle=s.webkitTextStrokeColor;n.strokeText(e.textContent,r.left,b)}
 if(VW>820&&VW>=VH){const f=n.createLinearGradient(r.left+r.width*.24,0,r.left+r.width*.62,0);f.addColorStop(0,'#0000');f.addColorStop(1,'#000');n.globalCompositeOperation='destination-in';n.fillStyle=f;n.fillRect(0,0,VW,VH)}x.drawImage(nc,0,0);
 const t=STG.b=new T.CanvasTexture(c);t.generateMipmaps=false;t.minFilter=T.LinearFilter}
const mixIn=(a,b,k)=>'#'+new T.Color(b).lerp(new T.Color(a),k).getHexString();
// a model's pictures arrive a moment after the model does
const stgSet=g=>{let ok=1;g.traverse(o=>{const u=o.material&&o.material.uniforms;if(u)for(const n of['t','f']){const t=u[n]&&u[n].value;if(t&&t.isTexture&&!t.version)ok=0}});return ok};
function stgFree(){for(const n of['r','b'])if(STG[n]){STG[n].dispose();STG[n]=null}STG.by='';stgM.uniforms.S.value=stgM.uniforms.B.value=null}
function stgDraw(dt){const id=CSEL,r=CRC.getBoundingClientRect(),d=cv.width/VW,w=Math.max(2,r.width*d|0),h=Math.max(2,r.height*d|0),g=C3G[id],L=id=='barty'?BLV:LIV[id],u=stgM.uniforms;clock+=dt;U.tm.value=clock;
 if(!STG.sc){STG.sc=new T.Scene();STG.c=new T.PerspectiveCamera(26,1,.5,40)}if(!STG.r)STG.r=RT(w,h,{depthBuffer:true,samples:4});else if(STG.r.width!=w||STG.r.height!=h)STG.r.setSize(w,h);
 if(STG.id!=id){STG.id=id;STG.y=-.32;STG.vy=0;STG.k=0}stgBack();ren.setClearColor(0,0);ren.setRenderTarget(STG.r);ren.clear();
 if(g&&L&&L.rg&&stgSet(g)){const A=STG.ac[id]||(STG.ac[id]=MOVES(L.rg).actor()),s=A.s,t=clock-CT,tk=t<CREW[id].q.length/17&&!calm;STG.k=calm?1:Math.min(1,STG.k+dt*4);
  if(tk){if(s.m!='talk')A.go('talk')}else if(s.m=='talk')A.go('stand');else if(!calm&&s.t>(s.m=='stand'?4:9))A.go(habit(id,s.m));
  if(!STG.dn){STG.y+=STG.vy*dt;STG.vy*=Math.exp(-dt*4)}const y=Math.atan2(Math.sin(STG.y),Math.cos(STG.y));s.look=Math.abs(y)<1.7?[-y,0]:[0,0];FACEON.value=LOOK.faces;TRI.value=LOOK.steps?.55:0;
  const p=A.step(calm?0:dt);L.rg.solve(p,dt,0);if(L.sw)L.sw.put(0);L.U.bk.value=FACEON.value?p.blink||0:0;L.U.mo.value=p.mouth||0;
  // from just above the head to the thighs, or closer on a wide short screen's narrow strip
  const H=CREW3[id][1],c=STG.c,a=w/h,tall=H*.62,top=H*1.07,z=Math.max(tall,1.5/a)/2/Math.tan(c.fov*PI/360);c.aspect=a;c.position.set(0,top-Math.max(tall,1.5/a)/2,z);c.updateProjectionMatrix();c.updateMatrixWorld();
  // borrowed from wherever he's standing, and put straight back
  const P=g.parent,v=g.visible,o=g.position.clone(),q=g.rotation.y;STG.sc.add(g);g.visible=true;g.position.set(0,0,0);g.rotation.y=STG.y;STG.sc.updateMatrixWorld(true);INKW.value.set(.5,.02);ren.render(STG.sc,c);INKW.value.set(1,0);STG.sc.remove(g);g.visible=v;g.position.copy(o);g.rotation.y=q;if(P){P.add(g);g.updateMatrixWorld(true)}}
 ren.setClearColor(0,1);u.S.value=STG.r.texture;u.B.value=STG.b;u.k.value=STG.k;u.q.value.set(r.left/VW,1-r.bottom/VH,r.width/VW,r.height/VH);pass(stgM,null)}
{const P=PAGES.crew,C=crewPage;PAGES.crew=h=>{P(h);const id=CSEL,on=inBody(id),r=h.querySelector('.cr .row'),lk=LOOKS[id];h.classList.toggle('in3',on);if(!hasBody(id))return;
  const b=btn(on?'See the painting':'See the model',()=>{if(on)SAVE.paint=1;else{SAVE.paint=0;if(SAVE[lk]){SAVE[lk]=0;for(const k in FACE)if(k.startsWith(id))delete FACE[k]}}save();page('crew')},'q');if(on&&r.children[1])r.children[1].remove();r.append(b);
  if(on){crewIn(id);CRC.addEventListener('pointerdown',e=>{STG.dn=[e.pointerId,e.clientX,e.timeStamp];STG.vy=0;CRC.setPointerCapture(e.pointerId)});CRC.addEventListener('pointermove',e=>{const D=STG.dn;if(!D||D[0]!=e.pointerId)return;const a=(e.clientX-D[1])*.009;STG.y+=a;STG.vy=clamp(a/Math.max(.008,(e.timeStamp-D[2])/1e3),-6,6);D[1]=e.clientX;D[2]=e.timeStamp});for(const n of['pointerup','pointercancel'])CRC.addEventListener(n,()=>STG.dn=null)}};
 crewPage=dt=>{if(TAB!='crew'||!CRC){return}const on=inBody(CSEL);if($('hm').classList.contains('in3')!=on){page('crew');return}/* the model wouldn't load */if(on)stgDraw(dt);else C(dt)};
 const G0=page;page=function(t){if(t!='crew'){STG.dn=null;STG.id='';$('hm').classList.remove('in3');if(STG.r)stgFree()}G0(t)};
 const s=el('style');s.textContent=`#hm.p-crew.in3{background:none}.in3 .cr .big{visibility:hidden}.in3 .cr .por{pointer-events:auto;cursor:grab;touch-action:pan-y;filter:none}.in3 .cr .por:active{cursor:grabbing}@media(min-width:821px) and (min-aspect-ratio:1/1){.in3 .cr .por{right:0;width:min(66vw,112vh)}}`;document.head.append(s)}
