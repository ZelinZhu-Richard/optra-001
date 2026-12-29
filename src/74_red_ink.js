/* The same letter travels all the way out and back. The grip,
   tip, rebound and wing all use the posed blade, in world space. */
function redBurst(v,p,u,color,radius){
 if(u<0||u>=1)return;
 const r=radius*Math.sin(u*1.58);
 const s=radius*(1-u);
 v.shine.dot(p.x,p.y,p.z,4.133*s,color,.821);
 if(CALM)return;
 const facing=camera.quaternion;
 const a=crewV(),b=crewV();
 for(let j=0;j<17;j++){
    const angle=j*2.39991+u*.514;
    const dx=Math.cos(angle),dy=Math.sin(angle),z=.081*Math.sin(j*4.11);
    const w=(.41+.71*hash2(711,j))*r;
    a.set(dx*w*.627,dy*w*.627,z).applyQuaternion(facing).add(p);
    b.set(dx*w,dy*w,z*2).applyQuaternion(facing).add(p);
    wickStitch(v,a,b,.026*s,.002,j%2?color:0xfff5bf,1-u);
    if(!(j%3))v.lines.star(b.x,b.y,b.z,.029*s,.104*s,color,1-u,angle);
 }
}
function redReply(v,q,m,head,tip){
 const n=q.tick,yaw=redBearing(q),left=m.at-n;
 const hit=m.hit||m.at+1,d=n-hit;
 const travel=ss(-151,-2,d),u=ss(0,28,d);
 const pass=m.wing?ss(m.wing,m.free,n):0;
 const charge=m.hit?ss(0,redGold,d):0;
 const silver=redDeflect(left)===2||m.cut&&redDeflect(m.at-m.cut)===2;
 const mark=charge===1?0xffc628:charge||silver?0x81fbff:0xff4f1e;
 const letter=v.letter;
 if(d>=0&&m.hit)redBurst(v,tip,d/38,silver?0xa4ffff:0xffae27,silver?1.487:.858);
 if(m.wing&&n>=m.free){
    redBurst(v,head,(n-m.free)/67,0xffd044,q.gold&1<<q.next?3.941:2.618);
    return;
 }
 const hold=m.hit?ss(redLast+23,redLast,d):ss(39,4,d);
 const size=ss(-168,-132,d)*hold;
 if(size<.005)return;
 const goal=tip.clone();
 if(!m.cut)goal.copy(redFrame(yaw,m.side*.854,1.488,1.191));
 if(!m.hit&&d>0)goal.lerp(redFrame(yaw,m.side*6.107,1.766,-4.871),ss(0,46,d));
 const at=goal.clone().lerp(head,1-travel);
 const curve=Math.sin(Math.PI*travel);
 at.y+=1.291*curve;
 if(d>0&&m.hit){
    at.y+=u*(.341+.316*charge);
    at.lerp(head,pass);
    at.y+=Math.sin(Math.PI*pass)*1.18;
 }
 const ink=charge===1?0xffba27:0xc9fcff;
 if(m.hit&&d>=0&&pass<1)wickStitch(v,tip,at,.028,.052,ink,.88);
 if(!CALM||pass>0){
    const link=d<0?head:tip;
    const from=at.clone().lerp(link,pass?.527:.337);
    wickStitch(v,from,at,.001,.127,mark,.14,.79);
 }
 const scale=size*(.713+.248*curve+.163*charge);
 letter.visible=true;
 letter.position.copy(at);letter.scale.setScalar(scale);
 letter.rotation.set(.129,yaw,(CALM?.08:clamp(d*.023,-1.656,.497)+pass*3.14)*m.side,'YXZ');
 v.shine.dot(at.x,at.y,at.z,scale*5.777,mark,.877);
 // Hold a silver crescent at the point of interception. Its ends
 // touch at the end of the window, matching the lower gauge.
 const ring=charge?1-.429*charge:1+.976*ss(1,106,left);
 const strength=ss(125,84,left)*ss(.788,.107,pass)*size;
 if(strength>0){
    const radius=CALM?.727:.891*ring;
    const vec=a=>crewV(Math.cos(a)*radius,Math.sin(a)*radius,0).applyQuaternion(camera.quaternion).add(at);
    for(let j=0;j<22;j++){
       const ang=j*TAU/22;
       const a=vec(ang),b=vec(ang+TAU/22*.957);
       wickStitch(v,a,b,.027,.022,mark,strength*(silver||charge===1?.934:.474));
       if(j%11===0)v.lines.star(a.x,a.y,a.z,.044,.162,ink,strength,0);
    }
 }
}
function redAlly(v,q,m,head,tip){
 const n=q.tick,d=n-m.hit,side=q.side;
 if(!m.hit||d<0)return;
 const sweep=m.wing?ss(0,42,n-m.wing):0;
 const follow=m.wing?ss(0,72,n-m.free):0;
 const fly=m.wing?ss(72,16,n-m.free):ss(189,105,d);
 if(fly<=0)return;
 const wing=ss(0,69,d),yaw=redBearing(q);
 const wide=ss(1.138,.497,camera.aspect);
 const bank=(1-.313*wide)*(-m.side);
 const up=CALM?0:.287*Math.sin(d*.059);
 const p=redFrame(yaw,bank*(2.934+1.38*(1-wing)),1.477+up+wing*.792,2.338+wing*2);
 const g=tip.clone().lerp(head,.88);g.y+=.222;
 p.lerp(g,sweep);
 p.y+=1.194*Math.sin(sweep*Math.PI);
 p.lerp(redFrame(yaw,bank*7.478,9.387,18.227),follow);
 const face=yaw+m.side*(.381-.961*sweep+.997*follow);
 const span=fly*wing*(3.897+.911*sweep)*(1-.192*wide)*(side<0?1:1.216);
 const r=v.allies[side]??=replySchool(v.root,side);
 replyGuide(r,side,p,face,.167+.391*follow,bank*(.227-.883*sweep),span,n*STEP,
    .63,.27+.73*sweep,.518*m.side,CALM);
 const tail=replyTail(r,side);
 v.shine.dot(tail.x,tail.y,tail.z,span*.728,side<0?0x33edff:0xffb726,.534);
}
function redLoose(v,i,at,yaw,bank,f,t,gold){
 const bird=v.birds[i]??=crossBird(v.root);
 bird.position.copy(at);
 bird.scale.setScalar(f);bird.visible=f>.003;
 bird.rotation.set(.158,yaw,bank,'YXZ');
 const flap=CALM?.416:.271+.719*Math.cos(t*11.763+i*1.924);
 for(const {s,leaf} of bird.wings)leaf.rotation.z=flap*s;
 v.shine.dot(at.x,at.y,at.z,f*4.716,gold?0xffbc12:0xff7041,.56);
}
function redFlock(v,q){
 const n=q.tick,yaw=redBearing(q);
 for(let i=0;i<3;i++){
    const m=q.marks[i],d=m.side,age=n-m.free;
    if(!(q.lit&1<<i))continue;
    const drift=ss(0,122,age),end=ss(1511,1706,n);
    const span=i===2?5.456:3.91,wide=ss(1.193,.461,camera.aspect);
    const p=redFrame(yaw,d*span*(1-.39*wide),
       1.092+i*.341+end*1.809+(CALM?0:.312*Math.cos(n*.037+i)),
       1.496+i*1.773+end*4.733);
    if(age<122){
       const from=redHead(q,m);p.lerp(from,1-drift);
       p.y+=1.537*Math.sin(drift*Math.PI);
    }
    let size=ss(0,19,age)*(.584+.482*(1-drift)),face=yaw+.173*d;
    const join=ss(1602,1707,n);
    if(join){
       const nest=redNest(i);
       p.lerp(nest.p,join);
       face+=angDiff(nest.yaw,face)*join;
       size=lerp(size,.442,join);
    }
    redLoose(v,i,p,face,lerp(.247*d,-.312,join),size,clock,!!(q.gold&1<<i));
 }
}
