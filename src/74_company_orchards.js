/* Squat orange trees, willow sprays, spires of cypress, copper maple
   and shell-pink apple blossom. One faceted volume for the distance,
   then loose individual paper leaves and fruit in the close batch. */
const CREW_TREE_DYES={
 orange:[0x184446,0x257153,0x599547,0x9cb439,0xff7918],
 lemon:[0x25514b,0x438637,0x6caa4a,0xb4cd55,0xffcd2b],
 pine:[0x153347,0x1e5753,0x287569,0x679749,0xd28b3b],
 willow:[0x124459,0x1a7063,0x2e9772,0x89c479,0xf7a1ad],
 copper:[0x622535,0xb43224,0xe6581b,0xffac2a,0xffd464],
 blossom:[0x853452,0xc85281,0xf487ae,0xffcebe,0xffedc7]
};
function crewTub(S,p){
 const r=p.r,pa=CREW_PAINTS[p.town];
 S.gilt(.37).lathe([[.002,r+.037,r+.037,0,0,pa[1]],[.113,r+.127,r+.127,0,0,crewOld],
    [.239,r+.131,r+.131,0,0,crewSalt],[.25,r-.154,r-.154]],10,crewOld,.314,0,false);
 S.gilt(0);
}
function crewFlowerPatch(S,t,pal,n,rad,inner,h){
 const [,,,,,,leaf,flower]=pal;
 S.stock('leaf');
 for(let j=0;j<n;j++){
    const u=j*2.39996323;
    const r=lerp(inner,rad,hash2(t+j,5369));
    const x=Math.sin(u)*r,z=Math.cos(u)*r;
    const H=.23+.491*hash2(t+719,j),span=.101+.17*hash2(t+212,j);
    const a=[x-span,h,z],b=[x+span,h,z],c=[x+.36*Math.cos(u),h+H,z+.41*Math.sin(u)];
    S.tri(a,c,b,crewPaint(leaf,.764+.464*hash2(j,t)));
    S.tri([x,h,z+span],c,[x,h,z-span],leaf);
    if(j%3===0){
       const f=j%4===0?crewSalt:flower;
       S.tri([c[0]-.15,c[1]+.151,c[2]],c,[c[0]+.15,c[1]+.151,c[2]],f);
       S.tri([c[0],c[1]+.186,c[2]+.159],c,[c[0],c[1]+.143,c[2]-.174],f);
    }
 }
 S.stock();
}
function crewTreeCrown(S,x,y,z,r,dy,pal,seed,top=2){
 const n=7,rows=[];
 for(let j=0;j<4;j++){
    const pts=[];
    for(let i=0;i<n;i++){
       const a=i*TAU/n+.207*j;
       const d=r*[.12,.892,1,.449][j]*(.917+.212*hash2(seed+7*j,i+88));
       pts.push([x+d*Math.sin(a),y+dy*([-1,-.593,.193,.802][j]+.382*(hash2(seed+8*j,i+960)-.5)),z+d*Math.cos(a)]);
    }
    rows.push(pts);
 }
 for(let k=0;k<4;k++){
    for(let j=0;j<n;j++){
       const a=rows[k][j],b=rows[k][(j+1)%n];
       const n0=Math.min(3,Math.max(0,k+top-3)),n1=Math.min(n0+1,3);
       const light=hash2(seed+j,k+4609)>.57;
       const hue=pal[light?n1:n0];
       if(k===3)S.tri(a,b,[x,y+dy*1.044,z],hue);
       else{
          const c=rows[k+1][j],d=rows[k+1][(j+1)%n];
          S.tri(a,b,c,hue);S.tri(c,b,d,pal[n1]);
       }
    }
 }
}
function crewTreeCypress(S,p,pal,near){
 const h=p.h,R=p.radius;
 if(!near){
    for(let j=0;j<3;j++){
       const y=h*(.271+.171*j),r=R*(1.079-.148*j);
       const dy=j===2?.417*h:.293*h;
       const rows=[[y,r*.546,r*.556,0,0,pal[j?1:0]],[y+.062*h,r,r,0,0,i=>pal[i%2?j:1]],
          [y+.13*h,.926*r,.931*r,0,0,i=>pal[1+(i+j)%2]],[y+dy,0]];
       S.lathe(rows,10,pal[0],.214+j*.277,.21);
    }
    return;
 }
 for(let i=0;i<77;i++){
    const a=2.39996323*i,r=1-i/91;
    const w=R*r*.424,x=Math.sin(a)*R*r,z=Math.cos(a)*R*r,y=h*(.322+.61*i/77);
    S.tri([x,y,z],[x*.813+w*Math.cos(a),y+.172*h,z*.813-w*Math.sin(a)],
       [x*.729-w*Math.cos(a),y+.094*h,z*.729+w*Math.sin(a)],pal[1+(i%3)]);
 }
}
function crewCanopy(S,p,near){
 const pal=CREW_TREE_DYES[p.sort],seed=p.id*97;
 const r=p.radius,h=p.h;
 const willow=p.sort==='willow',bloom=p.sort==='blossom',fruit=p.sort==='orange'||p.sort==='lemon';
 const branches=willow?7:bloom?6:5;
 if(!near){
    S.stock('leaf');
    crewTreeCrown(S,0,.762*h,0,r*.831,.248*h,pal,seed+971,3);
 }
 for(let j=0;j<branches;j++){
    const a=j*TAU/branches+hash2(p.id,2377);
    const dx=Math.sin(a),dz=Math.cos(a),x=r*.677*dx,z=r*.677*dz;
    const y=h*(.531+.212*hash2(seed+17,j+6)),span=r*(.42+.29*hash2(j,seed+341));
    if(!near){
       S.stock('wood').rod([0,y*.6,0],[x*.84,y*.92,z*.849],.223,.094,0x563237,5,false);
       S.stock('leaf');
       crewTreeCrown(S,x,y,z,span,h*(willow?.16:.167),pal,seed+j,j%2+2);
       continue;
    }
    S.stock('leaf');
    for(let k=0;k<18;k++){
       const t=a+2.39996323*k,u=Math.sin(t),v=Math.cos(t);
       const dist=span*(.491+.532*hash2(631+seed,j*23+k));
       const X=x+dist*u,Z=z+dist*v,H=y+(.881-dist/span)*h*.423;
       const low=y-.126*h;
       if(willow){
          const end=[X+.413*u,low-h*(.098+.203*hash2(seed+j,k+794)),Z+.411*v];
          const hue=pal[1+k%3];
          S.tri([X-.246*v,H,Z+.246*u],[X+.246*v,H,Z-.246*u],end,hue);
          S.tri([X,H,Z],end,[X+.374*u,H-.472,Z+.374*v],pal[3]);
          continue;
       }
       const w=.198+.214*hash2(seed+24,k);
       const tip=[X+.621*u,H+.311,Z+.623*v];
       S.tri([X-w*v,H-w,Z+w*u],tip,[X+w*v,H-w,Z-w*u],pal[k%3+1]);
       S.tri([X,H+w,Z],tip,[X+w*v,H-w,Z-w*u],pal[k%2+2]);
       if(!fruit||k%4||k===12)continue;
       const radius=clamp(span*.091,.095,.198);
       S.jewel(X,low+.04,Z,radius,radius*1.084,radius,pal[4],5,3);
    }
 }
}
function crewCityTree(S,p,near){
 const pal=CREW_TREE_DYES[p.sort],bark=0x553034;
 S.at(p.x,p.y,p.z);
 if(!near){
    if(p.pot)crewTub(S,p);
    const h=p.trunk,s=p.stem;
    S.stock('wood').lathe([[0,s*1.71],[h*.211,s],[h*.76,s*.764],[h,s*.371]],6,i=>i%2?bark:0x74393a,1.32);
 }else{
    crewFlowerPatch(S,p.id,CREW_PAINTS[p.town],p.pot?27:47,p.r,p.stem,p.pot?.194:0);
 }
 S.stock('leaf');
 if(p.sort==='pine')crewTreeCypress(S,p,pal,near);
 else crewCanopy(S,p,near);
 S.reset();
}
