/* A broken guard exposes the actual die. Cut each face of the relief
   along the quill's diagonal. The ink and the gold are divided too, so
   there is no intact decal floating between the two halves. */
const courtWax=[];
function courtWaxHalf(i,side){
 const card=GUARDIANS[i],s=new Sheet(false).at(0,0,0),angle=Math.PI*.5-1.126;
 const half=side>0?-Math.PI*.5:Math.PI*.5;
 const point=(a,r,z)=>[Math.cos(a)*r,Math.sin(a)*r,z];
 const dark=0x24172f,ember=0xa01b32,brass=0xb94719;
 for(let j=0;j<24;j++){
    const a=half+j*Math.PI/24,b=a+Math.PI/24;
    const band=(r,depth,R,z,colour)=>s.quad(point(a,r,depth),point(a,R,z),point(b,R,z),point(b,r,depth),colour);
    const r=j%2?.938:1,h=j%2?1:.938;
    const lip=point(a,r,0),edge=point(b,h,0);
    s.tri([0,0,-.212],point(a,r,-.164),point(b,h,-.164),dark);
    s.quad(lip,edge,point(b,h,-.164),point(a,r,-.164),j%2?ember:dark);
    s.quad(lip,edge,point(b,.8,.064),point(a,.8,.064),j%2?0xe33320:0xff8151);
    band(.728,.103,.8,.064,j%2?0xffb83b:0xffec83);
    band(.662,.112,.728,.103,brass);
    band(.602,.112,.662,.112,0xffdd78);
    s.tri([0,0,.115],point(a,.603,.112),point(b,.603,.112),card.color);
 }
 s.quad([0,-.948,-.163],[0,-.779,.072],[0,.779,.072],[0,.948,-.163],0xffb129);
 for(const shape of dies[card.seal]){
    const pts=shape.map(([x,y])=>{
       const a=(x-12)*.0481,b=(12-y)*.0481;
       return [a*Math.cos(angle)+b*Math.sin(angle),b*Math.cos(angle)-a*Math.sin(angle),.139];
    });
    for(const tri of earClip(shape)){
       const small=[];
       for(let j=0;j<3;j++){
          const a=pts[tri[j]],b=pts[tri[(j+1)%3]];
          if(side*a[0]>=0)small.push(a);
          if(a[0]*b[0]<0)small.push([0,lerp(a[1],b[1],a[0]/(a[0]-b[0])),.139]);
       }
       for(let j=2;j<small.length;j++)s.tri(small[0],small[j-1],small[j],0xfffacc);
    }
 }
 return s;
}
function courtWaxMake(i){
 const root=branch(court.root),bits=[];
 for(const side of [-1,1]){
    const m=flatModel(courtWaxHalf(i,side),root);
    m.material.transparent=true;m.material.depthWrite=false;
    m.material.forceSinglePass=true;m.renderOrder=14;
    bits.push({m,side});
 }
 return {root,bits};
}
function courtWaxMoment(d,t){
 const {b,p,card}=d;
 if(b.state==='stagger'){
    const angle=toward(p,b),r=.83*card.radius;
    const finish=p.action==='finish'&&!p.spent;
    const remain=1-b.age/b.duration;
    const weight=ss(.041,.267,b.age)*(finish?1:ss(0,.087,remain));
    const take=finish?ss(.096,SWORD_MOVES.finish.wind,p.age):0;
    const rise=CALM?.579:.579*ss(.062,.30,b.age)*(1-take);
    return {x:b.x+Math.sin(angle)*r,y:1.46+rise,z:b.z+Math.cos(angle)*r,
       weight,take,remain,split:0,close:betweenDuelists(d)-card.radius<3.8};
 }
 const blow=d.events.findLast(e=>e.type==='sealbreak');
 if(!blow||t<blow.t||t-blow.t>.617)return;
 const since=t-blow.t;
 return {x:blow.x,y:CALM?2.039:1.46,z:blow.z,weight:ss(CALM?.19:.617,CALM?.031:.224,since),
    take:1,remain:0,split:CALM?0:sat(since/.617),close:true};
}
function courtWaxPrint(v,d,t,live,seal){
 for(const mark of courtWax)if(mark)mark.root.visible=false;
 const cue=live&&courtWaxMoment(d,t);
 if(!cue||!cue.weight)return;
 const {x,y,z,weight,take,remain,split,close}=cue;
 const {lines,shine}=v;
 const {root,bits}=courtWax[d.index]??=courtWaxMake(d.index);
 const push=1-(1-split)**4,drift=CALM?0:Math.sin(t*5.61);
 const k=CALM?.492:weight*(.491+.065*take+.018*drift);
 // Print in front of the creature's folded body. Shortening both
 // the distance and the size preserves the exact projected point.
 const eye=lines.eye,depth=Math.max(.53,1-1.875/eye.distanceTo(root.position.set(x,y,z)));
 root.position.lerp(eye,1-depth);
 root.quaternion.copy(camera.quaternion);
 root.rotateZ(Math.PI*.5-1.126);
 root.visible=true;root.scale.setScalar(k*depth);
 for(const {m,side:s} of bits){
    m.rotation.set(.286*push,-s*1.192*push,-s*push*.861);
    m.position.set(s*(.022+.08*take+push*3.416),s*push*.634-2.517*split*split,.43*push);
    m.material.opacity=weight;
 }
 if(split||!remain)return;
 const a=root.position,plane=edgePlane(lines,a.x,a.y,a.z,k*depth);
 const ready=close&&seal!=='wait';
 if(ready&&seal)courtWaxThread(v,fightingTuck,root,cue,d.b,t,seal);
 shine.dot(a.x,a.y,a.z,4.731*k*depth,ready?0xffd032:0x77fff2,.432*weight);
 const clock=remain*(1-take),bright=ready?edgeGold:edgePearl;
 for(let i=0;i<48;i++){
    const arc=f=>{
       const theta=Math.PI*.5-f*TAU/48;
       return plane(1.26*Math.cos(theta),1.26*Math.sin(theta),.17);
    };
    const left=arc(i),right=arc(i+.91);
    lines.line(...left,...right,.073*depth,.073*depth,bright[0],weight*(1-take));
    if(i<clock*48)lines.line(...left,...right,.043*depth,.043*depth,i%4?bright[2]:bright[3],weight);
 }
}

/* The crease runs all the way out to the nib. Its bow straightens as
   the player commits the strike. Both ends use this frame's matrices. */
function courtWaxThread(v,actor,root,cue,b,t,seal){
 const blade=actor.blade.root;
 if(!blade.visible||!['cut','held','finish'].includes(seal))return;
 const {weight,take}=cue,w=weight*ss(.942,.274,take);
 if(!w)return;
 const tip=court.root.worldToLocal(blade.localToWorld(crewV(.16,.013,-1.91)));
 const start=court.root.worldToLocal(root.localToWorld(crewV(0,-.82,.21)));
 v.shine.dot(tip.x,tip.y,tip.z,1.207,edgeGold[2],.68*w);
 if(CALM)return;
 const span=tip.distanceTo(start),height=ss(.292,2.97,span)*(.417-.328*take);
 if(span<.189)return;
 const lead=(b.age*1.94)%1,curve=crewV().subVectors(tip,start);
 const wing=curve.cross(crewV().subVectors(v.lines.eye,start)).normalize();
 const p=start.clone(),q=crewV();
 for(let j=1;j<=23;j++){
    const u=j/23,arch=Math.sin(Math.PI*u);
    q.copy(start).lerp(tip,u).addScaledVector(wing,height*arch);
    q.y+=.074*arch*Math.sin(u*7.91-t*8.43);
    const light=ss(.196,0,Math.abs(lead-u));
    v.lines.line(p.x,p.y,p.z,q.x,q.y,q.z,.047,.047,edgeGold[0],w*.76);
    const width=.018+.036*light;
    v.lines.line(p.x,p.y,p.z,q.x,q.y,q.z,width,width,light>.18?edgeGold[3]:edgeGold[2],w);
    p.copy(q);
 }
}
