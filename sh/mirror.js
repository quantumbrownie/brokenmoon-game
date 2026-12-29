// ---------------- what shiny things reflect: one small picture all round, taken once in each place, instead of a sky made up by the shader ----------------
// cub is the picture; cuP says where it was taken (w: 1 when there is one); cuC and cuB are the middle and half size of the room, so a wall is reflected where it really stands. No size means open space
const MIR={rt:null,k:null,n:0};
back.onBeforeRender=(r,s,c)=>{if(MIR.on)BU.iPV.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse).invert()};
const mirKey=()=>!LOOK.mirror||GIN?null:G.mode=='home'?isTown()?'town'+(TDAY_>.98?1:TDAY_<.02?0:'-'):SAVE.rook+(HLS.id||'')+lsKey():G.mode=='hang'||G.mode=='title'?'ships':'m'+EN.id+(EN.id=='worm'?WH_.side:'')+(G.run_||0);
function mirror(){const k=mirKey();if(k!=MIR.k){if(!(k=='town-'))U.cuP.value.w=0;MIR.k=k;MIR.n=0}if(!k||k=='town-')return;if(MIR.n<0||++MIR.n<(G.mode=='home'?12:4))return;if(G.mode=='home'&&(hasLight()&&HLS.want||isTown()&&HTS.want)&&MIR.n<600)return;MIR.n=-1;mirShoot()}
function mirShoot(){const R=MIR.rt||(MIR.rt=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})),h=G.mode=='home',p=me?tv.set(me.x,me.y,me.z):tv.copy(cam.position),c=new T.CubeCamera(.5,12000,R),hid=[];
 if(h&&hasLight()){p.set(HBP.x,HBP.y+3.2,HBP.z+14);U.cuC.value.set(HBP.x,HBP.y+9.6,HBP.z-14);U.cuB.value.set(34,12.4,62)}else{U.cuB.value.set(0,0,0);if(h)p.y+=isTown()?5:2.5}
 // nobody who moves belongs in it, nor the ship it was taken from
 const hide=o=>{if(o&&o.visible){o.visible=false;hid.push(o)}};hide(me&&me.m);hide(h&&lsPad()&&LSH.g);hide(WG);hide(CHP);for(const e of ships)hide(e.m);
 c.position.copy(p);c.traverse(o=>o.layers.enable(1));SC.add(c);U.cub.value=null;U.cuP.value.set(p.x,p.y,p.z,0);const cc=ren.getClearColor(new T.Color()),ca=ren.getClearAlpha(),ac=ren.autoClear,iv=BU.iPV.value.clone();ren.setClearColor(0,1);ren.autoClear=true;MIR.on=1;c.update(ren,SC);MIR.on=0;ren.autoClear=ac;ren.setClearColor(cc,ca);ren.setRenderTarget(null);SC.remove(c);BU.iPV.value.copy(iv);for(const o of hid)o.visible=true;U.cub.value=R.texture;U.cuP.value.w=1}
