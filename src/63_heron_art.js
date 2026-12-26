/* The kite-maker's print. A different woodblock on each facet. A border
   and a continuous vein make a seam readable even when a page is vertical. */
const heronPrint=(()=>{
 const root=new THREE.Group();
 const bronze=0xbb652f,gold=0xf2b542,light=0xffe8ac,cream=0xffefce,navy=0x1c364a,
       tide=0x28717b,jade=0x62b3ad,vermilion=0xd54a29,plum=0x6d3247,blue=0x264766;
 const textile=paper({crease:.103,extra:`
   float fiber=sin(vL.z*5.2+nB.r*.41);
   float thread=(1.-smoothstep(.021,.106,px))*(.043*fiber);
   c*=1.+thread;
   float gilt=step(.57,c.r)*smoothstep(.09,.35,c.g)*(1.-smoothstep(.04,.33,c.b));
   c+=gilt*vec3(.23,.138,.05)*smoothstep(.43,.76,nW.a);
   glow+=gilt*vec3(.18,.081,.038);
 `});
 const pieces=[];
 function printBlock(p){
    const s=new Sheet(false),key=p.name;
    const board=p.sector==='starboard',left=p.sector==='port',feather=left||board;
    const neck=p.sector==='neck',forehead=key==='crown',bill=key==='bill';
    const chest=key==='breast',last=key.endsWith('3');
    const tint=left?0x19696c:board?0xb33c2a:neck?0x374b78:0x1b6070;
    const deep=left?0x174a57:board?0x7e3042:neck?0x202e5c:0x1e445d;
    const mid=left?0x37928c:board?0xed7140:neck?0x617aa1:0x318597;
    const marks=left?0x9de1c8:board?0xffbc76:neck?0xb4d4d2:0xa9dcd5;
    const point=(f,z,h=0)=>[p.span*f,h,p.sweep*f+lerp(p.b0,p.b1,f)*z];
    const strip=(i,j,a,b,h,color)=>s.quad(point(i,a,h),point(i,b,h),point(j,b,h),point(j,a,h),color);
    const line=(a,b,w,col)=>{
       const x=b[0]-a[0],z=b[2]-a[2],r=.5*w/(Math.hypot(x,z)||1);
       const f=(q,d)=>[q[0]+d*r*z,q[1],q[2]-d*r*x];
       s.quad(f(a,1),f(a,-1),f(b,-1),f(b,1),col);
    };
    const bar=(a,b,col)=>s.quad(a,[a[0],-.26,a[2]],[b[0],-.26,b[2]],b,col);
    const [a,b,c,d]=p.local;
    bar(a,b,light);bar(b,c,bronze);bar(c,d,light);bar(d,a,bronze);
    const lane=feather?last?.31:.18:chest?.27:neck?.36:.46;
    // The long folds on the underside taper into a keel beneath the breast.
    const depth=chest?7.7:bill?.85:forehead?4.65:feather?2.7:3.4;
    const count=feather?7:chest?9:5;
    for(let j=0;j<count;j++){
       const va=-1+2*j/count,vb=-1+2*(j+1)/count;
       const foldAt=(i,z)=>point(i,z,-.26-(1-z*z)*(i>=1||i<=0?.233:depth));
       const f=foldAt(.43,va),g=foldAt(.43,vb);
       s.quad(point(0,va,-.26),point(0,vb,-.26),g,f,j%2?deep:navy);
       s.quad(f,g,point(1,vb,-.26),point(1,va,-.26),j%2?tint:deep);
    }
    for(const sign of [-1,1]){
       const side=sign>0?mid:tint,flame=neck?vermilion:mid;
       const base=point(0,sign*lane),edge=point(0,sign),lip=point(1,sign),end=point(1,sign*lane);
       if(bill){
          s.tri(point(0,0),edge,point(1,0),sign>0?0xe98225:gold);s.tri(edge,lip,point(1,0),bronze);
          strip(0,1,sign*.955,sign,.016,navy);
          continue;
       }
       // Feather vanes fan from a shared shaft. Only pigment is raised
       // above this plane. Every part of the upper sheet can bear a foot.
       const n=feather?7:chest?5:4;
       for(let i=0;i<n;i++){
          const l=i/n,r=(i+1)/n;
          const u=point(l,sign*lane),v=point(l,sign),w=point(r,sign*lane),x=point(r,sign);
          const tip=point(lerp(l,r,.55),sign*(lane+.4*(1-lane)));
          s.tri(u,v,tip,side);s.tri(u,tip,w,i%2?deep:tint);
          s.tri(tip,v,x,i%2?0xe4caac:0xeedabb);s.tri(w,tip,x,i%2?cream:light);
          const k=point(lerp(l,r,.57),sign*.92,.015);
          s.tri(point(l,sign*.95,.015),k,point(l,sign*.644,.015),mid);
          s.tri(k,point(r,sign*.95,.015),point(r,sign*.685,.015),flame);
          line(point(lerp(l,r,.36),sign*(lane+.026),.02),point(r,sign*.905,.02),.077,gold);
       }
       strip(0,1,sign*.929,sign,.027,deep);
       strip(0,1,sign*.952,sign*.987,.033,gold);
       strip(0,1,sign*lane,sign*(lane+.063),.019,deep);
       strip(0,1,sign*(lane+.018),sign*(lane+.033),.024,light);
       if(last||forehead)strip(.83,1,sign*.55,sign*.9,.036,tint);
    }
    if(!bill){
       if(chest){
          strip(0,1,-lane,lane,0,cream);
          strip(.34,.66,-1,1,.032,cream);
          for(const dir of [-1,1]){
             strip(.353,.365,dir*.33,dir,.038,gold);
             strip(.635,.647,dir*.33,dir,.038,gold);
          }
       }else{
          strip(0,1,-lane,lane,0,cream);
          const n=Math.max(2,Math.round(p.span/1.95));
          for(let j=0;j<n;j++){
             const f=(j+.5)/n;
             for(const k of [-1,1]){
                line(point(f-.23/n,.83*k*lane,.021),point(f+.12/n,0,.021),.091,gold);
                const q=point(f-.24/n,.76*k*lane,.028);
                s.tri(q,point(f+.08/n,k*lane,.028),point(f+.32/n,k*lane*.9,.028),tint);
             }
             line(point(f+.2/n,0,.024),point(f+.56/n,0,.024),.075,bronze);
          }
       }
       if(forehead){
          // Paired mask eyes on the sides of the head.
          for(const dir of [-1,1]){
             for(const [rr,col,y] of [[1.41,navy,.061],[1.14,gold,.073],[.78,navy,.084],[.25,cream,.095]]){
                const f=point(.57,dir*.668,y);
                for(let j=0;j<12;j++){
                  const at=i=>[f[0]+Math.cos(i*TAU/12)*rr*1.35+(rr<.4?.34:0),y,f[2]+Math.sin(i*TAU/12)*rr];
                  s.tri(f,at(j),at(j+1),col,7);
                }
             }
          }
       }
       // Diamond-hatched copper hinge, with a split mark at each end.
       for(let i=0;i<2;i++){
          const f=i?.988:.013;
          strip(f-.011,f+.011,-1,1,.043,bronze);
          strip(f-.006,f+.006,-1,1,.05,gold);
          for(let j=-5;j<6;j++){
             line(point(f-.012,j*.171-.035,.057),point(f+.012,j*.171+.035,.057),.079,deep);
          }
       }
       const stamp=last||chest||forehead||p===paperBird.byName.pier;
       if(stamp){
          const f=last?.824:chest?.5:forehead?.54:.683;
          const center=point(f,0,.064);
          const r=chest?4.05:forehead?1.5:2.03;
          const mark=(i,size,h)=>[center[0]+Math.cos(i*TAU/32)*r*size,h,center[2]+Math.sin(i*TAU/32)*r*size];
          for(let i=0;i<32;i++){
             s.tri(center,mark(i,1,.064),mark(i+1,1,.064),deep,7);
             for(const [r1,r2,col] of [[.91,.973,gold],[.854,.878,light],[.673,.694,marks]]){
               s.quad(mark(i,r1,.07),mark(i,r2,.07),mark(i+1,r2,.07),mark(i+1,r1,.07),col);
             }
             if(i%2===0){
               s.tri(mark(i-.34,.733,.073),mark(i+.34,.733,.073),mark(i,.84,.073),gold);
             }
          }
          for(const sign of [-1,1]){
             const local=(u,v)=>[center[0]+u*r,.078,center[2]+sign*v*r];
             s.tri(local(.14,0),local(-.45,.58),local(-.12,.087),cream);
             s.tri(local(.14,0),local(-.45,.58),local(.075,.325),marks);
             s.tri(local(.48,0),local(.199,.11),local(-.46,0),gold);
          }
       }
    }
    edgeOfHeron(s,p);
    return s;
 }
 for(const p of paperBird.pages){
    const mesh=new THREE.Mesh(sheetGeo(printBlock(p)),textile);root.add(mesh);
    mesh.castShadow=mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;
    pieces.push({p,mesh});
 }
 distantIsles.add(root);
 let last=-1;
 function draw(){
    const range=Math.max(192,scene.fog.far)+93;
    root.visible=!!paperBird.flight||(finch.x+57-camera.position.x)**2+(finch.z+35-camera.position.z)**2<range*range;
    if(!root.visible||last===paperBird.revision)return;
    last=paperBird.revision;
    for(const {p,mesh} of pieces){
       // Right-handed orthonormal basis, local +X is the walkable span.
       mesh.matrix.set(p.ax,p.nx,p.vx,p.x,p.ay,p.ny,p.vy,p.y,p.az,p.nz,p.vz,p.z,0,0,0,1);
       mesh.matrixWorldNeedsUpdate=true;
    }
 }
 return {root,pieces,draw};
})();
