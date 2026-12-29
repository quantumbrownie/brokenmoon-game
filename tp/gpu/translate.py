# Turns the shaders of Long Dusk, the Hangar and Broken Moon from GLSL (WebGL) into WGSL (WebGPU), so they are only ever written once.
# python3 tp/gpu/translate.py <shaders.json from tp/gpu/dump.js or sh/gpu/dump.js> <naga program> <out.js>     naga: cargo install naga-cli
import json,re,subprocess,sys,tempfile,os
from concurrent.futures import ThreadPoolExecutor
SRC,NAGA,OUT=sys.argv[1:4]
OBJ=dict(modelMatrix='mat4',modelViewMatrix='mat4',normalMatrix='mat3')          # change with every object
CAM=dict(viewMatrix='mat4',projectionMatrix='mat4',fl_='vec4',cameraPosition='vec3')                   # change with every camera. fl_: which way up, and the size of the picture (for points)
ATT=dict(position='vec3',normal='vec3',uv='vec2',instanceMatrix='mat4',color='vec3')
SAM={'sampler2D':('texture2D','2'),'sampler3D':('texture3D','3'),'sampler2DShadow':('texture2D','s'),'samplerD':('texture2D','d'),'samplerCube':('textureCube','c')}
DEPTH={'D','SA','SB'}                                                             # pictures of depth: read one dot at a time, never blended
SIZE={'float':(4,4),'int':(4,4),'vec2':(8,8),'vec3':(12,16),'vec4':(16,16),'mat3':(48,16),'mat4':(64,16)}
def key(a):# the same sum as in gpu.js
    h=0x811c9dc5
    for c in '\x01'.join([a[0],a[1],a[2],str(a[3])]):h=((h^ord(c))*0x01000193)&0xffffffff
    return '%08x'%h
def pre(s,defs,inst):
    d=['-D%s=%s'%(k,v) for k,v in defs.items()]+(['-DUSE_INSTANCING'] if inst else [])
    s=subprocess.run(['cpp','-P','-undef','-nostdinc','-w']+d,input=s,capture_output=True,text=True,check=True).stdout
    s=re.sub(r'\bprecision\s+\w+\s+\w+\s*;','',s);return re.sub(r'\b(highp|mediump|lowp)\b','',s)
PASS_=0
def pull(s,word):# take declarations out of the text: [(name,type,count)]
    L=[]
    def f(m):
        for q in m[2].split(','):
            n=re.match(r'\s*(\w+)\s*(?:\[\s*([^\]]+)\])?',q);L.append((n[1],m[1],int(eval(n[2])) if n[2] else 0))
        return ''
    return re.sub(r'\b%s\s+(\w+)\s+([^;]+);'%word,f,s),L
LONG=44
def unroll(s):# Safari runs loops in WGSL two to three times slower than the same steps written out one after another, so every loop is written out
    keep=set()
    while True:
        m=None
        for q in re.finditer(r'\bfor\s*\(\s*int\s+(\w+)\s*=\s*(-?\d+)\s*;\s*\1\s*<\s*(\d+)\s*;\s*\1\+\+\s*\)\s*',s):
            if int(q[3])-int(q[2])<=LONG and q[0] not in keep:m=q# the last one is never outside another. The 80 in the cloud picture stay a loop: it's drawn once
        if not m:break
        i=m.end();d=0;p=0
        while True:
            c=s[i];p+=(c=='(')-(c==')');d+=(c=='{')-(c=='}');i+=1
            if not d and not p and c in ';}':break
        b=s[m.end():i]
        k=re.search(r'\bif\s*\(([^;{}]*)\)\s*(?:break|continue)\s*;',b)
        if k:b=b[:k.start()]+'if(!(%s)){'%k[1]+b[k.end():].rstrip()[:-1]+'}}'# only right where the test stays true once it is, which holds for all of ours
        if re.search(r'\b(break|continue)\b',b):keep.add(m[0]);continue
        s=s[:m.start()]+'{'+''.join('{'+re.sub(r'\b%s\b'%m[1],'(%d)'%j if j<0 else str(j),b)+'}' for j in range(int(m[2]),int(m[3])))+'}'+s[i:]
    return s
def lod0(s,w):# reads the full-size picture
    o='';i=0
    while True:
        k=s.find(w,i)
        if k<0:return o+s[i:]
        e=k+len(w);d=1
        while d:d+=(s[e]=='(')-(s[e]==')');e+=1
        o+=s[i:k]+w.replace('texture(','textureLod(',1);s=s[:e-1]+',0.)'+s[e:];i=k+len(w)
used=lambda s,n:re.search(r'\b%s\b'%n,s)
def special(s):# a function that is handed a picture becomes one function for each picture it is handed
    while True:
        m=re.search(r'\b(\w+)\s+(\w+)\s*\(\s*sampler2D\s+(\w+)\s*,',s)
        if not m:return s
        i=s.index('{',m.end());d=0;e=i
        while True:
            d+=(s[e]=='{')-(s[e]=='}');e+=1
            if not d:break
        fn=s[m.start():e];rest=s[:m.start()]+'@@'+s[e:];names=sorted(set(re.findall(r'\b%s\s*\(\s*(\w+)\s*,'%m[2],rest)));out=''
        for n in names:
            g=re.sub(r'sampler2D\s+%s\s*,'%m[3],'',fn,count=1);g=re.sub(r'\b%s\b'%m[3],n,g);out+=re.sub(r'\b%s\b'%m[2],m[2]+'_'+n,g,count=1)+'\n'
        s=re.sub(r'\b%s\s*\(\s*(\w+)\s*,'%m[2],lambda q:'%s_%s('%(m[2],q[1]),rest).replace('@@',out)
def gl3(v,f):# the newer way of writing the same things
    v=re.sub(r'\bin\s+vec\d\s+(position|normal|uv)\s*;','',v);v=re.sub(r'\bout\s+(?=(?:float|vec\d)\s+\w+\s*;)','varying ',v);v,f=[re.sub(r'\buv\b','uv__',x) for x in (v,f)]
    m=re.search(r'\bout\s+vec4\s+(\w+)\s*;',f);f=f.replace(m[0],'');f=re.sub(r'\b%s\b'%m[1],'gl_FragColor',f);return v,re.sub(r'\bin\s+(?=(?:float|vec\d)\s+\w+\s*;)','varying ',f)
def split3(v,f):# three by three tables can't travel from one stage to the next, so they go as three rows
    for n in set(re.findall(r'varying\s+mat3\s+(\w+)\s*;',v)):
        d=''.join('varying vec3 %s_%d_;'%(n,i) for i in range(3))+'mat3 %s;'%n
        v=re.sub(r'varying\s+mat3\s+%s\s*;'%n,d,v);f=re.sub(r'varying\s+mat3\s+%s\s*;'%n,d,f);k=v.rindex('}');v=v[:k]+''.join('%s_%d_=%s[%d];'%(n,i,n,i) for i in range(3))+v[k:]
        f=re.sub(r'(void\s+main\s*\(\s*(?:void)?\s*\)\s*\{)',lambda q:q[1]+'%s=mat3(%s);'%(n,','.join('%s_%d_'%(n,i) for i in range(3))),f)
    return v,f
def block(name,b,L):# one std140 block, and where each value sits in it
    o=0;R=[];D=''
    for n,t,c in L:
        z,a=SIZE[t]
        if c:z=a=max(16,a);z=max(16,(SIZE[t][0]+15)//16*16)
        o=(o+a-1)//a*a;R.append([n,t,c,o//4]);o+=z*(c or 1);D+='%s %s%s;'%(t,n,'[%d]'%c if c else '')
    return ('layout(std140,set=0,binding=%d) uniform %s{%s};\n'%(b,name,D) if L else ''),R,(o+15)//16*16
POW=''.join('%s pow_(%s a,%s b){return pow(max(a,%s(0.)),b);}\n'%(t,t,t,t) for t in('float','vec2','vec3','vec4'))
def safe(s):# a power of something below nought isn't a number, and shows as a black dot on Apple's chips. Rounding alone can get there, so it counts as nought
    return POW+re.sub(r'\bpow\s*\(','pow_(',s) if re.search(r'\bpow\s*\(',s) else s
def one(a):
    vs,fs,de,inst=a[:4];de=json.loads(de);vs=pre(vs,de,inst);fs=pre(fs,de,inst)
    if 'layout(location' not in fs and re.search(r'\bout\s+vec4\s+\w+\s*;',fs):vs,fs=gl3(vs,fs)
    two='layout(location' in fs
    vs,fs=split3(vs,fs);vs=unroll(special(vs));fs=unroll(special(fs));vs,fs=safe(vs),safe(fs);pt='gl_PointSize' in vs
    vs,at=pull(vs,'attribute');vs,vv=pull(vs,'varying');fs,fv=pull(fs,'varying');vs,u1=pull(vs,'uniform');fs,u2=pull(fs,'uniform')
    U={}
    for n,t,c in u1+u2:
        if used(vs,n) or used(fs,n):U[n]=('samplerD' if t=='sampler2D' and n in DEPTH else t,c)
    al=vs+fs;at=[x for x in {n:(n,t,c) for n,t,c in at}.values() if used(vs,x[0])]+[(n,t,0) for n,t in ATT.items() if used(vs,n) and (n!='color' or not re.search(r'\b(?:float|vec\d)\s+color\b',vs))]
    ub,UL,us=block('U_',0,[(n,t,0) for n,t in CAM.items() if n!='cameraPosition' or used(al,n)]+[(n,t,c) for n,(t,c) in U.items() if t not in SAM]);ob,OL,os_=block('O_',1,[(n,t,0) for n,t in OBJ.items() if used(al,n)])
    tx=[];td=''
    for i,(n,(t,c)) in enumerate([x for x in U.items() if x[1][0] in SAM]):
        k,m=SAM[t];sk='samplerShadow' if m=='s' else 'sampler';td+='layout(set=1,binding=%d) uniform %s %s;layout(set=1,binding=%d) uniform %s %s_s;\n'%(i*2,k,n,i*2+1,sk,n);tx.append([n,m,i*2])
        t_='sampler2D' if t=='samplerD' else t;c_=lambda s:re.sub(r'\btexture(?:2D|Cube)?\(\s*%s\s*,'%n,'texture(%s(%s,%s_s),'%(t_,n,n),re.sub(r'\btexture(?:2D|Cube)?Lod(?:EXT)?\(\s*%s\s*,'%n,'textureLod(%s(%s,%s_s),'%(t_,n,n),s));L0=lambda s:lod0(s,'texture(%s(%s,%s_s),'%(t_,n,n))
        vs=L0(c_(vs));fs=c_(fs);fs=L0(fs) if m=='d' else fs;fs=re.sub(r'\btexelFetch\(\s*%s\s*,'%n,'texelFetch(%s(%s,%s_s),'%(t_,n,n),fs)
    td_=lambda s:''.join(l+'\n' for l in td.split('\n') if l and used(s,re.search(r'(\w+);$',l)[1][:-2]))
    loc=0;A=[];ad=''
    for n,t,c in at:
        A.append([n,loc])
        if t=='mat4':ad+=''.join('layout(location=%d) in vec4 %s%d_;\n'%(loc+i,n,i) for i in range(4))+'mat4 %s;\n'%n;loc+=4
        else:ad+='layout(location=%d) in %s %s;\n'%(loc,t,n);loc+=1
    vn=[(n,t) for n,t,c in {x[0]:x for x in vv}.values()];lv={n:i for i,(n,t) in enumerate(vn)}
    H='#version 450\n';D='#define gl_PointSize ps_\n#define gl_PointCoord pc_\n' if pt else ''
    V=H+D+ub+ob+ad+''.join('layout(location=%d) out %s %s;\n'%(lv[n],t,n) for n,t in vn)
    if pt:V+='layout(location=%d) out vec2 pc_;float ps_;\n'%len(vn)
    V+=td_(vs)+re.sub(r'\bvoid\s+main\s*\(\s*(void)?\s*\)','void main_()',vs)+'\nvoid main(){'+''.join('%s=mat4(%s);'%(n,','.join(n+str(i)+'_' for i in range(4))) for n,t,c in at if t=='mat4')+'main_();'
    if pt:V+='vec2 k_=vec2(gl_VertexIndex==1||gl_VertexIndex==2||gl_VertexIndex==4?1.:0.,gl_VertexIndex==2||gl_VertexIndex==4||gl_VertexIndex==5?1.:0.);pc_=vec2(k_.x,1.-k_.y);gl_Position.xy+=(k_*2.-1.)*ps_/fl_.yz*gl_Position.w;'
    V+='gl_Position.z=(gl_Position.z+gl_Position.w)*.5;gl_Position.y*=fl_.x;}\n'
    fn=[(n,t) for n,t,c in {x[0]:x for x in fv}.values() if used(fs,n) and n in lv]
    F=H+D+ub+ob+''.join('layout(location=%d) in %s %s;\n'%(lv[n],t,n) for n,t in fn)+('layout(location=%d) in vec2 pc_;\n'%len(vn) if pt else '')+('' if two else 'layout(location=0) out vec4 oC_;\n#define gl_FragColor oC_\n')+td_(fs)+fs
    W=[]
    with tempfile.TemporaryDirectory() as d:
        for s,e in((V,'vert'),(F,'frag')):
            p=os.path.join(d,'s.'+e);open(p,'w').write(s);q=subprocess.run([NAGA,'--input-kind','glsl','--shader-stage',e,p,p+'.wgsl'],capture_output=True,text=True)
            if q.returncode:return key(a),None,(q.stderr or q.stdout)[:900],s
            W.append(open(p+'.wgsl').read())
    return key(a),dict(v=W[0],f=W[1],u=UL,us=us,o=OL,os=os_,t=tx,a=A,p=int(pt)),None,None
if __name__=='__main__':
    L=json.load(open(SRC));R={};bad=0
    with ThreadPoolExecutor(4) as ex:
        for k,r,e,s in ex.map(one,L):
            if e:
                bad+=1;print(k,e);open('/tmp/bad_%s.glsl'%k,'w').write(s)
            else:
                for q in 'vf':r[q]=re.sub(r'\n\s*','\n',r[q])
                r['f']='diagnostic(off,derivative_uniformity);\n'+r['f'];R[k]=r
    open(OUT,'w').write('window.GPUSH='+json.dumps(R,separators=(',',':'),sort_keys=True)+';');print(len(R),'shaders,',os.path.getsize(OUT)//1024,'KB');sys.exit(bad>0)
