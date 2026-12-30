/* The brass ferrules from Under Her Wing. The two shrouds of each
   glove pull on opposite ends of the same bar. Its sockets live in
   the old elbow space, so even the first pose after a seek is enough. */
function sparkBar(){
 const s=new Sheet(false);
 s.ring(5,.0147,-.067,.0147,.067,0x6e2822,0x461427);
 for(let k=-2;k<=2;k++){
    const h=k*.024;
    s.ring(5,.0154,h-.0019,.0155,h+.0019,0xf6a339,0xce6326);
 }
 for(const d of [-1,1]){
    s.ring(6,.018,d*.057,.022,d*.071,0xb64612,0xefa32b);
    s.ring(6,.022,d*.071,.02,d*.081,0xffde72,0xffc63c);
    s.ring(6,.02,d*.081,.009,d*.089,0xffba39,0xe27214);
    s.disc(12,.009,d*.089,0x923419,d);
 }
 return s;
}
function sparkRivet(){
 const s=new Sheet(false);
 s.ring(4,.075,0,.062,.005,0xd3281c,0xa11619,.15);
 s.ring(6,.062,.005,.042,.007,0x691d23,0x8c2123);
 s.ring(5,.042,.007,.034,.018,0xffcc52,0xffde7c);
 s.ring(5,.034,.018,.013,.019,0xe48821,0xfbc141);
 s.disc(10,.013,.019,0x82221d);
 return s;
}
function sparkBrass(leaf){
 const root=branch(leaf.grp),make=(s,n)=>{
    const obj=flock(s,n,{shadow:false});
    root.add(obj);return obj;
 };
 const bars=make(sparkBar(),2),rivets=make(sparkRivet(),4);
 const into=new THREE.Matrix4(),wrist=new THREE.Matrix4(),rod=new THREE.Matrix4();
 const up=crewV(0,1,0),p=crewV(),v=crewV(),a=crewV(),b=crewV();
 const plane=new THREE.Quaternion(),twist=new THREE.Quaternion();
 const corners=leaf.mesh.geometry.attributes.position;
 const kit={root,bars,rivets,focus:0,
    pose(q,toss){
       leaf.grp.updateWorldMatrix(true,false);
       into.copy(leaf.grp.matrixWorld).invert();
       kit.focus=q.save?ss(.072,.312,q.saveAge)*ss(2.184,1.424,q.saveAge):0;
       kit.size=Math.max(.0001,ss(.136,.736,leaf.open));
       kit.toss=toss;
       root.visible=true;
       bars.instanceMatrix.needsUpdate=rivets.instanceMatrix.needsUpdate=true;
       return kit;
    },
    attach(start,end,hand,side,edge,anchor,release){
       const i=side<0?0:1;
       const load=side<0?ss(.171,.253,kit.toss):1;
       const r=Math.max(.0001,kit.size*load*(1-ss(0,.727,release)));
       // The glove curls about its own Y axis. Its centre sits five
       // millimetres below the curled pads, like the film crossbar.
       if(edge<0){
          twist.setFromAxisAngle(up,-side*.28);
          plane.setFromAxisAngle(p.set(1,0,0),Math.PI/2).multiply(twist);
          p.set(0,0,-.005*r).applyQuaternion(plane);
          wrist.compose(p,plane,v.setScalar(r));
          if(release)hand.updateWorldMatrix(true,false);
          rod.multiplyMatrices(into,hand.matrixWorld).setPosition(start).multiply(wrist);
          bars.setMatrixAt(i,rod);
       }
       start.set(0,.076*edge,0).applyMatrix4(rod);
       // Read the actual triangle through the changing canopy. A fold
       // can turn over, so carry the signed underside along with it.
       const h=anchor-anchor%3;
       p.fromBufferAttribute(corners,h);
       a.fromBufferAttribute(corners,h+1).sub(p);
       b.fromBufferAttribute(corners,h+2).sub(p);
       v.crossVectors(b,a).normalize();
       if(v.lengthSq()<.5)v.set(0,-1,0);
       plane.setFromUnitVectors(up,v);
       setInst(rivets,i*2+(edge>0?1:0),end.x,end.y,end.z,plane,kit.size);
    }};
 return kit;
}
// Keep the nine etched panels and their baked light samples in order.
// A separate ring rises out of the existing wax stamp, with a bead
// of foil pinched into each of its ten corners.
function sparkSealingWax(h){
 const s=new Sheet(false).at(0,-.243,-1.354,Math.PI,Math.PI/2+.54);
 const slope=1-Math.cos(Math.PI/10);
 s.ring(10,.279,.134,.284,.145,0x991021,0xbe2017,slope);
 s.ring(10,.284,.145,.278,.151,0xe62f0d,0xf93b15,slope);
 s.ring(10,.278,.151,.269,.154,0xffb027,0xffdf77,slope);
 s.ring(10,.269,.154,.258,.152,0xf3360d,0xe62412,slope);
 s.ring(10,.258,.152,.246,.138,0x9f170f,0xbd150e,slope);
 for(let i=0;i<10;i++){
    const knot=(a,r,height)=>[r*Math.cos(a),height,r*Math.sin(a)];
    const a=i*TAU/10;
    const l=knot(a-.037,.26,.154),r=knot(a+.037,.26,.154);
    const outer=knot(a,.272,.16),inner=knot(a,.241,.144);
    s.tri(l,inner,outer,0xffec95).tri(outer,inner,r,0xffbd39);
 }
 const lip=h.leaf.press(-1,h.body,s);
 lip.castShadow=false;
 return lip;
}
