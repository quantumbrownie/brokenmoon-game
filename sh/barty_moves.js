// what he does with it
window.MOVES=function(rg){
const PI2=Math.PI*2,{P0,K}=rg,sin=Math.sin,cos=Math.cos,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=(a,b,v)=>{v=cl((v-a)/(b-a),0,1);return v*v*(3-2*v)},mk=o=>Object.assign({},P0,o),wob=(t,a,b,c)=>(sin(t*a)+sin(t*b+1.3)*.7+sin(t*c+4.)*.5)/2.2;
const breathe=(p,t,k=1)=>{const b=sin(t*1.55);p.cx-=.012*b*k;p.sx-=.004*b*k;p.hx+=.010*b*k;p.laz+=.012*b*k;p.raz+=.012*b*k;p.ry+=.0012*b*k;return p};
const F={
 // weight on one hip, then the other, never quite still
 stand(t){const s=sin(t*.23)*1.7,w=cl(s,-1,1),p=mk({rx:.022*w,rr:-.035*w,ryw:.05*w,ry:-.006-.004*Math.abs(w),sz:.03*w,cz:.02*w,cy:-.05*w,rz:.004,lfw:.10,rfw:-.10,lax:.05,lex:.22,laz:.06,rax:.05,rex:.22,raz:.06,hy:.22*wob(t,.31,.53,.17),hx:.03+.05*wob(t,.27,.41,.6),hz:-.04*w});return breathe(p,t)},
 // one hand on his hip, chin up
 pose(t){const p=mk({rx:-.026,rr:.05,ryw:-.16,ry:-.008,sz:-.04,cz:-.03,cy:.10,lfz:.07,lfx:.03,lfw:.32,rfw:-.12,lax:-.34,lay:.29,laz:.77,law:-1.37,lex:1.43,ley:0,lhx:.12,lhz:.45,rax:.08,raz:.05,rex:.28,hx:-.07,hy:.16+.10*wob(t,.31,.47,.2),hz:.05,cx:-.05});return breathe(p,t,1.2)},
 walk(t,o){const f=o.ph,S=.40,st=.61,p=mk({});for(const[a,q]of[['l',0],['r',.5]]){const u=(f+q)%1;let z,y=0,pt=0;if(u<st){const k=u/st;z=S*(.5-k);pt=-.30*(1-sm(0,.16,k))+.62*Math.pow(sm(.62,1,k),1.3);y=.062*(1-cos(pt))+(pt>0?.085*sin(pt):0)*1.0}else{const k=(u-st)/(1-st),e=k-sin(PI2*k)/PI2*.55;z=S*(-.5+e);y=.085*sin(.62)*(1-sm(0,.5,k))+.040*sin(Math.PI*k);pt=.62*(1-sm(0,.42,k))-.30*sm(.5,1,k)}p[a+'fz']=z+.01;p[a+'fy']=y;p[a+'fp']=pt;p[a+'fx']=(a=='l'?-1:1)*.034;p[a+'fw']=(a=='l'?1:-1)*.09}
  const a=PI2*(f-.03);p.ry=-.020-.010*cos(2*a);p.rx=.016*sin(a);p.rz=.012;p.ryw=-.13*cos(a);p.rr=.045*sin(a);p.sz=-.03*sin(a);p.cy=.20*cos(a);p.cz=-.02*sin(a);p.hy=-.07*cos(a);p.rp=.03;p.cx=-.03;p.hx=-.03;
  p.lax=.02-.42*cos(a);p.rax=.02+.42*cos(a);p.lex=.27-.17*cos(a+.3);p.rex=.27+.17*cos(a+.3);p.laz=p.raz=.09;p.vel=1;return p},
 // hands do half the talking
 talk(t){const p=F.stand(t*1.3),g=t*.55,k=g%1,w=sm(0,.22,k)*(1-sm(.72,1,k)),i=Math.floor(g)%4,b=sin(t*5.2)*.5+sin(t*3.1+1)*.5;
  if(i==0||i==2||i==3){p.rax+=.16*w;p.ray-=.45*w;p.rex+=(1.0+.14*b)*w;p.raz+=.34*w;p.raw+=.12*w;p.rey+=.75*w;p.rhz+=.3*w;p.rhx-=.3*w*(.3+b*.7)}
  if(i==1||i==2){p.lax+=.14*w;p.lay-=.45*w;p.lex+=(.95-.14*b)*w;p.laz+=.34*w;p.law+=.12*w;p.ley+=.75*w;p.lhz+=.3*w;p.lhx-=.3*w*(.3-b*.7)}
  if(i==3){p.hx-=.10*w;p.cx-=.05*w;p.raz+=.25*w}p.hx+=.045*b*w+.02;p.hz+=.05*sin(t*1.7)*w;p.hy*=.5;p.cy+=.06*sin(t*1.1)*w;p.talk=1;return p},
 // a proper stage bow
 bow(t){const a=sm(0,.75,t),b=sm(.55,1.45,t)*(1-sm(2.45,3.35,t)),e=1-sm(3.0,3.8,t),h=a*e,fl=sm(.15,.8,t)*(1-sm(.8,1.5,t));
  const p=mk({rfz:-.17*h,rfx:-.01*h,rfw:-.55*h,lfz:.05*h,lfw:.12*h,rz:-.045*h-.075*b,ry:-.018*h-.045*b,rp:.10*h+.42*b,sx:.28*b,cx:.26*b-.06*h*(1-b),hx:.22*b-.10*h*(1-b),
   rax:.45*h,ray:.08*h,raz:.06+.23*h,raw:-1.27*h,rex:.22+1.39*h,rhx:.42*h,rhz:.52*h,
   lax:.05-.10*h-.50*b+.5*fl,laz:.06+1.02*h,law:-.30*h,lex:.22+.10*h+.5*fl,ley:-.9*h,lhx:-.35*h,cy:.10*h,ryw:-.10*h,hz:.06*b});return breathe(p,t,.6)},
 // on guard with the sabre, then three cuts, and again. The poses come from barty_sabre.js
 guard(t){const{q:Q,k:L}=SABRE_BAY,n=L.length-1,c=t%L[n][0],p={swd:1};let i=0;while(i<n-1&&c>L[i+1][0])i++;const d=L[i+1][0]-L[i][0],u=(c-L[i][0])/d,u2=u*u,u3=u2*u;
  // he runs through each pose without stopping, except where he turns back
  const sl=(a,j)=>{if(j<=0||j>=n)return 0;const h=L[j][0]-L[j-1][0],g=L[j+1][0]-L[j][0],x=(L[j][1][a]-L[j-1][1][a])/h,y=(L[j+1][1][a]-L[j][1][a])/g;return x*y<=0?0:3*(h+g)/((2*g+h)/x+(g+2*h)/y)};
  Q.forEach((k,a)=>p[k]=(2*u3-3*u2+1)*L[i][1][a]+(u3-2*u2+u)*d*sl(a,i)+(3*u2-2*u3)*L[i+1][1][a]+(u3-u2)*d*sl(a,i+1));return breathe(mk(p),t,.7)}};
// habits: what people do with themselves while nobody's talking. Each is laid over standing still, comes up and goes down by itself, and lasts as long as HAB says
const env=(t,d,a=.6,b=.6)=>sm(0,a,t)*(1-sm(d-b,d,t)),lay_=(p,k,o)=>{for(const q in o)p[q]+=(o[q]-p[q])*k;return p},HAB={fold:7.5,stretch:3.6,neck:4.2,hair:2.4,nails:3.8,chin:5.5,bounce:3.2,yawn:3.0,about:4.6,tidy:4.4,lean:6.5};
Object.assign(F,{
 fold(t){const p=F.stand(t),k=env(t,HAB.fold,.7,.7);return lay_(p,k,{lax:.67,lay:-.90,laz:.43,law:-.65,lex:.96,ley:1.17,rax:.83,ray:-.46,raz:.06,raw:-1.10,rex:1.01,rey:1.16,sx:-.03,cx:-.05})},
 stretch(t){const p=F.stand(t),k=env(t,HAB.stretch,1.1,.9),b=k*(.92+.08*sin(t*5));return lay_(p,b,{lax:2.95,rax:3.0,lay:1.0,ray:1.0,laz:.95,raz:.95,lex:.30,rex:.22,sx:-.10,cx:-.20,hx:-.28,ry:.012,rp:-.03,lfp:.10,rfp:.10})},
 neck(t){const p=F.stand(t),d=HAB.neck,k=env(t,d,.6,.6),a=sm(.5,3.6,t)*PI2;lay_(p,k,{rax:2.55,ray:.85,raz:-.19,raw:-.13,rex:2.16,rey:-1.10,rhx:.2});p.hz+=.26*sin(a)*k;p.hx+=.16*(1-cos(a))*k;p.hy*=1-k;return p},
 hair(t){const p=F.stand(t),k=env(t,HAB.hair,.55,.7),s=sm(.5,1.4,t);lay_(p,k,{rax:2.44+.27*s,ray:1.17+.23*s,raz:1.27-.67*s,raw:.60,rex:1.30,rey:-.85-.26*s,rhx:.9,rhz:-.5});p.hx+=(-.05-.14*s)*k;p.hz+=.08*k;return p},
 nails(t){const p=F.stand(t),k=env(t,HAB.nails,.6,.6),s=sin(t*2.1);lay_(p,k,{rax:.62,ray:-.41,raz:.10,rex:1.12,rey:-.41+.5*s,rhx:-.1+.15*s});p.hx+=.26*k;p.hy=p.hy*(1-k)-.20*k;return p},
 chin(t){const p=F.stand(t),k=env(t,HAB.chin,.7,.7);lay_(p,k,{rax:.99,ray:-.47,raz:.01,raw:-.56,rex:1.25,rey:.52,rhx:.2,lax:.67,lay:-.90,laz:.43,law:-.65,lex:.90,ley:1.17});p.hx+=.10*k;p.hz+=.09*sin(t*.9)*k;return p},
 bounce(t){const p=F.stand(t),k=env(t,HAB.bounce,.4,.5),a=t*PI2*1.55,u=Math.max(0,sin(a)),v=Math.max(0,-sin(a));p.lfp+=.45*u*k;p.rfp+=.45*v*k;p.lfy+=.045*u*k;p.rfy+=.045*v*k;p.ry-=.012*k*(1-cos(2*a))*.5;p.rx+=.014*sin(a)*k;lay_(p,k,{lex:1.05+.25*sin(a),rex:1.05-.25*sin(a),lax:.10-.18*sin(a),rax:.10+.18*sin(a),laz:.16,raz:.16});p.hz+=.05*sin(a*.5)*k;return p},
 yawn(t){const p=F.stand(t),k=env(t,HAB.yawn,.8,.8);lay_(p,k,{rax:1.08,ray:-.28,raz:.11,raw:-.10,rex:1.30,rey:-1.19,rhx:.2,cx:-.12});p.hx-=.20*k;p.hz+=.05*k;p.shut=sm(.3,.7,k);p.wide=sm(.4,.9,k);return p},
 about(t){const p=F.stand(t),k=env(t,HAB.about,.5,.6),a=sin((t-.2)*1.5);p.hy=p.hy*(1-k)+.62*a*k;p.cy+=.22*a*k;p.ryw+=.08*a*k;p.hx-=.06*k;return p},
 // behind a counter: moving things about on it, and leaning on both hands
 tidy(t){const p=F.stand(t),k=env(t,HAB.tidy,.5,.6),a=sin(t*2.4),b=sin(t*2.4+1.9);lay_(p,k,{lax:.95+.18*a,lay:-.10+.35*b,laz:.16,lex:.55-.25*a,rax:.95+.18*b,ray:-.10-.35*a,raz:.16,rex:.55-.25*b,sx:.10,cx:.10});p.cy+=.12*a*k;p.hx+=.22*k;p.hy=p.hy*(1-k)+.16*b*k;return p},
 lean(t){const p=F.stand(t),k=env(t,HAB.lean,.7,.7);return lay_(p,k,{lax:.62,lay:0,laz:.30,lex:.10,lhx:.8,rax:.62,ray:0,raz:.30,rex:.10,rhx:.8,rp:.12,sx:.12,cx:.06,hx:-.16,rz:-.03})}});
const DUR={bow:3.9,...HAB};
function actor(){const cur=mk({}),s={m:'stand',t:0,ph:0,from:mk({}),b:1,sp:0,T:0,look:null,nb:2.2,bl:0,last:mk({})};
 const go=m=>{if(m==s.m&&m!='bow')return;s.from=Object.assign({},s.last);s.b=0;s.m=m;s.t=0;if(m=='walk')s.ph=.12};
 const step=dt=>{s.T+=dt;s.t+=dt;if(s.m=='walk')s.ph=(s.ph+dt*(s.rate||.95))%1;if(DUR[s.m]&&s.t>DUR[s.m])go(s.next||'stand');
  const p=F[s.m](s.m=='bow'||s.m=='guard'||s.m=='talk'||HAB[s.m]?s.t:s.T,s);if(s.b<1){s.b=Math.min(1,s.b+dt/(s.m=='bow'?.45:.42));const k=sm(0,1,s.b);for(const q of K)p[q]=s.from[q]+(p[q]-s.from[q])*k;
   // lift the feet as they move to a new stance, so they don't slide
   if(s.m!='walk')for(const a of['l','r']){const d=Math.hypot(p[a+'fx']-s.last[a+'fx'],p[a+'fz']-s.last[a+'fz'],(p[a+'fw']-s.last[a+'fw'])*.1);if(d>.0008)p[a+'fy']+=.022*sin(Math.PI*s.b)}}
  if(s.look){s.lk=(s.lk||0)+(cl(s.look[0],-1.05,1.05)-(s.lk||0))*(1-Math.exp(-dt*5));s.lp=(s.lp||0)+(cl(s.look[1],-.4,.4)-(s.lp||0))*(1-Math.exp(-dt*5));if(HAB[s.m]&&s.m!='fold'&&s.m!='lean'&&s.m!='bounce'){p.hy+=s.lk*.2}else if(s.m!='guard'&&s.m!='bow'){p.hy=p.hy*.35+s.lk*.78;p.cy+=s.lk*.18;p.hx+=s.lp*.8}}
  s.nb-=dt;if(s.nb<0){s.bl=1;s.nb=Math.random()<.18?.28:2+Math.random()*3.6}if(s.bl>0)s.bl=Math.max(0,s.bl-dt/.17);p.blink=Math.max(p.shut||0,sin(Math.PI*cl(1-s.bl,0,1))*(s.bl>0?1:0));
  const tk=p.wide?p.wide*.6:p.talk?Math.max(0,sin(s.T*13.)*.6+sin(s.T*8.3+1)*.5)*(.55+.45*sin(s.T*2.1)):0;s.mo=(s.mo||0)+(Math.min(1,tk*1.6)-(s.mo||0))*(1-Math.exp(-dt*22));p.mouth=s.mo;
  Object.assign(s.last,p);return p};
 return{s,go,step}}
return{F,DUR,HAB,actor}};
