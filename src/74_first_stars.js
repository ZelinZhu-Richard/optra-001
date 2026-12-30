/* Six pressed-foil stars on the back margin of the letter. The holes in
   the die fit corners of the moving canopy. Read both tangents at each stamp
   so its highlights follow the actual paper, even upside down. */
let sparkTrim=null;
function sparkDie(blue=false){
 const s=new Sheet(false);
 const rim=blue?[0x2da5df,0x9cfff3]:[0xffa216,0xffdb5a];
 const point=(r,i,z)=>[Math.cos(i*Math.PI/10)*r,Math.sin(i*Math.PI/10)*r,z];
 for(let i=0;i<20;i++){
    const a=point(1,i,-.1),b=point(1,i+1,-.1);
    const c=point(.863,i,.023),d=point(.863,i+1,.023);
    s.quad(a,b,d,c,rim[+(i%5>=2)]);
    s.tri([0,0,0],c,d,blue?0x12204e:0x692133);
 }
 for(let i=0;i<5;i++){
    const k=4*i+5;
    const tip=point(.886,k,.096),peak=[0,0,.52];
    s.tri(point(.36,k-2,.127),tip,peak,0xfff9cd);
    s.tri(tip,point(.36,k+2,.127),peak,blue?0x7efdea:0xffb421);
 }
 return s;
}
function sparkMint(L){
 const root=branch(L.grp),slots=[];
 const pins=new THREE.InstancedMesh(sheetGeo(sparkDie()),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),6);
 root.add(pins);pins.frustumCulled=false;
 pins.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 for(const i of [5,7,3,9,1,11]){
    const k=7*leafCols+i;
    slots.push([k,k+1,k-1,k-leafCols,k+leafCols].map(corner=>L.table.indexOf(3*corner)));
 }
 return {root,pins,slots,dies:[pins.geometry,sheetGeo(sparkDie(true))],lines:chaseInk(root,14,93),shine:chaseGlows(root,16,15),
    a:crewV(),u:crewV(),v:crewV(),n:crewV(),h:crewV(),frame:new THREE.Matrix4()};
}
function sparkFacet(v,i,verts){
 const [j,rt,lt,up,down]=v.slots[i],{a,u,v:y,n,h}=v;
 a.fromBufferAttribute(verts,j);
 u.fromBufferAttribute(verts,rt).sub(h.fromBufferAttribute(verts,lt)).normalize();
 y.fromBufferAttribute(verts,up).sub(h.fromBufferAttribute(verts,down));
 n.crossVectors(u,y).normalize();y.crossVectors(n,u);
 a.addScaledVector(n,.018);
 return v.frame.makeBasis(u,y,n).setPosition(a);
}
function sparkCatchTrail(v,side,t,age,blue){
 // A sliver peels off the ring, curls around a tip, then strikes its die.
 const slim=ss(1.44,.48,camera.aspect),k=ss(0,.454,age),amp=ss(.838,.461,age);
 const color=blue?0x71faff:0xffd344;
 const path=(s,p)=>{
    const a=(1-s)*Math.PI*.877;
    p.x=lerp(side*(2.51-1.04*slim),v.a.x,s)+side*Math.sin(a)*(.67-.325*slim);
    p.y=lerp(1.91,v.a.y,s)+.43*Math.sin(2*a);
    p.z=lerp(-.612,v.a.z,s)+1.197*Math.sin(a);
 };
 const head=v.h;
 path(k,head);
 const wave=ss(.924,.454,age)*ss(.328,.454,age);
 const f=(1-k)*.617+wave;
 const trail=(s,p)=>path(Math.max(0,k-s*.63),p);
 v.lines.trail(trail,21,.05*amp,color,.93*amp);
 v.lines.trail(trail,21,.023*amp,0xfffdeb,amp);
 const {x,y,z}=head;
 v.lines.star(x,y,z,.097*f,.673*f,0xffffe5,f,t*7);
 v.lines.star(x,y,z,.054*f,.853*f,color,f,-t*4);
 v.shine.dot(x,y,z,1.96*f,color,.74*f);
}
function sparkStars(L){
 if(sparkTrim)sparkTrim.root.visible=false;
 if(L.open<.842||!TK.root.visible)return;
 const live=mode==='firstLight';
 const island=(mode==='play'||mode==='pause'||mode==='photo')&&canUseGifts()&&!isHeronZone()&&!wingGlass.active;
 const q=live?sparkFlight.q:island?journal.wick?.fall:null;
 const stolen=live&&sparkFlight.thief;
 const count=(q?.caught||0)+(stolen?.count||0);
 if(!count)return;
 const v=sparkTrim||(sparkTrim=sparkMint(L)),verts=L.mesh.geometry.attributes.position;
 v.root.visible=true;v.lines.clear();v.shine.clear();
 const age=live&&q.marks[q.next-1]&&!CALM?q.t-q.last:8;
 const pure=q.perfect===6&&q.save===2,blue=q.side<0;
 v.pins.geometry=v.dies[+blue];
 for(let i=0;i<count;i++){
    const recovered=stolen?.count?magpiePin(q,stolen,i):null;
    const a=recovered??(i===count-1?age:8);
    const frame=sparkFacet(v,i,verts);
    const scale=.166*ss(.843,1,L.open)*ss(.227,.466,a)*(1+.74*ss(.293,.438,a)*ss(.74,.453,a));
    v.pins.setMatrixAt(i,frame.scale(v.h.setScalar(scale)));
    if(recovered===null&&a<.92)sparkCatchTrail(v,i%2?1:-1,q.t,a,blue);
    const blink=pure&&!CALM?.53+.32*Math.cos((live?q.t:clock)*5-i):0;
    if(blink)v.shine.dot(v.a.x,v.a.y,v.a.z,.54,blue?0x6cefff:0xffe666,blink);
 }
 v.pins.count=count;v.pins.instanceMatrix.needsUpdate=true;
 v.lines.finish();v.shine.finish();
}
