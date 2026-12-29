/* Follow the spark from the last wax seal to the hand, then into the two
   halves of the real folded letter. All the endpoints below are sampled
   after the cloth and the two versions of the courier have been posed. */
function laceRig(parent,L){
 const root=branch(parent);
 const grid=new Int16Array(leafCount);
 for(let i=0;i<L.table.length;i++)grid[L.table[i]/3]=i;
 return {root,grid,ink:chaseInk(root,12,432),light:chaseGlows(root,13,74),
    needle:crewV(),hand:crewV(),head:crewV(),p:crewV(),prev:crewV(),
    into:new THREE.Matrix4(),paper:new THREE.Matrix4()};
}
function laceAge(q){
 if(q.open)return q.t-q.opened;
 if(!q.queued)return null;
 // During a rewind the actual input may predate the visible tape.
 // The fold itself always starts at the same simulation tick.
 return Math.min(0,q.t-.42);
}
function laceHand(v,r,elbow){
 const tip=r?.plunge?.mesh.visible&&r.plunge.j['part1/0/2'];
 const p=v.hand;
 if(tip)tip.localToWorld(p.set(-.01,-.111,.014));
 else elbow.localToWorld(p.set(0,-.286,0));
 return p.applyMatrix4(v.into);
}
function lacePaper(v,x,z,out){
 const i=v.grid[z*leafCols+x];
 return out.fromBufferAttribute(v.verts,i).applyMatrix4(v.paper);
}
// Draw in the bird's frame with the width of the thread in metres.
// The bend is always on the open sky side of the two hands.
function laceSpool(v,age,catching,manual){
 const {p,prev,ink,light,needle}=v;
 const reach=ss(.001,.079,catching);
 const fade=ss(.379,.129,age)*(manual?.947:.47);
 if(!reach||!fade)return;
 const curl=ss(.237,0,age),span=needle.length(),bend=Math.min(span*.43,.284);
 const width=(manual?.013:.008)*fade;
 const twist=age*22.3;
 for(let j=-1;j<=1;j++){
    const color=!j?0xffffd5:j===1?0xffc32f:0xff7623;
    prev.setScalar(0);
    for(let i=1;i<=21;i++){
       const f=reach*i/21,mid=Math.sin(f*Math.PI);
       const a=twist-6.8*f;
       p.copy(needle).multiplyScalar(f);
       p.y+=mid*bend*(.393+curl*.536+j*.231*Math.cos(a));
       p.x+=mid*bend*(j*.243*Math.sin(a)-.12);
       p.z+=mid*bend*(.254+j*.25*Math.cos(a));
       const w=width*(j?.62:1)*(.66+.34*mid);
       ink.line(prev.x,prev.y,prev.z,p.x,p.y,p.z,w,w,color,fade);
       if(!j&&!(i%4))light.dot(p.x,p.y,p.z,.262,0xff9017,.62*fade);
       prev.copy(p);
    }
    if(!j){
       const y=ss(.27,.024,age)*(.115+.046*Math.cos(twist));
       ink.star(p.x,p.y,p.z,y*.174,y,0xfffeed,fade,twist*.096);
       light.dot(p.x,p.y,p.z,.493+y,0xff9e1c,.83*fade);
    }
 }
}
function laceWing(v,age,d,m){
 const {p,prev,head,ink,light}=v;
 const run=ss(.114,.449,age)*6+ss(.449,.713,age)*8;
 const trail=ss(.114,.267,age)*ss(.922,.516,age);
 if(!trail)return;
 // From the centre seam along the leading edge to each wingtip.
 // Turn the two corners onto the chord, stitch by stitch. One small
 // turn is worth preserving even if its two endpoints are almost touching.
 lacePaper(v,6,0,head);
 const at=(n,out)=>lacePaper(v,6+d*Math.min(6,n),Math.max(0,n-6),out);
 const first=Math.max(0,Math.floor(run-6));
 at(first,prev);
 for(let n=first+1;n<=14&&n-1<run;n++){
    at(n,p);
    const f=Math.min(1,run-n+1);
    head.lerpVectors(prev,p,f);
    const a=(1-(run-n+1)/7)**2*trail;
    const w=(.006+.017*a)*m;
    const {x,y,z}=prev;
    ink.line(x,y,z,head.x,head.y,head.z,w*.64,w,0xffdc37,a*.73,trail);
    ink.line(x,y,z+.002,head.x,head.y,head.z+.002,w*.42,w*.53,0xfffeed,a,trail);
    light.dot(head.x,head.y,head.z,.612*m,0xff9813,.88*a);
    prev.copy(p);
 }
 const {x,y,z}=head;
 const k=ss(.347,.443,age)*ss(.643,.461,age);
 const bright=trail*m*(.433+.48*k)*(.735+.265*ss(.48,1,camera.aspect));
 ink.star(x,y,z,.056*bright,.624*bright,0xfff1a4,trail,age*4.51*d,3);
 ink.star(x,y,z,.032*bright,.861*bright,0xfffef4,trail,.078*d);
 light.dot(x,y,z,1.814*bright,0xffbc2a,.91*trail);
}
function laceDraw(stage,f,r,L,elbow,bird){
 if(stage.lace)stage.lace.root.visible=false;
 const q=f.q,age=laceAge(q);
 if(CALM||q.t<0||age===null||age>=.922)return;
 const v=stage.lace||(stage.lace=laceRig(stage.root,L));
 const {root,ink,light,needle}=v;
 root.visible=true;
 root.position.copy(bird.position);
 root.quaternion.copy(camera.quaternion);
 root.updateWorldMatrix(true,false);
 v.into.copy(root.matrixWorld).invert();
 ink.clear();light.clear();
 const manual=q.queued||q.manual;
 const catching=age<0?q.t-(f.stamp??-sparkLaunch):q.opened<.43?q.t:age;
 needle.copy(laceHand(v,r,elbow));
 if(L.grp.visible&&age>0){
    L.grp.updateWorldMatrix(true,false);
    v.verts=L.mesh.geometry.attributes.position;
    v.paper.multiplyMatrices(v.into,L.grp.matrixWorld);
    needle.lerp(lacePaper(v,6,0,v.p),ss(.034,.115,age));
    for(const d of [-1,1])laceWing(v,age,d,manual?1:.68);
 }
 laceSpool(v,age,catching,manual);
 ink.finish();light.finish();
}

/* The first cuff lets go just before the second one reaches its cord.
   Only the doll swings under the bridle. Do not put the impulse in the
   steering integrator or move the courier's recorded centre of mass. */
function lacePull(w,q){
 const a=q.t-q.opened;
 const catchR=ss(.012,.19,a),catchL=ss(.026,.271,a),swing=ss(.134,.618,a);
 if(swing<1){
    const drop={};
    sparkDivePose(drop,q.t);
    for(const k in drop){
       const arm=k==='aRx'||k==='aRz'||k==='eR'?catchR:
          k==='aLx'||k==='aLz'||k==='eL'?catchL:swing;
       w[k]=lerp(drop[k],w[k],arm);
    }
 }
 const palm=ss(.108,.217,a)*ss(.387,.226,a);
 const taut=ss(.196,.369,a)*ss(.648,.366,a);
 const kick=ss(.311,.571,a)*ss(.986,.571,a);
 const curl=ss(.092,.293,a)*ss(.769,.26,a);
 w.aLz-=.247*palm;w.eL+=.245*palm;
 w.eR+=.218*taut;w.eL+=.094*taut;
 w.tx+=.128*taut-.05*kick;
 w.bx+=.432*taut-.063*kick;
 w.by+=.116*taut-.055*kick;
 w.bz+=.112*taut;
 w.hx-=.358*taut+.126*kick;
 w.lLx-=.291*curl-.576*kick;w.kL-=.374*kick;
 w.lRx-=.097*curl-.184*kick;w.kR-=.432*taut-.133*kick;
}
function laceLook(r,q,eye){
 const a=q.t-q.opened,j=r.j;
 const squint=ss(.141,.292,a)*ss(.427,.298,a);
 const relief=ss(.357,.591,a)*ss(1.142,.693,a);
 const look=ss(1.142,.516,a);
 j.neck.rotation.z+=.126*relief;
 j.neck.rotation.y-=.254*relief;
 j.mouth.scale.y=1+.48*relief+.38*squint;
 for(const d of [-1,1]){
    const lid=j['eye'+d],brow=j['brow'+d];
    lid.scale.y*=1-squint*.834+relief*.147;
    brow.position.y+=.009*relief-.004*squint;
    brow.rotation.z+=d*(.144*squint-.109*relief);
 }
 crewHillGaze(r,eye,look);
}
