const XP=(()=>{const LB=`#version 300 es
precision highp float;precision highp sampler3D;in vec2 uv;out vec4 O;uniform sampler3D N3;uniform vec3 ro,cr,cu,cf,S1,C1,S2,C2;uniform float R1,R2,tm,th,asp,bg;uniform vec2 off;float PX;vec3 L;
#define sat(x) clamp(x,0.,1.)
vec4 vn(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);return texture(N3,(i+f+.5)/64.);}
vec4 fb(vec3 p,float s,int o){vec4 r=vec4(0.);float a=.5,n=0.;p*=s;s*=PX;for(int i=0;i<o;i++){float w=sat(1.7-s*1.1);r+=a*mix(vec4(.5),vn(p),w);n+=a;p=vec3(p.z*.8+p.x*.6,p.y,p.z*.6-p.x*.8)*2.03+vec3(7.1,3.7,11.3);p.yz=vec2(p.y*.9-p.z*.436,p.z*.9+p.y*.436);s*=2.03;a*=.52;}return r/n;}
float rd4(vec3 p,float s,int o){float r=0.,a=.5,n=0.;p*=s;s*=PX;for(int i=0;i<o;i++){float w=sat(1.7-s*1.1);r+=a*mix(.6,1.-abs(vn(p).x*2.-1.),w);n+=a;p=vec3(p.z*.8+p.x*.6,p.y,p.z*.6-p.x*.8)*2.07+vec3(3.1,9.7,1.3);s*=2.07;a*=.5;}return r/n;}
vec2 cell(vec3 p){vec3 i=floor(p),f=p-i;float a=9.,b=9.;for(int z=-1;z<2;z++)for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec3 g=vec3(x,y,z);vec3 o=texelFetch(N3,(ivec3(i+g)&63),0).xyz;vec3 d=g+o-f;float q=dot(d,d);if(q<a){b=a;a=q;}else if(q<b)b=q;}return sqrt(vec2(a,b));}
float AN(vec3 a,vec3 b){return atan(length(cross(a,b)),dot(a,b));}
float h1(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
vec3 rY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);}
vec3 heat(float T){vec3 e=exp(-14388./vec3(.66,.53,.43)*(1./max(T,300.)-1./4300.)*.70);return e*vec3(1.,.70,.40)*7.;}
vec3 gas(vec3 p,float bn,float tb,float sh,out vec4 D){vec3 o=vec3(0.);D=vec4(0.);for(int k=0;k<2;k++){float ph=fract(tm/46.+.5*float(k)),w=1.-abs(2.*ph-1.);float u=(vn(vec3(p.y*bn*.55,2.3,8.1)).y-.5)*sh*(ph-.5);vec3 q=rY(p,u);vec3 z=vec3(1.,2.6,1.);vec4 a=fb(q*z+float(k)*.0,1.7,4);q+=(a.xyz-.5)*vec3(.34,.055,.34)*tb;a=fb(q*z,4.6,4);q+=(a.yzx-.5)*vec3(.16,.040,.16)*tb;a=fb(q*vec3(1.,3.2,1.),11.,4);q+=(a.zxy-.5)*vec3(.05,.016,.05)*tb;float b=vn(vec3(q.y*bn,1.7,4.2)).x*.6+vn(vec3(q.y*bn*2.3,6.7,1.2)).y*.28+vn(vec3(q.y*bn*6.,3.7,5.2)).z*.12;vec4 d=fb(q*vec3(1.,5.,1.),9.,4);o+=w*vec3(b,d.x,a.w);D+=w*d;}return o;}
vec3 bump(vec3 n,vec3 p,float h0,float hx,float hy,vec3 a,vec3 b,float e,float k){return normalize(n-(a*(hx-h0)+b*(hy-h0))/e*k);}
`;
const TAIL=`
vec3 sky(vec3 v){vec3 c=vec3(.0011,.0014,.0024);for(int k=0;k<2;k++){float S=k==0?150.:62.;vec3 q=v*S,i=floor(q);float h=h1(i+float(k)*17.);vec3 f=fract(q)-.5-(vec3(h1(i+3.),h1(i+7.),h1(i+11.))-.5)*.6;float m=step(k==0?.95:.982,h)*(1.-smoothstep(0.,k==0?.12:.065,length(f)));float b=fract(h*717.);c+=mix(vec3(1.,.74,.52),vec3(.62,.79,1.),fract(h*91.))*m*b*b*(k==0?1.1:4.);}float s=PX;PX=.0015;float g=dot(v,normalize(vec3(.3,.78,.55)));vec4 a=fb(v,2.1,5);vec4 b=fb(v+a.xyz*.35,4.6,5);float bd=exp(-g*g*8.);c+=bd*vec3(.026,.029,.044)*smoothstep(.32,.8,a.x)*(1.-.8*smoothstep(.45,.65,b.y)*exp(-g*g*30.))+vec3(.03,.012,.009)*bd*pow(b.z,3.);PX=s;return c;}
vec3 star(vec3 rd,vec3 S,float R,vec3 C,inout float cov){vec3 d=S-ro;float D=length(d);vec3 c=d/D;float mu=dot(rd,c),sa=R/D;float sn=length(cross(rd,c));float ang=atan(sn,mu),as=asin(min(sa,.99));vec3 k=vec3(0.);float z=ang/max(as,1e-5);
 float mn=th*.0022;float eff=max(as,mn);
 if(as>mn*3.&&z<1.){float ct=sqrt(max(0.,1.-z*z));vec3 h=normalize(rd*(D*mu-sqrt(max(0.,R*R-D*D*sn*sn)))-d);
#ifdef OBL
 h.y*=1.15;
#endif
 float s=PX;PX=th*.0022*D/R/max(ct,.15);vec4 g=fb(h+tm*.0006,13.,4),w=fb(h-tm*.0004,3.,4);float gr=g.x*.7+rd4(h+tm*.0007,34.,2)*.3;PX=s;float t=.62+.55*gr;float sp=smoothstep(.30,.24,w.y)*SPOT;t*=1.-.65*sp;
#ifdef OBL
 t*=.72+.5*abs(h.y);
#endif
 float ld=.34+.66*ct;vec3 cc=pow(max(C,.02),vec3(1.+.55*(1.-ct)+.5*(1.-t)));k=pow(cc,vec3(1.35))*t*t*ld*7.5;cov=smoothstep(1.,1.-.01/max(as,.01)*.3,z);k*=cov;}
 else if(as<=mn*3.){cov=smoothstep(1.25,.75,ang/eff);k=C*cov*min(14.,14.*(as*as)/(mn*mn)+3.5);}
 float x=max(ang-as,0.);k+=C*(exp(-x/(as*.10+.004))*.13+exp(-x/(as*.5+.03))*.05+.010*exp(-x/.35))*(1.-cov*.9)*GLOW;
#if defined(PROM)
 if(z>.96&&z<1.35){vec3 q=normalize(rd-c*mu);float s=PX;PX=.01;float f=fb(q*1.,9.,4).x*.6+fb(q+vec3(0.,0.,z*.6-tm*.004),16.,3).y*.4;PX=s;k+=C*vec3(1.,.45,.35)*pow(sat(f*1.5-.45),2.)*1.1*exp(-(z-1.)*20.)*step(1.,z);}
#endif
 return k;}
void main(){vec2 e=(uv*2.-1.-off)*vec2(asp,1.)*th;vec3 rd=normalize(cf+cr*e.x+cu*e.y);float pw=th*2./RESY;vec3 col=vec3(0.);
#ifdef CUSTOM
 PX=pw;L=normalize(S1);col=scene(rd);
#else
 vec3 q0=ro/SHP,qd=rd/SHP;float A=dot(qd,qd),B=dot(q0,qd),Cc=dot(q0,q0)-1.,D=B*B-A*Cc;float t=-1.;if(D>0.)t=(-B-sqrt(D))/A;
 float dd=length(ro);float b2=length(cross(ro,rd));float edge=smoothstep(1.+pw*dd*1.2,1.-pw*dd*.3,sqrt(max(0.,1.+(-D/A)/1.)));
 float cov=0.;vec3 back=vec3(0.);
 if(t<0.||edge<.999){
#ifdef TWO
  
#endif
#ifdef EXTRA
  back+=extra(rd,-1.);
#endif
 }
 col=back;
 if(t>0.){vec3 p=ro+rd*t;vec3 n=normalize(p/(SHP*SHP));L=normalize(S1-p);float nv=max(dot(n,-rd),0.);PX=pw*t/max(nv,.12);vec3 al,em=vec3(0.),N=n;float gl=0.,wr=WRAP;surf(p/SHP,n,N,al,em,gl);float a1=asin(min(R1/length(S1-p),.99));float nl=dot(n,L);float sf=max(a1*.8,.03)+wr;float vis=smoothstep(-sf,sf*.9,nl);float df=max(dot(N,L)+wr*.4,0.)/(1.+wr*.4);vec3 I=mix(C1,vec3(dot(C1,vec3(.34))),.68)*2.25;vec3 k=al*I*mix(max(nl+sf*.4,0.),df,.86)*vis;
  if(gl>0.){vec3 H=normalize(L-rd);float s=pow(max(dot(N,H),0.),mix(30.,900.,gl*gl));k+=I*s*vis*gl*(.05+.95*pow(1.-max(dot(H,L),0.),5.))*mix(2.,16.,gl);}
#ifdef TWO
  {vec3 l=normalize(S2-p);k+=al*C2*.5*max(dot(N,l),0.)*smoothstep(-.03,.03,dot(n,l));}
#endif
  k+=em;k*=mix(1.,LIMB,pow(1.-nv,3.));col=mix(back,k,edge);}
#ifdef AH
 {float Ra=1.+AH*7.;float b=dot(ro,rd),c=dot(ro,ro)-Ra*Ra,d=b*b-c;if(d>0.){d=sqrt(d);float a=max(-b-d,0.),z=t>0.?t:-b+d;if(z>a){float st=(z-a)/12.;vec3 T=vec3(1.),J=vec3(0.);float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));float g=dot(rd,normalize(S1));for(int i=0;i<12;i++){vec3 p=ro+rd*(a+st*(float(i)+j));float r=length(p),dn=exp(-max(r-1.,0.)/AH)*AD;if(r<1.)dn=AD;float mu=dot(p/r,normalize(S1));float li=smoothstep(-.28-AH*2.,.30,mu);vec3 tint=mix(ASUN,vec3(1.),smoothstep(-.12,.35,mu));vec3 ex=exp(-dn*st*(ACOL*.6+.4)*AEX);float ph=.55+.35*g*g+1.6*pow(max(g,0.),18.);J+=T*(1.-ex)*ACOL*mix(C1,vec3(dot(C1,vec3(.34))),.68)*tint*li*ph*1.55;T*=ex;}col=col*T+J;}}}
#endif
#ifdef EXTRA
 col+=extra(rd,t>0.?t:60.)*(t>0.?1.:0.);
#endif
#endif
 O=vec4(max(col,0.),1.);}`;
const DEF={SPOT:'0.',GLOW:'1.',SHP:'vec3(1.)',WRAP:'0.',LIMB:'1.'};
const SH={
prox:[{SPOT:'1.',AH:'.012',AD:'7.',ACOL:'vec3(.62,.50,.46)',AEX:'1.',ASUN:'vec3(1.,.4,.2)',EXTRA:1},`
float hg(vec3 p){vec4 w=fb(p,1.6,4);float h=fb(p+w.yzw*.35,2.4,7).x;h+=.30*(rd4(p+w.xyz*.2,3.4,6)-.6);vec2 c=cell(p*5.+w.xyz);float r=c.x/.55;h+=.05*(smoothstep(1.,.8,r)*(r*r-1.)+.5*exp(-pow((r-1.)/.12,2.)));vec2 c2=cell(p*14.);r=c2.x/.42;h+=.018*(smoothstep(1.,.8,r)*(r*r-1.)+.5*exp(-pow((r-1.)/.14,2.)));return h;}
void surf(vec3 p,vec3 n,inout vec3 N,out vec3 al,inout vec3 em,inout float gl){vec3 a=normalize(cross(n,vec3(.1,1.,.2))),b=cross(n,a);float e=max(PX*1.3,.0016),h=hg(p);N=bump(n,p,h,hg(p+a*e),hg(p+b*e),a,b,e,.21);vec4 w=fb(p,3.1,5);al=mix(vec3(.12,.060,.046),vec3(.44,.235,.15),smoothstep(.36,.62,h));al=mix(al,vec3(.50,.36,.27),smoothstep(.5,.66,w.y)*.6);al=mix(al,vec3(.07,.05,.055),smoothstep(.45,.36,h)*.8);float sub=dot(p,L);float ice=smoothstep(.05,-.35,sub+(w.x-.5)*.6);al=mix(al,vec3(.62,.60,.62),ice*.7*smoothstep(.3,.5,h));
vec4 c=fb(p*vec3(1.,1.8,1.)+fb(p,1.4,3).xyz*.7+tm*.0008,3.2,6);float cl=smoothstep(.55,.74,c.x);al=mix(al,vec3(.66,.58,.54),cl*.75);N=normalize(mix(N,n,cl*.7));
float la=abs(p.y),bd=la+(fb(p,4.,3).x-.5)*.12;float au=exp(-pow((bd-.80)/.035,2.));float ry=pow(fb(vec3(atan(p.z,p.x)*3.,la*2.,tm*.05),3.,3).y,2.)*3.;em=vec3(.10,.85,.42)*au*ry*smoothstep(.15,-.25,sub)*.35*(.4+FLR)+vec3(.8,.12,.35)*exp(-pow((bd-.86)/.035,2.))*ry*.12*smoothstep(.15,-.25,sub);}
vec3 extra(vec3 rd,float t){if(t>0.)return vec3(0.);vec3 d=normalize(S1-ro);float a=AN(rd,d);return vec3(.75,.82,1.)*FLR*(exp(-a/.012)*2.2+exp(-a/.07)*.18);}`],
cnc:[{AH:'.018',AD:'3.2',ACOL:'vec3(.95,.52,.26)',AEX:'1.',ASUN:'vec3(1.,.4,.15)',PROM:1},`
float mg(vec3 p,out vec2 c,out vec4 w){w=fb(p+vec3(0.,tm*.0012,0.),2.1,5);vec3 q=p*4.2+(w.xyz-.5)*2.6+vec3(0.,0.,tm*.006);c=cell(q);return c.y-c.x;}
float crst(vec3 p){return fb(p,8.,5).x*.5+rd4(p,5.,5)*.5;}
void surf(vec3 p,vec3 n,inout vec3 N,out vec3 al,inout vec3 em,inout float gl){float s=dot(p,L);vec2 c;vec4 w;float g=mg(p,c,w);vec4 f=fb(p+w.xyz*.4+vec3(tm*.002,0.,0.),6.,6);vec2 c2=cell(p*15.+(f.xyz-.5)*3.);float g2=c2.y-c2.x;float hot=smoothstep(-.12,.75,s+(w.y-.5)*.5);vec3 a=normalize(cross(n,vec3(.1,1.,.2))),b=cross(n,a);float e=max(PX*1.3,.002),h=crst(p);N=bump(n,p,h,crst(p+a*e),crst(p+b*e),a,b,e,.10);al=mix(vec3(.035,.030,.032),vec3(.105,.085,.075),h);
float wd=mix(.045,.26,hot);float ck=smoothstep(wd,wd*.12,g+(f.x-.5)*.16);float ck2=smoothstep(mix(.03,.20,hot),.0,g2+(f.y-.5)*.12);float sea=smoothstep(.38,.72,hot+(f.x-.5)*.75+(w.z-.5)*.5);float skin=smoothstep(.36,.66,f.z*.65+g2*.5);float T=mix(1500.,2150.,hot);T=mix(T*.62,T*1.05,max(ck,ck2*.72));float Ts=mix(1900.,2650.,hot)*(1.-.34*skin*(1.15-.55*hot));T=mix(T,Ts,sea);T+=(f.w-.5)*420.*max(sea,ck);em=heat(T)*1.35*vec3(1.,.85,.7);al*=(1.-sea*.7)*.75;gl=0.;}`],
hd18:[{AH:'.020',AD:'7.',ACOL:'vec3(.20,.42,1.)',AEX:'1.1',ASUN:'vec3(1.,.62,.45)',WRAP:'.05',LIMB:'.75',PROM:1},`
void surf(vec3 p,vec3 n,inout vec3 N,out vec3 al,inout vec3 em,inout float gl){vec4 D;vec3 g=gas(p,3.1,1.5,2.6,D);float b=g.x*.75+g.y*.3;vec4 st=fb(vec3(atan(p.z,p.x)*1.3-tm*.012*(1.-abs(p.y)),p.y*13.,1.),3.,5);al=mix(vec3(.006,.028,.16),vec3(.035,.15,.50),smoothstep(.36,.66,b));al=mix(al,vec3(.20,.42,.80),smoothstep(.56,.80,g.y*.6+g.z*.5)*.75);float hz=smoothstep(.57,.80,st.x*.6+g.y*.5);al=mix(al,vec3(.62,.76,.95),hz*.62*(1.-smoothstep(.75,.95,abs(p.y))));
vec3 q=p*150.+vec3(0.,0.,0.);vec3 i=floor(q);float h=h1(i);float tw=pow(max(0.,sin(tm*(1.+h*3.)+h*40.)),24.);float gs=step(.955,h)*tw*smoothstep(.34,.0,length(fract(q)-.5))*sat(1.6-PX*150.);em=vec3(.8,.92,1.)*gs*2.4*smoothstep(.0,.3,dot(p,L))*smoothstep(.45,.7,g.y+.15);em+=vec3(.20,.035,.012)*smoothstep(.1,-.6,dot(p,L)-.18*p.z)*.12*(1.-b*.6);}`],
w12:[{SHP:'vec3(1.17,.965,1.)',AH:'.022',AD:'.35',ACOL:'vec3(.80,.32,.16)',AEX:'1.',ASUN:'vec3(1.,.5,.3)',LIMB:'.5',PROM:1,EXTRA:1},`
void surf(vec3 p,vec3 n,inout vec3 N,out vec3 al,inout vec3 em,inout float gl){vec4 D;vec3 g=gas(p,2.6,1.6,2.2,D);al=vec3(.012,.013,.018)*(.6+g.x);float s=dot(p,vec3(1.,0.,0.))+.12*p.z;float T=mix(1150.,3250.,smoothstep(-.45,1.05,s+(g.x-.5)*.9+(g.y-.5)*.6));em=heat(T)*.80*pow(sat(.25+1.25*g.x),1.8);}
float dn(vec3 p){if(p.x<.6)return 0.;float x=(p.x-.75)/15.;if(x>1.05)return 0.;float zc=-5.6*x*x-.5*x,w=.20+.55*x+.9*x*x+.55*exp(-x*16.);vec2 d=vec2(p.y,p.z-zc);float r=dot(d,d)/(w*w);if(r>7.)return 0.;vec4 n=fb(vec3(p.x*.55-tm*.10,p.y*1.3,p.z*1.3-zc),1.6,3);return exp(-r*1.3)*(.55+1.1*smoothstep(.40,.70,n.x))/(1.+x*2.2)*smoothstep(0.,.03,x);}
vec3 extra(vec3 rd,float t){float m=t<0.?26.:t;float a=2.,b=min(m,30.);if(b<a)return vec3(0.);float st=(b-a)/44.,j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),s=0.;float px=PX;PX=.01;for(int i=0;i<44;i++)s+=dn(ro+rd*(a+st*(float(i)+j)));PX=px;s*=st;return vec3(1.,.42,.16)*(1.-exp(-s*.55))*1.5+vec3(.9,.7,.5)*pow(1.-exp(-s*.3),3.)*.8;}`],
j14:[{CUSTOM:1,GLOW:'1.'},`
vec3 sky(vec3 v);vec3 star(vec3 rd,vec3 S,float R,vec3 C,inout float cov);
float rg(float r,float px){float o=PX;PX=px;float a=0.;vec3 q=vec3(r,1.7,3.3);a=fb(q,9.,4).x*.55+fb(q+5.,46.,4).y*.45;float g=.10+.90*smoothstep(.38,.62,a);g*=.35+1.3*fb(vec3(r,9.,1.),2.7,3).z;for(int i=0;i<5;i++){float f=float(i);float c=.38+.23*f+.06*sin(f*7.);g*=mix(.12,1.,smoothstep(.006+.008*mod(f*1.7,1.),.016+.010*f+px,abs(r-c)));}PX=o;return g*smoothstep(.10,.16,r)*smoothstep(1.62,1.52,r)*mix(1.,.55,smoothstep(.5,1.5,r));}
vec3 scene(vec3 rd){float cv;vec3 k=sky(rd)*bg+star(rd,S1,R1,C1,cv);float t=-ro.y/rd.y;float pd=length(cross(ro,rd));vec3 gl=vec3(1.,.42,.20)*(exp(-pd*pd*60000.)*9.+exp(-pd*34.)*.55+exp(-pd*8.)*.07);bool fr=t<-dot(ro,rd);if(!fr||t<0.)k+=gl;if(t>0.){vec3 p=ro+rd*t;float r=length(p.xz);if(r<1.66){float px=PX*t/max(abs(rd.y),.04)*.8;float ph=atan(p.z,p.x);float d=rg(r,px);float o=PX;PX=px;vec4 n=fb(vec3(p.xz*1.,3.),6.,5);float cl=fb(vec3(r*30.,rY(p,.0).xz*2.),1.5,4).x;PX=o;d*=.62+.6*cl;float ta=d*2.3/max(abs(rd.y),.12);float al=1.-exp(-ta*.62);float g=dot(rd,normalize(S1));float side=ro.y*S1.y>0.?1.:.42;vec3 c=mix(vec3(.60,.43,.33),vec3(.70,.68,.66),smoothstep(.35,1.3,r+.4*(n.x-.5)));c=mix(c,vec3(.52,.30,.22),smoothstep(.55,.75,vn(vec3(r*13.,2.,2.)).x)*.6);vec3 li=c*C1*(side*.80+1.5*pow(max(g,0.),9.)+.10);li+=vec3(1.,.40,.17)*c*.030/(r*r+.02);k=k*(1.-al)+li*al;}}if(fr&&t>=0.)k+=gl;return k;}`]};
const frag=id=>{const[d,b]=SH[id];const D={...DEF,...d};let h='';for(const k in D)h+=`#define ${k} ${D[k]===1?'':D[k]}\n`;return LB+'uniform float FLR,PUL,RESY;\n'+h+b+TAIL};return{frag}})();
