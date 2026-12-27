/* Bake the short shadows of the streets, including the things that no
   longer fit in the moving sun shadow map. R is diffuse occlusion, G
   the penumbra of a low raking light, B the street's height. Only
   receivers near that height use the values. No readback or texture
   fetch from an outside image. */
function crewBlockPrint(field){
 if(field.key==='sound'){
    const clear=new THREE.DataTexture(new Uint8Array(4),1,1,THREE.RGBAFormat);
    clear.needsUpdate=true;return clear;
 }
 const n=1216,half=n/2,buf=new Uint8Array(n*n*4);
 const emit=(x,z,h,grey,shadow)=>{
    const i=(x+z*n)*4;
    if(grey>buf[i]||shadow>buf[i+1]){
       buf[i+2]=clamp(Math.round(h*2),0,255);
       buf[i]=Math.max(buf[i],grey);buf[i+1]=Math.max(buf[i+1],shadow);
    }
 };
 const clampK=k=>clamp(Math.round(k*2+half),0,n-1);
 for(const s of field.solids){
    if(!s.static||s.off||s.pass)continue;
    if(!['house','tower','column','stall','mill','trunk','pot','postbox'].includes(s.kind))continue;
    const base=crewBase(s,s.x,s.z);
    if(base<0)continue;
    const tree=s.kind==='trunk'?s.extra:null;
    const cast=Math.min(13,(s.y-base)*(tree?.746:1.02));
    const r=tree?tree.radius:0;
    const a=clampK(s.x-s.w-cast*.5-4-r),b=clampK(s.x+s.w+4+r);
    const low=clampK(s.z-s.h-4-r),high=clampK(s.z+s.h+cast+4+r);
    for(let z=low;z<=high;z++)for(let x=a;x<=b;x++){
       const u=(x+.5-half)*.5-s.x,v=(z+.5-half)*.5-s.z;
       let d=-Infinity,far=cast,near=0;
       if(tree){
          const shade=sat(1-Math.hypot(u+cast*.421,v-cast*.906)/(r*1.138));
          const ao=sat(1-Math.sqrt(u*u+v*v)/(r*1.062));
          emit(x,z,base,ao*ao*183,Math.min(1,shade*2.281)*166);
       }
       // Clip against the offset footprint. Keep the distance from
       // the first blocker along the ray to soften its upper edge.
       let outside=-99;
       for(const e of s.edges){
          const w=u*e.nx+v*e.nz-e.d;
          d=Math.max(d,w);
          const dot=e.nz*.905-e.nx*.425;
          if(dot>.00001)near=Math.max(near,w/dot);
          else if(dot<-.00001)far=Math.min(far,w/dot);
          else outside=Math.max(outside,w);
       }
       if(outside>.1)far=-1;
       const depth=sat((far-near)/(1.137+near*.18));
       const ao=sat(.969-.396*d);
       if(depth||ao)emit(x,z,base,222*ao*ao,211*depth*(1-.318*near/(cast+.001)));
    }
 }
 // A separable 3x3 filter for the longer contact shadows. Leave R
 // and B untouched so that sharp relief details survive.
 const line=new Uint8Array(n*n);
 for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){
    const k=x+y*n,i=k*4;
    line[k]=(buf[i-3]+2*buf[i+1]+buf[i+5])>>2;
 }
 for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){
    const k=x+y*n,i=k*4;
    buf[i+1]=(line[k-n]+line[k+n]+2*line[k])>>2;
 }
 const map=new THREE.DataTexture(buf,n,n,THREE.RGBAFormat);
 map.magFilter=map.minFilter=THREE.LinearFilter;map.needsUpdate=true;
 return map;
}
