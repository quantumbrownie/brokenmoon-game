// ---------------- a controller, laid out as it is on foot in Long Dusk (tp/src/game.js, pads). On foot aboard: wPad in walk.js ----------------
// flying: either stick steers, RT guns, A held drifts, B or RB held boosts, X missile, LB big move, LT skill, Start pauses
// menus: the stick or the cross picks, A presses, B or Start goes back
const PDS={x:0,y:0,f:0,b:0,d:0,p:null,wait:0,rep:0,dir:''};
const gpad=()=>{try{return[...navigator.getGamepads()].find(g=>g&&g.connected&&g.mapping=='standard')||null}catch(e){return null}};
function padStep(dt){const g=gpad();PDS.x=PDS.y=PDS.f=PDS.b=PDS.d=0;if(!g){PDS.p=null;return}
 const b=g.buttons.map(q=>q.pressed||q.value>.4),p=PDS.p||b,h=i=>b[i]&&!p[i];PDS.p=b;
 const box=padBox();if(box){PDS.wait=1;padMenu(box,g,b,h,dt);if(WALK)WALK.gp=b;return}
 PDS.dir='';if(LDF||RGF||G.go||G.mode!='play'||!me)return;
 const st=(i,j)=>{const f=v=>{v=clamp(((Math.abs(v)-.14)/.84))**1.4*Math.sign(v);return v||0};return clamp(f(g.axes[i]||0)+f(g.axes[j]||0),-1,1)};PDS.x=st(0,2);PDS.y=-st(1,3);
 if((PDS.x||PDS.y)&&pid===null)inp.x=inp.y=0; // the mouse stops steering until it moves again
 if(b.some(Boolean)||PDS.x||PDS.y)padTip(g);
 if(PDS.wait){if(b.some(Boolean))return;PDS.wait=0} // the press that closed a menu doesn't also fly the ship
 if(h(9)){pause(1);return}PDS.f=b[7];PDS.b=b[1]||b[5];PDS.d=b[0];if(h(2))fireM();if(h(4))burst();if(h(6))skill()}
function padTip(g){if(SAVE.gp||sayT>0||G.mt<1)return;SAVE.gp=1;save();const s=/054c|sony|dualsense|dualshock|playstation/i.test(g.id),[A,B,X,L,l,r]=s?['Cross','Circle','Square','L1','L2','R2']:['A','B','X','LB','LT','RT'];
 say('Your controller',`${r} fires, ${X} is a missile, ${B} boosts, hold ${A} to drift. ${L} is your big move and ${l} your skill`,7)}
// the menu that's in front, or null when you're flying or walking about
function padBox(){const on=i=>{const e=$(i);return e&&!e.classList.contains('off')&&e.getClientRects().length?e:null};for(const i of['pk','ph','pz'])if(on(i))return[on(i)];if(LDF||RGF||G.go||G.mode=='play'||WALK&&!WALK.menu)return null;const L=['hg','hm','card','nav'].map(on).filter(Boolean);return L.length?L:null}
function padMenu(box,g,b,h,dt){const at=document.activeElement,L=box.flatMap(e=>[...e.querySelectorAll('button,input,a[href]')]).filter(e=>!e.disabled&&e.getClientRects().length&&getComputedStyle(e).visibility!='hidden'),X=g.axes[0]||0,Y=g.axes[1]||0,far=Math.max(Math.abs(X),Math.abs(Y))>.55,side=Math.abs(X)>Math.abs(Y);
 const d=b[12]||far&&!side&&Y<0?'u':b[13]||far&&!side&&Y>0?'d':b[14]||far&&side&&X<0?'l':b[15]||far&&side&&X>0?'r':'';
 const go=e=>{document.body.classList.add('gp');e.focus({preventScroll:true});e.scrollIntoView({block:'nearest',inline:'nearest'})};
 if(d!=PDS.dir){PDS.dir=d;PDS.rep=0}else PDS.rep-=dt;
 if(d&&PDS.rep<=0){PDS.rep=PDS.rep<0?.12:.38;if(!L.includes(at)){if(L[0])go(L[0])}else if(at.type=='range'&&(d=='l'||d=='r')){at.value=+at.value+(d=='r'?1:-1)*(at.max-at.min)/20;at.dispatchEvent(new Event('input',{bubbles:true}))}
  else{const r=at.getBoundingClientRect(),v=d=='u'||d=='d',s=d=='u'||d=='l'?-1:1,mid=q=>v?[(q.top+q.bottom)/2,(q.left+q.right)/2,q.left,q.right]:[(q.left+q.right)/2,(q.top+q.bottom)/2,q.top,q.bottom],a=mid(r);let n=null,bs=1e9;for(const e of L){if(e==at)continue;const c=mid(e.getBoundingClientRect()),m=(c[0]-a[0])*s;if(m<4)continue;const gap=Math.max(0,c[2]-a[3],a[2]-c[3]),k=m+gap*3+Math.abs(c[1]-a[1])*.2;if(k<bs){bs=k;n=e}}if(n)go(n)}}
 if(h(0)){if(!L.includes(at)){if(L[0])go(L[0])}else{snd.init();at.click()}}else if((h(1)||h(9))&&box[0].id!='pk')document.body.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}))}
{const c=el('style');c.textContent='.gp button:focus,.gp input:focus,.gp a:focus{outline:3px solid #fff!important;outline-offset:-5px!important;filter:brightness(1.25)}';document.head.append(c);for(const k of['pointerdown','keydown'])addEventListener(k,e=>{if(e.isTrusted)document.body.classList.remove('gp')},true)}
