/* Danger is drawn where the ink will land. Drape the print over small
   creases every half metre, then add a moving inner stroke for timing.
   Ribbons, ink shards, and the blade wake share one streaming mesh. */
function foxPrint(floor=groundAt,count=24576){
 const geo=new THREE.BufferGeometry();
 const pos=new THREE.BufferAttribute(new Float32Array(count*3),3).setUsage(THREE.DynamicDrawUsage);
 const colors=new THREE.BufferAttribute(new Float32Array(count*4),4).setUsage(THREE.DynamicDrawUsage);
 geo.setAttribute('position',pos);geo.setAttribute('color',colors);
 const mesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 mesh.frustumCulled=false;mesh.renderOrder=3;mesh.visible=false;scene.add(mesh);
 const cache=new Map();let k=0;
 function vertex(p,ink,opacity){
    if(!cache.has(ink))cache.set(ink,lin(ink));
    const c=cache.get(ink);
    pos.setXYZ(k,p.x,p.y,p.z);colors.setXYZW(k,c[0],c[1],c[2],opacity);k++;
 }
 function tri(a,b,c,ink,alpha){
    if(k>count-3||alpha<.003)return;
    vertex(a,ink,alpha);vertex(b,ink,alpha);vertex(c,ink,alpha);
 }
 function quad(a,b,c,d,ink,alpha){
    tri(a,b,c,ink,alpha);tri(a,c,d,ink,alpha);
 }
 const raised=(x,z,up)=>wildPoint(x,floor(x,z)+up,z);
 function disk(o,r,width,ink,alpha,up=.095,t=1,dash=0,lip=0){
    if(r<=.006||alpha<=0)return;
    const n=clamp(Math.ceil(r*8),28,144);
    let p,q;
    for(let i=0;i<=n&&i<=n*t+.999;i++){
       const a=Math.min(t,i/n)*TAU,s=Math.sin(a),c=Math.cos(a);
       const u=raised(o.x+s*r,o.z+c*r,up+lip);
       const v=raised(o.x+s*(r-width),o.z+c*(r-width),up);
       if(i&&(!dash||i%dash))quad(p,q,v,u,ink,alpha);
       p=u;q=v;
    }
 }
 function lane(a,b,offset,width,ink,alpha,t=1,up=.114){
    const d=wildNear(a,b);if(d<.01||alpha<=0)return;
    const sideX=(a.z-b.z)/d,sideZ=(b.x-a.x)/d;
    const n=Math.ceil(d*1.681*t);
    let p,q;
    for(let i=0;i<=n;i++){
       const h=i*t/n,x=lerp(a.x,b.x,h)+offset*sideX,z=lerp(a.z,b.z,h)+offset*sideZ;
       const u=raised(x+sideX*width*.5,z+sideZ*width*.5,up);
       const v=raised(x-sideX*width*.5,z-sideZ*width*.5,up);
       if(i)quad(p,q,v,u,ink,alpha);
       p=u;q=v;
    }
 }
 function line(a,b,width,ink,alpha){
    const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,v=camera.position;
    const dx=v.x-a.x,dy=v.y-a.y,dz=v.z-a.z;
    const u=y*dz-z*dy,h=z*dx-x*dz,w=x*dy-y*dx;
    const l=width/(Math.hypot(u,h,w)||1);
    const point=(p,t)=>wildPoint(p.x+t*u*l,p.y+t*h*l,p.z+t*w*l);
    quad(point(a,-1),point(a,1),point(b,1),point(b,-1),ink,alpha);
 }
 function spark(p,r,ink,alpha,tilt=0){
    const m=camera.matrixWorld.elements;
    const c=Math.cos(tilt)*r,s=Math.sin(tilt)*r;
    const v=(i,j)=>{
       const x=c*i-s*j,y=s*i+c*j;
       return wildPoint(p.x+m[0]*x+m[4]*y,p.y+m[1]*x+m[5]*y,p.z+m[2]*x+m[6]*y);
    };
    quad(v(0,1),v(.451,0),v(0,-1),v(-.451,0),ink,alpha);
 }
 return {mesh,tri,quad,line,spark,disk,lane,used:()=>k,clear(){
    mesh.visible=false;k=0;
 },finish(){
    if(!k)return;
    mesh.visible=true;pos.needsUpdate=colors.needsUpdate=true;geo.setDrawRange(0,k);
 }};
}
function wildWarning(g,w){
 const t=sat(w.age/w.span),m=w.move,d=w.den;
 const red=0xf82e18,cream=0xffedb2,pink=0xff8293,sky=0x4ce5ff;
 const ramp=.45+.4*t,lit=t>.77?cream:0xffb438;
 function charge(a,b,width,time,hue){
    g.lane(a,b,0,width*2,hue,.27+.16*time);
    for(const side of [-1,1]){
       g.lane(a,b,width*side,.121,hue,.88,1,.146);
       g.lane(a,b,width*side,.064,lit,.96,time,.168);
    }
    g.lane(a,b,0,.127,cream,.82,time,.159);
 }
 if(w.phase==='wind'){
    if(m==='charge')charge(w.source,w.target,1.79*d.size,t,red);
    else if(m==='leap'){
       const r=d.size*2.13;
       g.disk(w.target,r,r,red,.29);
       g.disk(w.target,r,.19,red,1,.148);
       g.disk(w.target,r,.115,cream,1,.172,t);
       g.disk(w.target,r+2.55*(1-t),.097,lit,.84,.16);
    }else if(m==='moon'||m==='eclipse'){
       for(const p of w.clones)charge(p.start,p.end,1.63,t,0xbb235c);
       if(m==='eclipse')g.disk(w,2.26,.22,sky,ramp,.18,t);
    }else if(m==='fan'){
       const n=wildFurious(w)?5:3;
       for(let i=0;i<n;i++){
          const a=w.bearing+.29*(i-(n-1)/2);
          const b={x:w.x+Math.sin(a)*18,z:w.z+Math.cos(a)*18};
          g.lane(w,b,0,.271,red,.89);g.lane(w,b,0,.107,lit,.95,t,.156);
       }
    }else{
       const shade=m==='wheel'?pink:sky;
       g.disk(w,2.3,.221,shade,.8,.156);
       g.disk(w,2.3,.125,cream,.91,.197,t);
       g.disk(w,2.69+t*2.8,.146,shade,.78,.176,1,4);
    }
 }
 for(const p of w.waves){
    const r=p.r,s=p.hit?.22:1;
    g.disk(p,r,Math.min(.738,r),0x1990aa,.61*s,.112,1,0,.23);
    g.disk(p,r+.037,.195,0xb9fbff,.97*s,.291,1,0,.108);
    g.disk(p,r+.34,.091,sky,.87*s,.111,1,3);
 }
 for(const p of w.rays){
    if(p.spent)continue;
    const end=wildPoint(p.x-p.vx*.17,p.y+.183,p.z-p.vz*.17);
    g.line(p,end,.173,0x9a143c,.89);g.line(p,end,.067,0xff9922,1);
    g.spark(p,.541,0xda1038,1,w.t*5);g.spark(p,.349,cream,1,w.t*5);
    g.disk(p,.47,.338,red,.72);
 }
}

function waxWake(g,b){
 if(!b)return;
 let prev=b;
 const hot=b.hot||waxCanRecall(b)||b.charged;
 for(let i=b.trail.length-1;i>=0;i--){
    const p=b.trail[i],t=(i+1)/b.trail.length;
    g.line(prev,p,.254*t,hot?0xff922b:0x198cb1,.71*t);
    g.line(prev,p,.077*t,hot?0xfff7a6:0xdaffff,.94*t);
    if((i+b.t)%4===0)g.spark(p,.116*t,0xffec99,t,b.age*6);
    prev=p;
 }
}
function foxScraps(g,w){
 for(const p of w.cracks){
    const time=p.age;
    for(let i=0;i<28;i++){
       const a=i*2.417,s=Math.sin(a),c=Math.cos(a),f=hash2(i,p.idx);
       const dx=s*(1.336+f*4.61),dz=c*(1.336+f*4.61),dy=7.44*hash2(p.idx,i);
       const at=t=>wildPoint(p.x+dx*t,p.y+t*(dy-6.7*t),p.z+dz*t);
       const o=at(time),h=.09+f*.153,k=1-ss(.51,1.47,time),ink=i%2?0xffc457:i%3?0xca1d18:0xffefac;
       if(o.y<groundAt(o.x,o.z))continue;
       if(i%3===0)g.line(o,at(time-.14),h*.47,ink,k);
       g.spark(o,h,ink,k,a+time*(7+i%7));
    }
 }
 if(w.phase==='free'||w.phase==='split'){
    const t=w.age,h=w.phase==='free',fade=h?1-ss(3.4,6,t):1-ss(.91,1.62,t);
    const tint=h?0xffde67:0xff6272;
    for(let i=0;i<56;i++){
       const a=i*2.481+t*(1.137+hash2(i,71)),r=2.04+3.88*hash2(i,39);
       const y=(9.1*hash2(i,28)+t*3.64)%8;
       g.spark(wildPoint(w.x+Math.cos(a)*r,w.y+y,w.z+Math.sin(a)*r),.063+.189*hash2(i,24),
          i%3?tint:0xfffed6,fade*(1-ss(6,8,y)),t+a);
    }
    g.disk(w,1.86+7*t,.265,tint,.83*(1-ss(.049,1.44,t)),.118);
 }
}

/* A freed letter lifts its flap, flies wax first, then refolds into
   the courier's hand. On the third rescue the three sheets meet at
   the point used by makeKit. No detached companion in the save. */
function wildDispatch(g,w){
 if(w.phase!=='free'||!w.first||w.skipFilm||CALM)return;
 const all=journal.wild.marks,kit=postscriptHome(),t=w.age;
 const end=kit?1.221:2.87;
 if(t>=end)return;
 const at=kit?kitBirth(w):waxHand();
 const source=w.cracks[w.cracks.length-1]||waxKnot(w);
 const lift=kit?1.43:3.15;
 const blend=ss(.168,end-.048,t);
 const arrive=ss(.77*end,end,t);
 const size=ss(.01,.23,t)*(1-arrive);
 const alpha=.98*ss(.01,.16,t);
 for(let j=0;j<3;j++){
    if(!all[j])continue;
    const id=w.den.index;
    const seed=j===id?0:(j-id+3)%3;
    const spin=w.yaw-t*(kit?2.34:1.72)+seed*TAU/3;
    const c=Math.cos(spin),s=Math.sin(spin);
    const p=seed?wildFrom(w,seed===1?1.7:-3.64,2.772,seed===1?3.64:-2.46):source;
    const loop=4*blend*(1-blend);
    const x=lerp(p.x,at.x,blend)+loop*(kit?1.06:2.73)*c;
    const y=lerp(p.y,at.y,blend)+lift*loop+.29*Math.sin(t*6+.27*seed)*loop;
    const z=lerp(p.z,at.z,blend)-loop*(kit?1.06:2.73)*s;
    const a=spin+.68*Math.sin(t*3.97),u=Math.cos(a),v=Math.sin(a);
    const tilt=.58*Math.sin(3.2*t+seed),ct=Math.cos(tilt),st=Math.sin(tilt);
    const corner=(dx,dy,dz)=>{
       const h=dy*ct-dz*st,d=dy*st+dz*ct;
       return wildPoint(x+size*(dx*u+d*v),y+size*h,z+size*(d*u-dx*v));
    };
    const foil=[0xf95a1c,0x26cbbb,0xe79bff][j];
    const l=corner(-.643,.35,0),r=corner(.643,.35,0),bl=corner(-.643,-.35,0),br=corner(.643,-.35,0);
    const ink=corner(0,.026,.022);
    const flap=(1.05+.53*Math.sin(t*9+seed))*loop,tip=corner(0,.35-.49*Math.cos(flap),.076+.49*Math.sin(flap));
    g.tri(l,bl,ink,0xffe39e,alpha);g.tri(r,ink,br,0xffe39e,alpha);
    g.tri(bl,br,ink,0xffffdf,alpha);g.tri(l,r,ink,foil,alpha);
    g.tri(l,r,tip,0xfff3cb,alpha);
    for(const edge of [[l,bl],[r,br],[l,tip],[tip,r]])g.line(...edge,.024*size,foil,alpha);
    g.spark(tip,.164*size,foil,alpha,spin);
 }
}
