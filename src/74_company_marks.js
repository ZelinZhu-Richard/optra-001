/* Two streaming batches. All floor warnings, field edges, weapon
   brush strokes and sparks are real 3D triangles, composited in
   linear colour with the actors and the sea. */
const crewVarnish=new Map();
function crewPigment(h){
 let c=crewVarnish.get(h);
 if(!c){c=new THREE.Color(h);crewVarnish.set(h,c);}
 return c;
}
const crewBufferVert=`attribute vec4 dye;
 attribute vec3 printUV;
 varying vec4 paint;
 varying vec3 page;
 varying float viewD;
 void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*p;
    paint=dye;page=printUV;viewD=-p.z;
 }`;
const crewBufferFrag=`varying vec4 paint;
 varying vec3 page;
 varying float viewD;
 uniform float tick;
 uniform sampler2D paper;
 void main(){
    vec2 uv=page.xy;
    float kind=page.z;
    float alpha=paint.a;
    vec3 rgb=paint.rgb;
    vec2 p=uv*2.-1.;
    if(kind<.5){
       alpha*=1.;
    }else if(kind<1.5){
       float d=1.-clamp(abs(p.x)+abs(p.y),0.,1.);
       alpha*=smoothstep(0.,.159,d);
       rgb*=.619+1.4*d;
    }else if(kind<2.5){
       float r=length(p);
       float glow=pow(max(0.,1.-r*r),4.);
       alpha*=glow;
       rgb*=.361+1.123*glow;
    }else if(kind<3.5){
       float r=abs(p.y);
       alpha*=1.-smoothstep(.736,1.,r);
       rgb*=.711+1.393*pow(1.-r,7.);
    }else if(kind<4.5){
       float b=texture2D(paper,vec2(uv.x*1.783-.324*tick,uv.y*.381)).r;
       float grain=(b-.52);
       float c=uv.y+grain*.069;
       float ridge=smoothstep(.297,.894,c);
       float rim=smoothstep(.914,.967,c);
       rgb=mix(rgb*.54,rgb*2.17,ridge);
       rgb+=mix(rgb,vec3(1.883),.71)*rim;
       alpha*=smoothstep(.02+grain*.7,.626,c)*(.77+.23*ridge+grain*.66);
    }else if(kind<5.5){
       float r=abs(p.x)*abs(p.y);
       alpha*=max(0.,(1.-abs(p.x))*(1.-abs(p.y)))*exp(-r*49.);
       rgb*=2.;
    }else if(kind<6.5){
       float l=uv.x*.87+uv.y+.358*tick;
       float flower=pow(.5+.5*sin(l*25.13274),3.);
       alpha*=(.181+.819*flower)*(1.-pow(abs(p.y),4.));
    }else if(kind<7.5){
       float r=length(p);
       alpha*=pow(1.-smoothstep(0.,1.,r),2.);
    }else{
       // The opal reads the polar angle through several layers of
       // nacre. A hard glint sits over a broad diffuse reflection.
       float rr=dot(p,p);
       float z=sqrt(max(0.,1.-rr));
       vec3 n=vec3(p,z);
       float l=dot(n,vec3(-.54,.64,.546));
       vec3 sheen=.5+.5*cos(12.37*z+1.137*sin(tick*1.62)+p.x*1.73+vec3(.5,2.56,4.77));
       float glint=smoothstep(.929,.999,dot(n,vec3(-.368,.431,.83)));
       float bounce=smoothstep(.962,1.,dot(n,vec3(.527,-.674,.518)));
       vec3 body=mix(rgb*rgb*.61,vec3(.95,.97,1.),.28+.58*l);
       rgb=body*(.483+.473*l)+sheen*(.114+.36*rr)+vec3(2.97*glint+1.16*bounce+.31*pow(rr,3.));
       alpha*=1.-smoothstep(.921,1.,rr);
    }
    alpha*=smoothstep(.197,1.241,viewD);
    if(alpha<.004)discard;
    gl_FragColor=vec4(rgb,clamp(alpha,0.,1.));
    #include <colorspace_fragment>
 }`;
class CrewPaintBatch{
 constructor(v,additive=false,cap=56000){
    const g=this.g=new THREE.BufferGeometry();
    const attribute=(key,n)=>{
       const a=new THREE.BufferAttribute(new Float32Array(n*cap),n);
       a.setUsage(THREE.DynamicDrawUsage);
       g.setAttribute(key,a);return a.array;
    };
    this.max=cap;this.at=0;this.dropped=0;this.factor=1;
    this.P=attribute('position',3);this.C=attribute('dye',4);this.U=attribute('printUV',3);
    const mat=new THREE.ShaderMaterial({uniforms:v.sky,transparent:true,depthWrite:false,
       side:THREE.DoubleSide,blending:additive?THREE.AdditiveBlending:THREE.NormalBlending,
       vertexShader:crewBufferVert,fragmentShader:crewBufferFrag});
    mat.forceSinglePass=true;
    this.obj=new THREE.Mesh(g,mat);this.obj.frustumCulled=false;
    this.obj.renderOrder=additive?38:34;v.sc.add(this.obj);
    this.across=crewV();this.up=crewV();
 }
 begin(cam){
    this.at=this.dropped=0;this.eye=cam.position;
    this.across.setFromMatrixColumn(cam.matrixWorld,0);
    this.up.setFromMatrixColumn(cam.matrixWorld,1);
    return this;
 }
 end(){
    const n=this.at;
    this.g.setDrawRange(0,n);this.obj.visible=n>0;
    if(n)for(const a of Object.values(this.g.attributes)){
       a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true;
    }
 }
 point(v,c,a,u,w,kind){
    const k=this.at++,j=k*3,i=k*4;
    this.P[j]=v.x;this.P[j+1]=v.y;this.P[j+2]=v.z;
    this.U[j]=u;this.U[j+1]=w;this.U[j+2]=kind;
    this.C[i]=c.r;this.C[i+1]=c.g;this.C[i+2]=c.b;this.C[i+3]=a*this.factor;
 }
 face(x,y,z,color,opacity){
    if(opacity<.001)return;
    if(this.at+3>this.max){this.dropped+=3;return;}
    const c=crewPigment(color);
    this.point(x,c,opacity,0,0,0);this.point(y,c,opacity,1,0,0);this.point(z,c,opacity,1,1,0);
 }
 band(a,b,c,d,h,opacity,k=0,to=opacity,t=0,w=1,end=h){
    if(opacity<.001&&to<.001)return;
    if(this.at+6>this.max){this.dropped+=6;return;}
    const color=crewPigment(h),tip=crewPigment(end);
    this.point(a,color,opacity,t,0,k);this.point(b,color,opacity,t,1,k);
    this.point(c,tip,to,w,1,k);this.point(a,color,opacity,t,0,k);
    this.point(c,tip,to,w,1,k);this.point(d,tip,to,w,0,k);
 }
 // A textured quadrilateral in an arbitrary plane or facing camera.
 card(o,sx,sy,h,opacity,k=2,turn=0,a=this.across,b=this.up){
    if(sx<=0||sy<=0||opacity<.001)return;
    const c=Math.cos(turn),s=Math.sin(turn);
    const x=crewV().copy(a).multiplyScalar(sx*c).addScaledVector(b,sx*s);
    const y=crewV().copy(b).multiplyScalar(sy*c).addScaledVector(a,-sy*s);
    this.band(crewVec(o).sub(x).sub(y),crewVec(o).sub(x).add(y),
       crewVec(o).add(x).add(y),crewVec(o).add(x).sub(y),h,opacity,k);
 }
 dash(a,b,size,h,opacity,to=opacity,k=3,thin=1,tip=h){
    const x=crewV().subVectors(b,a);
    const up=this.up,wide=this.across;
    const v=wide.clone().multiplyScalar(x.dot(up)).addScaledVector(up,-x.dot(wide)).normalize().multiplyScalar(size);
    this.band(crewVec(a).sub(v),crewVec(a).add(v),crewVec(b).addScaledVector(v,thin),
       crewVec(b).addScaledVector(v,-thin),h,opacity,k,to,0,1,tip);
 }
}
const crewDyeFor=(i,k='color')=>CREW_CAST[i]?.[k]??0xff5432;
function crewPaintFX(v){
 const fx={paint:new CrewPaintBatch(v,false,48000),add:new CrewPaintBatch(v,true,58000),
    swipes:[],shots:new Map(),past:new Map(),sheets:new Map(),shapes:new Map(),spirits:[],last:0};
 v.live.push(()=>{
    if(fx.q)fx.q.onSample=null;
    for(const r of fx.spirits)crewDropRig(r);
    fx.spirits.length=0;fx.q=null;
 });
 return v.fx=fx;
}
