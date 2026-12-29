v=open('../rf/src.html').read();h=open('../am/head.html').read()
def cut(a,b):i=v.index(a);return v[i:v.index(b,i)]
def rr(s,a,b):
    assert a in s,a
    return s.replace(a,b)
h=h[:h.index("{\n",h.rindex("<script>"))+2]
for a,b in (("<title>Airmail</title>","<title>Broken Moon</title>"),("A 3D dogfighting game over volumetric clouds. Fly a mail plane with two wingmen against a gang of raiders, lock missiles, flip out of trouble, hide in clouds, duel an ace and bring down a giant airship. Touch, mouse or keyboard.","A 3D space dogfighting game around a shattered moon. Cut your engines to drift and shoot backwards, guard a convoy, fly inside the moon, duel twin aces and take down a dreadnought. Touch, mouse or keyboard."),("Oswald:wght@400;600","Barlow+Condensed:wght@500;700"),("'Oswald'","'Barlow Condensed'"),("--r:#e8412f;--c:#fff3dc","--r:#ff3a50;--c:#eaf4ff"),("#1a2230","#04060c"),(">Airmail</h1><div class=\"st\"></div>",">Broken<br>Moon</h1>"),("Raiders are picking off mail planes above the clouds. You and two friends are going to deliver this one anyway.","Raiders have moved into the wreck of a moon. Out here you can cut your engines, spin around and keep shooting."),("Take off","Launch"),(">Flip<",">Drift<"),("#1c1a18","#07131f"),("#0d1622b8","#0a1524b8"),("#fff3dc88","#eaf4ff77"),("clamp(56px,20vw,170px)","clamp(64px,20vw,160px)"),("#0a0d14","#000"),("clamp(30px,8vw,54px)","clamp(32px,9vw,58px)")):h=rr(h,a,b)
pre=v[v.index("const $=i=>"):v.index("// ---------------- planet, rings, stars")]
hull=cut("// ---------------- hull material and model kit","// ---------------- your ship")
hull=rr(hull,"rk:{value:rk}","rk:{value:rk},ps:{value:ps}");hull=rr(hull,"hull=(rk=0)=>","hull=(rk=0,ps=1)=>");hull=rr(hull,"uniform float tm,rk,rd;","uniform float tm,rk,rd,ps;");hull=rr(hull,"vec2 q=u*vec2(3.1,2.3);","vec2 q=u*vec2(3.1,2.3)*ps*.5;")
hull=rr(hull,"Lc[i]*Lp[i].w/(2.+d2*.35);}","Lc[i]*Lp[i].w/(2.+d2*.012);}\n {float d=length(w);k+=(al*max(dot(N,-w/d)+.2,0.)+fr*.4)*vec3(3.4,.95,.2)*exp(-d/150.)*2.;}")
pl=cut("const plumeM=","const plumes=[]")
pl=rr(pl,'*a*k*1.6,1.)','*a*k*.62,1.)')#PLUME
hull=rr(hull,'exp(-d/150.)*2.;}','exp(-d/170.)*.8;}')
ps=cut("const cv=$('g')","let VW=1,VH=1,Q=1;const cp")
ps=rr(ps,"uniform vec4 K[4];","uniform vec4 K[4];uniform vec2 sp;uniform float fk;")
ps=rr(ps,"float r=dot(u-.5,u-.5);","if(fk>.01){vec2 s=(u-sp)*vec2(asp,1.);h+=vec3(1.,.82,.6)*fk*(.018/(abs(s.y)*26.+.05)*exp(-abs(s.x)*2.6)*.5+.05*exp(-length(s)*5.));vec2 q=(.5-sp)*vec2(asp,1.),v=(u-.5)*vec2(asp,1.);for(int i=0;i<5;i++){float g=.3+float(i)*.4;float R=.03+.035*fract(float(i)*.618);float d=length(v-q*g);h+=fk*(i==1?vec3(.3,.8,1.):i==3?vec3(1.,.5,.25):vec3(.5,.6,1.))*smoothstep(R,R*.8,d)*(.35+.65*smoothstep(0.,R,d))*.05;}}float r=dot(u-.5,u-.5);")
ps=rr(ps,"asp:{value:1},hit","sp:V2(),fk:{value:0},asp:{value:1},hit")
#GFX
pre=rr(pre,"n=256,","n=512,");pre=pre.replace("[4,8,16,32,64,128].map(lat)","[4,8,16,32,64,128,256].map(lat)").replace("k<6","k<7").replace("K=[32,64,128]","K=[64,128,256]")
i=hull.index("HF=`");j=hull.index("`;",i)
hull=hull[:i]+'''HF=LIB+`varying vec3 w,n,o,c;varying float g,F;uniform float rk,rd,ps;
void main(){vec3 N=normalize(n),V=cameraPosition-w;float t=length(V);V/=t;vec3 fx=dFdx(o),fy=dFdy(o);vec3 a=abs(normalize(cross(fx,fy)));vec2 q=(a.x>a.y&&a.x>a.z?o.zy:a.y>a.z?o.xz:o.xy)*ps;if(dot(N,V)<0.)N=-N;
 vec4 A=texture2D(HTX,q*.085),B=texture2D(HTX,q*.33+.31);float lum=dot(c,vec3(.3,.59,.11));vec2 nm=(A.xy*2.-1.)*.95+(B.xy*2.-1.)*.42;
 vec3 px=dFdx(w),py=dFdy(w);vec2 ux=dFdx(q),uy=dFdy(q);vec3 p2=cross(py,N),p1=cross(N,px);vec3 Tn=p2*ux.x+p1*uy.x,Bn=p2*ux.y+p1*uy.y;float iv=1./sqrt(max(max(dot(Tn,Tn),dot(Bn,Bn)),1e-12));vec3 M=normalize(N+(Tn*nm.x+Bn*nm.y)*iv);if(!(dot(M,M)>.5))M=N;
 float gr=texture2D(NZ,q*.09+.2).r,g2=texture2D(NZ,q*.55).g;float cav=A.a*mix(1.,B.a,.45);float mt=1.-smoothstep(.015,.16,lum);float wear=smoothstep(.60,.82,g2)*smoothstep(1.,.55,A.a+.28*gr);vec3 al=min(c,vec3(.62))*mix(.46,1.06,smoothstep(.45,.92,A.b))*mix(.78,1.,smoothstep(.5,.9,B.b))*(.55+.55*smoothstep(.12,.6,gr+.25));al=mix(al,vec3(.30,.29,.28),wear*.75*(1.-mt));mt=max(mt*.85,wear*.8);al*=.35+.65*cav;
 float ro=clamp(mix(.34,.30,mt)+(1.-A.b)*.32+(g2-.5)*.22-(gr-.5)*.15,.14,.85);if(lum<.03&&g<.1&&c.b>c.r*1.5){ro=.06;mt=0.;al=c*.6;M=N;}vec3 F0=mix(vec3(.045),al*1.7+.05,mt),df=al*(1.-mt);
 float nv=max(dot(M,V),.03),sh=dot(N,sun)>-.08?shadow(w,N):0.;vec3 k=sunC*sh*(df*max(dot(M,sun),0.)*1.0+spec(M,V,sun,F0,ro)*1.25);k+=df*amb(M,w)*1.25*(.4+.6*cav);vec3 R=reflect(-V,M);vec3 Fr=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);k+=env(R,w,ro)*Fr*(.45+.55*cav)*1.9;k+=lamps(df,M,w,V,F0,ro);
 k+=c*g*(1.+.10*sin(tm*9.+o.x*3.))*(.6+.6*B.b);k=mix(k,vec3(1.25,1.1,1.),clamp(F,0.,1.)*.42);k*=rd;gl_FragColor=vec4(k,1.);}'''+hull[j:]
ps=rr(ps,"uniform float asp,hit","uniform sampler2D X,NZ;uniform float asp,hit");ps=rr(ps,"asp:{value:1},hit","X:{value:null},NZ:{value:null},asp:{value:1},hit")
ps=rr(ps,"h+=texture2D(B,p).rgb*.085;","vec3 bl=texture2D(B,p).rgb;float di=smoothstep(.55,.95,texture2D(NZ,u*vec2(asp,1.)*.9).g*texture2D(NZ,u*vec2(asp,1.)*.35+.4).r*1.7);h+=bl*(.044+di*.05);h*=texture2D(X,vec2(.5)).r;")
i=ps.index("h=(h*(2.51*h+.03))");j=ps.index("h=pow(clamp(h,0.,1.)",i)
ps=ps[:i]+"h*=1.18;h=h*mat3(.59719,.35458,.04823,.076,.90834,.01566,.0284,.13383,.83777);h=(h*(h+.0245786)-.000090537)/(h*(.983729*h+.432951)+.238081);h=h*mat3(1.60475,-.53108,-.07367,-.10208,1.10813,-.00605,-.00327,-.07276,1.07602);"+ps[j:]
ps=rr(ps,"h=mix(h,h*h*(3.-2.*h),.28)+wh;","h=mix(h,h*h*(3.-2.*h),.18);float lu=dot(h,vec3(.3,.59,.11));h+=mix(vec3(-.006,.004,.014),vec3(.012,.003,-.012),smoothstep(.05,.8,lu))*(1.-lu);h=mix(vec3(lu),h,1.07)+wh;")
#IROCK
s=h+pre+open('gfx0.js').read()+hull+pl+"\n"+ps+"\n"+open('game.js').read().replace("const mk","const mk")
open('src.html','w').write(s);k=s.rindex('<script>')+8;open('/tmp/a.js','w').write(s[k:s.rindex('</script>')])
