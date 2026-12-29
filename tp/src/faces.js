// ---------- livelier faces, for all three games: eyes with depth and a glint, blinks, skin that glows where light turns to shadow, hair that shines strand by strand ----------
// Nothing here is tied to how a head was made. It only needs to know where the eyes are, so a new head needs a new line in EYES (tp/face/measure.js draws the pictures to read it from).
// m: his mouth, for talking: middle x y, how much higher its ends are, and half the width that opens (Barty has his own in HEAD_).
// All in thousandths of a model unit. For each eye, his right one (on the left as you face him) first: outer corner x y, inner corner x y, top and bottom of the opening, iris x y and size, how far forward the outer corner, iris and inner corner are.
// lid and hair: colours, as painted. brow: hair starts above this in front. own: he has painted blinks of his own (HEAD_)
const EYES={
barty:{e:[[-34,1052.5,-11,1048.2,1052.6,1047.4,-22.3,1051.2,5.3,47.8,51.8,49.1],[33,1052.5,9.5,1048.2,1052.6,1047.3,20.6,1051,5.3,44.9,51.7,50.5]],lid:[.93,.80,.71],hair:[.66,.68,.72],brow:1066,own:1},
moss:{m:[0,1003.4,1.3,11.5],e:[[-29.5,1048.7,-10.5,1047.2,1051.6,1045.4,-20,1049.5,3.8,44,50.2,48.8],[30.5,1048.5,11.5,1047.2,1051.8,1044.8,20.5,1050,3.8,43.4,50.2,48.4]],lid:[.80,.60,.49],hair:[.13,.27,.24],brow:1064},
teo:{m:[-.5,1001.6,.6,11],e:[[-30.5,1044,-13,1041.2,1045.6,1039.5,-23,1043.4,3.2,30.4,37.7,35.4],[28.5,1044.4,11,1041.4,1045.8,1039.3,19.5,1043.8,3.2,31.7,37.7,35.1]],lid:[.70,.51,.38],hair:[.16,.14,.14],brow:1056},
jun:{m:[0,999.1,-1,10.5],e:[[-30,1045.3,-11,1042.8,1045.7,1040.3,-20.5,1044.3,4.4,32.3,37.7,41.3],[32.5,1045.3,13,1043,1045.9,1040.1,22.5,1044.3,4.4,24.8,36.2,41.1]],lid:[.86,.71,.61],hair:[.13,.13,.16],brow:1056},
ishaan:{m:[0,1004,.2,11],e:[[-31,1048.7,-10,1047.5,1050.5,1046.2,-19.5,1048.9,3.9,35.9,31.2,41.3],[30.5,1049,10,1047.5,1050.6,1046.1,20,1048.9,3.9,35.5,31.1,41.1]],lid:[.66,.46,.33],hair:[.17,.14,.13],brow:1059},
odell:{m:[-.5,1004.9,.8,15],e:[[-33,1057.6,-13,1056.6,1059,1054.6,-24,1057,3,68.5,70.2,69.4],[32.5,1057.4,12,1056.6,1059,1054.6,21.5,1057,3,67.6,69.8,68.8]],lid:[.34,.19,.13],hair:[.62,.62,.65],brow:1078}};
const FACEON={value:1};// 1 on, 0 off, to compare
const eyeU=(T,id)=>{const E=EYES[id],v=[];if(!E)return{fx:{value:0},ey:{value:Array.from({length:7},()=>new T.Vector4())},lid:{value:new T.Vector3()},hr:{value:new T.Vector4()},mth:{value:new T.Vector4()}};
 for(const e of E.e){const k=e.map(x=>x/1000);v.push(new T.Vector4(k[0],k[1],k[2],k[3]),new T.Vector4(k[4],k[5],k[6],k[7]),new T.Vector4(k[8],k[9],k[10],k[11]))}v.push(new T.Vector4(E.brow/1000,E.own?0:1,0,0));
 return{fx:FACEON,ey:{value:v},lid:{value:new T.Vector3(...E.lid)},mth:{value:new T.Vector4(...(E.m||[0,0,0,0]).map(x=>x/1000))},hr:{value:new T.Vector4(...E.hair,.30*E.hair[0]+.59*E.hair[1]+.11*E.hair[2])}}};
// in the vertex shader: which way hair runs here, away from the crown and down, and which way the face points. V is what turns a direction in the model into the space the light is worked out in
const FXV=V=>`fw=${V('vec3(0.,0.,1.)')};{vec3 d=position-vec3(0.,1.128,.0);d=normalize(vec3(d.x,d.y-.045,d.z)+1e-5);d-=normal*dot(d,normal);fh=${V('d/(length(d)+1e-4)')};}`;
const FXG=`uniform float fx;uniform vec4 ey[7],hr,mth;uniform vec3 lid;varying vec3 fw,fh;
float skinM(vec3 c){float s=(c.r-c.b)/(c.r+.02),g=(c.r-c.g)/(c.r-c.b+.02);return smoothstep(.10,.18,s)*smoothstep(.78,.62,s)*smoothstep(.22,.34,g)*smoothstep(.86,.72,g)*smoothstep(.12,.24,c.r);}
float hairM(vec3 c,vec3 p){if(p.y<1.)return 0.;float l=dot(c,vec3(.30,.59,.11)),k=length(c-hr.rgb*l/hr.w)/(l+.12);float f=(1.-smoothstep(.036,.044,abs(p.x)))*(1.-smoothstep(ey[6].x-.003,ey[6].x+.003,p.y))*smoothstep(ey[2].y-.012,ey[2].y-.004,p.z)*(1.-smoothstep(ey[2].z+.007,ey[2].z+.010,p.z));return(1.-smoothstep(.16,.34,k))*(hr.w<.4?1.-smoothstep(.42,.62,l):smoothstep(.22,.36,l)*smoothstep(.10,.03,c.r-c.b))*(1.-f);}
// strands: the shine sits where hair bends across the light, and slides a little from one strand to the next
float hairS(vec3 c,vec3 p,vec3 N,vec3 H){float a=atan(p.x,p.z+.02),l=dot(c,vec3(.30,.59,.11));float s=sin(a*83.+p.y*60.)*.45+sin(a*191.-p.y*110.)*.33+sin(a*397.+p.y*50.)*.22;vec3 t=normalize(fh+N*(s*.065+clamp(l-hr.w,-.2,.2)*.35+.05));float d=dot(t,H);return pow(max(1.-d*d,0.),60.)*(.62+.38*s)*smoothstep(-.1,.4,dot(N,H));}
// one eye. L is where the light comes from as seen in the same space as fw, r and u are right and up there
vec3 eye1(vec3 c,vec3 p,vec4 a,vec4 b,vec4 d,float bl,vec2 o){float s=(p.x-a.x)/(a.z-a.x);if(s<-.03||s>1.03)return c;float s1=clamp(s,0.,1.),m=mix(a.y,a.w,s1),md=(a.y+a.w)*.5,w=1.-pow(abs(2.*s1-1.),2.3),up=m+(b.x-md)*w,lo=m-(md-b.y)*w,z=s1<.5?mix(d.y,d.z,s1*2.):mix(d.z,d.w,s1*2.-1.);if(abs(p.z-z)>.0085)return c;
 float y=p.y,in_=smoothstep(lo-.0002,lo+.0003,y)*smoothstep(up+.0002,up-.0003,y);vec2 q=(p.xy-b.zw)/d.x;float R=length(q),I=smoothstep(1.06,.90,R)*in_;
 // the ball of the eye: shaded under the lid and towards the corners, a dark rim on the iris, and light gathering on the far side of it
 vec3 k=c*mix(1.,.60,smoothstep(.0026,.0,up-y)*.9);k*=mix(1.,.82,smoothstep(.55,1.,abs(2.*s1-1.)));k*=1.-.40*smoothstep(.62,1.,R)*I;k+=c*I*smoothstep(.15,.85,R)*max(dot(q,-normalize(o+vec2(-.05,.08))),0.)*1.15;c=mix(c,k,in_);
 // the glint moves with the light and with where you stand, as it would on a wet ball
 float g=smoothstep(1.15,.75,length(q-o*.62)/.27)+smoothstep(1.2,.6,length(q+o*.55)/.15)*.45;c=mix(c,vec3(1.18,1.16,1.12),clamp(g,0.,1.)*smoothstep(lo,lo+.0006,y)*smoothstep(up+.0006,up-.0002,y));
 // the lid comes down over all that, lashes along its edge
 if(bl>.01){float e=mix(up+.0004,lo+.0003,bl),v=smoothstep(.0,.25,bl)*smoothstep(0.,.05,s)*smoothstep(1.,.95,s);vec3 l=lid*(1.-.13*smoothstep(e+.0045,e,y))*(1.+.05*smoothstep(.0,.6,w));c=mix(c,l,v*smoothstep(e-.0002,e+.0002,y)*smoothstep(up+.0036,up+.0014,y));float t=mix(.0005,.0010,smoothstep(1.,.2,s1))*smoothstep(-.03,.10,s)*smoothstep(1.03,.90,s);c=mix(c,vec3(.07,.045,.06),v*smoothstep(t+.0004,t,abs(y-e)));}
 return c;}
// lips part as he talks. The top one stays where it's painted, the gap opens below it: teeth (not for a wide mouth, whose teeth are painted already), then dark, then a little tongue, with a soft edge for the lower lip
vec3 lips(vec3 c,vec3 p){if(mo<.02||mth.w<.001||p.z<.02)return c;float s=(p.x-mth.x)/(mth.w*(.86+.14*mo));if(abs(s)>1.)return c;float t=mth.y+mth.z*s*s,h=.0066*mo*pow(1.-s*s,.6),d=(t-p.y)/max(h,1e-5);float in_=smoothstep(-.0003,.0002,t-p.y)*smoothstep(-.0002,.0004,h-(t-p.y))*smoothstep(.0004,.0014,h);vec3 k=mix(vec3(.20,.06,.08),vec3(.58,.24,.24),smoothstep(.55,.95,d));k=mix(k,vec3(.90,.87,.84),(1.-smoothstep(.26,.34,d))*smoothstep(.0018,.0034,h)*step(mth.w,.013));c=mix(c,c*vec3(.80,.62,.62),smoothstep(h+.0026,h+.0008,t-p.y)*step(t-h,p.y+.003)*step(p.y,t-h)*smoothstep(.0004,.002,h));return mix(c,k,in_);}
vec3 eyes(vec3 c,vec3 p,vec3 H,vec3 r,vec3 u){if(p.y<1.03||p.z<.02||abs(p.x)>.037)return c;vec3 f=normalize(fw);vec2 o=vec2(dot(H-f,r),dot(H-f,u))/.9;o/=max(1.,length(o)/.95);vec3 k=p.x<0.?eye1(c,p,ey[0],ey[1],ey[2],bk*ey[6].y,o):eye1(c,p,ey[3],ey[4],ey[5],bk*ey[6].y,o);return mix(k,c,bk*(1.-ey[6].y));}
`;
// cloth for the more detailed men: a fine twill or a plain weave, seen only from close by. It isn't in their pictures: it is worked out here, so it needs no memory. CLOTH says where, for each man: tw twill, dk the same on near black, wh plain weave on white. Skin, hair, leather and metal are left alone
const CLOTH={
 barty:'k*=max(step(p.z,.03),smoothstep(.0205,.0225,distance(p.xy,vec2(.079,.887))));tw=smoothstep(.45,.62,(a-b)/max(a,.01))*step(c.g,c.b*1.35+.02);dk=1.-smoothstep(.20,.30,a);wh=smoothstep(.62,.72,b)*step(c.r,c.b+.05);',// all but his red medal
 moss:'tw=smoothstep(.03,.10,c.b-c.r)*step(c.g,c.b+.02)*step(p.y,.95);',// his dungarees
 teo:'float leg=step(.285,p.y)*step(p.y,.605)*step(abs(p.x),.125);dk=leg*(1.-smoothstep(.25,.35,a));wh=smoothstep(.55,.68,b)*step(c.r,c.b+.09)*step(abs(p.x),.075)*step(.0,p.z)*step(p.y,.95);'};// trousers and shirt; the jacket, gloves and boots are leather
const WEAVE=id=>`uniform float wv;vec3 weave(vec3 c,vec3 p,vec3 n){vec2 q=vec2(abs(n.x)>abs(n.z)?p.z:p.x,p.y)/.0021;float e=length(fwidth(p))/.0021,k=wv*(1.-smoothstep(.16,.42,e));if(k<.01)return c;float a=max(c.r,max(c.g,c.b)),b=min(c.r,min(c.g,c.b)),tw=0.,dk=0.,wh=0.;${CLOTH[id]}
float t=.62*sin(6.2832*(q.x+q.y))+.38*sin(6.2832*(q.x-q.y)*.5)*sin(6.2832*(q.x+q.y)),l=.5*(sin(6.2832*q.x)+sin(6.2832*q.y));return c*(1.+k*(tw*.13*t+wh*.022*l))+k*dk*.020*t;}`;
