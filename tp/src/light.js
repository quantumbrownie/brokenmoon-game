// ---------- light worked out beforehand (tp/light), and scanned surfaces: one file for each place that has them, fetched the first time you go there ----------
// file: what to fetch. key: the name it gives itself. box: the ground it covers, x, z, width, length. tex: its surfaces, by the names the shaders use.
// Until it has loaded, or if it can't be fetched, glK is 0 and the place is drawn the plain way. After that glK goes up to 1 bit by bit
const LIGHT={now:null,use(l){this.now=l||null;GU.glK.value=0;if(l)l.set()}};
function stored(file,key,box,tex){let get=null,U=null,k=0;
 const me={ready:()=>get||Promise.resolve(),set(){if(!U)return;for(const q in U)GU[q].value=U[q];GU.glB.value.set(...box);GU.glK.value=k},step(){if(k>0&&k<1)GU.glK.value=k=Math.min(1,k+.02)},
 load(){return get||(get=(async()=>{await new Promise((ok,no)=>{const s=document.createElement('script');s.src=file;s.onload=ok;s.onerror=no;document.head.append(s)});const D=window[key],I={},V={};window[key]=null;await Promise.all(['v','d','g',...tex].map(q=>new Promise((ok,no)=>{const i=I[q]=new Image();i.onload=ok;i.onerror=no;i.src=D[q]})));
  // the light in the air is 12 slices, laid out four across
  for(const[q,u]of[['v','glV'],['d','glD']]){const i=I[q],c=document.createElement('canvas'),w=i.width/4,h=i.height/3,o=new Uint8Array(w*12*h*4);c.width=i.width;c.height=i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);for(let y=0;y<12;y++){const d=x.getImageData(y%4*w,(y/4|0)*h,w,h).data;for(let z=0;z<h;z++)o.set(d.subarray(z*w*4,z*w*4+w*4),(z*12+y)*w*4)}const t=new T.Data3DTexture(o,w,12,h);t.format=T.RGBAFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;V[u]=t}
  for(const q of['g',...tex]){const t=new T.Texture(I[q]);t.flipY=false;if(q=='g')t.generateMipmaps=false,t.minFilter=T.LinearFilter;else{t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4}t.needsUpdate=true;R.initTexture(t);V[q=='g'?'glG':q]=t}
  V.glM=new T.Vector2(D.m[0],D.m[1]);U=V;k=window.__hold?1:.001;if(LIGHT.now==me)me.set()})().catch(e=>{get=null;console.warn(file+' did not load',e&&e.message||'')}))}};return me}
