from pathlib import Path
import struct,zlib
def read():
 b=zlib.decompress(Path(__file__).with_name('folds.bin').read_bytes())
 v,n,k,h=struct.unpack_from('<4I',b)
 assert (v,n,k,h)==(918,956,9,3)
 pos=list(struct.iter_unpack('<4f',b[16:16+16*v]))
 tris=list(struct.iter_unpack('<4H',b[16+16*v:16+16*v+8*n]))
 mats=list(struct.iter_unpack('<15f',b[16+16*v+8*n:]))
 assert len(mats)==h*k
 def vertex(p,i):
    m=mats[k*i+int(p[0])]
    return [m[12+r]+sum(m[j*4+r]*p[j+1] for j in range(3)) for r in range(3)]
 return [q[3] for q in tris],[[vertex(pos[t],i) for q in tris for t in q[:3]] for i in range(h)]
program=br'''
#define P __device__ __forceinline__
// Cosine-weighted light arriving on one side of a paper triangle.
struct V {float x,y,z;};
struct Pair{float shade,bronze;};
P V plus(V a,V b){return {a.x+b.x,a.y+b.y,a.z+b.z};}
P V sub(V a,V b){return {a.x-b.x,a.y-b.y,a.z-b.z};}
P V mul(float t,V a){return {a.x*t,a.y*t,a.z*t};}
P float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
P V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
P V unit(V a){return mul(1.f/sqrtf(dot(a,a)+1.e-29f),a);}
P Pair cast(const V* p,const int* warm,int n,int index,int lane,int nt,int samples){
 int vertex=index/2,tri=vertex/3;
 const V* source=p+3*tri;
 V centre=mul(1.f/3,plus(plus(source[0],source[1]),source[2]));
 V pos=plus(mul(.92f,p[vertex]),mul(.08f,centre));
 V s=unit(sub(source[1],source[0]));
 V N=mul(index%2?-1.f:1.f,unit(cross(s,sub(source[2],source[0]))));
 V t=cross(N,s);pos=plus(pos,mul(.00125f,N));
 Pair f={0,0};
 for(int k=lane;k<samples;k+=nt){
    float q=(k+.5f)/samples,r=sqrtf(q);
    float theta=(float)((unsigned)k*2654435769u)*(6.28318530718f/4294967296.f);
    V ray=plus(mul(sqrtf(1.f-q),N),plus(mul(r*cosf(theta),s),mul(r*sinf(theta),t)));
    float nearest=2.46f;
    int hit=-1;
    for(int j=0;j<n;j++){
       if(j==tri)continue;
       const V* face=p+3*j;
       V a=sub(face[1],face[0]),b=sub(face[2],face[0]);
       V h=cross(ray,b),e=sub(pos,face[0]);
       float det=dot(h,a);
       if(fabsf(det)<1.e-10f)continue;
       float inv=1.f/det,u=dot(e,h)*inv;
       if(u<0.f||u>1.f)continue;
       V g=cross(e,a);
       float v=dot(g,ray)*inv;
       if(v<0.f||v+u>1.f)continue;
       float dist=dot(g,b)*inv;
       if(dist>.00095f&&dist<nearest){nearest=dist;hit=j;}
    }
    if(hit<0)continue;
    float w=1.f/(1.f+nearest*nearest*1.641f);
    f.shade+=w;f.bronze+=w*warm[hit];
 }
 return f;
}
extern "C" __global__ void shade(const V* p,const int* warm,Pair* dst){
  constexpr int samples=32768;
  const int id=blockIdx.x,a=blockIdx.y,i=threadIdx.x;
  __shared__ Pair part[128];
  part[i]=cast(p+2868*a,warm,956,id,i,128,samples);
  __syncthreads();
  for(int n=64;n;n>>=1){
     if(i<n){
        part[i].shade+=part[i+n].shade;
        part[i].bronze+=part[i+n].bronze;
     }
     __syncthreads();
  }
  if(i==0)dst[5736*a+id]={part[0].shade/samples,part[0].bronze/samples};
}
'''
import ctypes as c,sys,time
from ctypes.util import find_library
def nvrtc():
 for lib in ['libnvrtc.so','libnvrtc.so.13','libnvrtc.so.12',find_library('nvrtc')]:
    if lib:
      try:return c.CDLL(lib)
      except OSError: pass
 for d in ['/usr/local/cuda/lib64','/usr/local/cuda/targets/x86_64-linux/lib']+[str(Path(s)/'nvidia') for s in sys.path if s]:
    for lib in Path(d).glob('**/libnvrtc.so*'):
      try:return c.CDLL(str(lib))
      except OSError: pass
 raise RuntimeError('missing NVRTC')
def ok(fn,*args):
 r=fn(*args)
 if r:raise RuntimeError(fn.__name__,r)
ptr,ref,alloc=c.c_void_p,c.byref,c.create_string_buffer
rtc=nvrtc()
prg=ptr()
ok(rtc.nvrtcCreateProgram,ref(prg),program,b'light.cu',0,None,None)
opts=(c.c_char_p*2)(b'--std=c++17',b'--gpu-architecture=compute_89')
r=rtc.nvrtcCompileProgram(prg,2,opts)
n=c.c_size_t()
if r:
 rtc.nvrtcGetProgramLogSize(prg,ref(n))
 buf=alloc(n.value)
 rtc.nvrtcGetProgramLog(prg,buf)
 raise RuntimeError(buf.value.decode())
ok(rtc.nvrtcGetPTXSize,prg,ref(n))
buf=alloc(n.value)
ok(rtc.nvrtcGetPTX,prg,buf)
d=c.CDLL('libcuda.so.1')
ctx,m,fn=ptr(),ptr(),ptr()
ok(d.cuInit,0)
ok(d.cuDevicePrimaryCtxRetain,ref(ctx),0)
ok(d.cuCtxSetCurrent,ctx)
ok(d.cuModuleLoadData,ref(m),buf)
ok(d.cuModuleGetFunction,ref(fn),m,b'shade')
w,p=read()
P=(c.c_float*(3*2868*3))(*(x for pose in p for v in pose for x in v))
W=(c.c_int*956)(*w)
R=(c.c_float*(3*5736*2))()
args=[]
for a in (P,W,R):
 q=ptr()
 ok(d.cuMemAlloc_v2,ref(q),c.c_size_t(c.sizeof(a)))
 ok(d.cuMemcpyHtoD_v2,q,a,c.c_size_t(c.sizeof(a)))
 args.append(q)
argv=(ptr*3)(*[c.addressof(a) for a in args])
t=time.monotonic()
ok(d.cuLaunchKernel,fn,5736,3,1,128,1,1,0,None,argv,None)
ok(d.cuCtxSynchronize)
print(round(time.monotonic()-t,4),'s',flush=True)
ok(d.cuMemcpyDtoH_v2,R,args[2],c.c_size_t(c.sizeof(R)))
for a in args:ok(d.cuMemFree_v2,a)
assert len(R)==34416 and any(R)
assert all(0<=b<=a<=1 for a,b in zip(R[::2],R[1::2]))
Path('transfer.dat').write_text(''.join('%.8f %.8f\n'%(a,b) for a,b in zip(R[::2],R[1::2])))
