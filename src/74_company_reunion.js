/* The bell keeper at the quay, her mother inside the stopped minute,
   then the two of them on a roof moving over the sea. The first line
   uses the very same character the player can walk up to. */
function crewArchiveCast(v,part){
 const cast=v.kin||(v.kin={});
 if(cast[part])return cast[part];
 const r=part==='keeper'?crewEnemyRig('orla'):part==='hart'?crewEnemyRig('aster'):crewArchiveRelative(part==='mara');
 v.sc.add(r.mesh);
 v.live.push(()=>crewDropRig(r));
 return cast[part]=r;
}
function crewArchiveSpeaking(t,line=0){
 const u=t+.277*line;
 return ss(.072,.239,t)*ss(5.31,4.836,t)*ss(-.84,-.143,Math.sin(u*4.503))*
    (.557+.298*Math.sin(u*22.1)+.14*Math.sin(u*47.391));
}
function crewArchiveQuay(v,t,h=null){
 const r=crewArchiveCast(v,'mara'),o=r.o,p=CREW_ARCHIVE_DESK;
 o.x=p.x-1.261;o.y=p.y;o.z=p.z+.295;
 if(h&&crewGap(o,h)<.457)return o;
 const gaze=h?ss(9.82,2.79,crewGap(h,o)):1;
 const yaw=h?-.406+angDiff(crewYaw(o,h),-.406)*gaze:-.719;
 crewCivilPose(r,t,yaw,h?0:.164,h?0:crewArchiveSpeaking(t),h?.417*gaze:0);
 r.aperture.w=0;
 r.j.head.rotation.x+=.056;
 const tilt=h?.188:.418;
 const bob=.992+.016*Math.cos(t*2.431);
 const cards=r.j.cards;
 cards.scale.setScalar(1);cards.rotation.x=tilt;
 cards.position.set(-.147,bob,-.359);
 const palm=r.j['hand-1'];
 crewArchiveReach(r,-1,crewV(-.227,bob-.075,-.336));
 palm.rotation.set(.261,.036,1.263);
 if(!h){
    crewArchiveReach(r,1,crewV(.044,bob-.056,-.341));
    r.j.hand1.rotation.set(.378,.11,-1.491);
 }
 return o;
}
function crewArchiveReach(r,side,target,k=1,hug=0){
 const {o,j}=r,arm=j['hand'+side];
 const to=arm.position.clone().lerp(target,k);
 const shoulder=crewV(.176*o.width*side,.34,0).applyQuaternion(j.chest.quaternion).add(j.chest.position);
 const axis=to.clone().sub(shoulder);
 if(axis.length()>.629)to.copy(shoulder).addScaledVector(axis.normalize(),.629);
 crewChain(j,side,true,shoulder,to,crewV(side*(.65+1.362*hug),-.91+.821*hug,.69-hug*.54),.297,.304,1,.071*side);
 arm.position.copy(to);
 arm.rotation.set(-.833*k,.151*side,side*(.13-.91*k));
}
function crewArchiveFamily(v,m,t,reach=0,hug=0,speaker='',speak=0,home=false){
 const P=(x,y,z)=>crewArchiveWorld(m,x,y,z-(home?2.352:0),crewV());
 const sep=lerp(.509,.204,hug);
 const offset=-.122*hug;
 for(const d of [-1,1]){
    const part=d<0?'orla':'mara',r=crewArchiveCast(v,part);
    const at=P(d*sep,0,d*offset);
    Object.assign(r.o,at);
    const yaw=m.yaw+d*(2.038-.382*hug);
    crewCivilPose(r,t,yaw,-d*(.372-.418*hug),speaker===part?speak:0);
    r.aperture.w=0;
    const j=r.j;
    if(j.cards)j.cards.scale.setScalar(.001);
    if(hug)crewArchiveSteps(r,d,m.yaw,hug,sep,offset);
    j.chest.rotation.x-=.037*reach+.044*hug;
    j.head.rotation.z+=d*(.061+.192*hug);
    j.head.rotation.y+=d<0?-.414*hug:.057*hug;
    j.head.rotation.x+=.053-.117*d+.053*reach;
    for(const side of [-1,1]){
       const front=side===-d;
       const x=lerp(d*(front?.079:.103),-d*(d<0?.331:.354),hug);
       const y=lerp(front?.947:1.086,(d<0)===front?1.297:.914,hug);
       const z=lerp((front?.311:.016)+.024*d,(front?.194:-.194)-d*offset,hug);
       const to=P(x,y+.009*Math.sin(t*2.6),z);
       to.sub(at).applyAxisAngle(crewUp,-yaw).multiplyScalar(1/r.o.scale);
       crewArchiveReach(r,side,to,reach,hug);
       const hand=j['hand'+side];
       hand.rotation.set(lerp(1.471,1.399,hug)*reach,lerp(-side*.437,side*1.318,hug)*reach,.241*side*reach,'YXZ');
       j['eye'+side].scale.y*=1-.869*hug;
       j['brow'+side].rotation.z-=side*(.084+.244*reach+.103*hug);
    }
 }
}
function crewArchiveKeeper(v,m,t,flourish,talk){
 const r=crewArchiveCast(v,'keeper');
 const o=crewArchiveWorld(m,0,0,-3.184);
 Object.assign(o,{kind:'orla',yaw:m.yaw+Math.PI,id:1,hp:1,height:4.144,angry:0,fallen:0,
    vx:0,vz:0,stride:0,age:0,flash:0,stun:0,open:0,second:false,phase:'rest',salute:flourish});
 crewEnemyPose(r,o,t+.611);
 r.aperture.w=0;
 r.j.head.rotation.x-=.079;
 r.j.mouth.scale.y=1+2.944*talk;
 r.j.mouth.position.y=-.116-.005*talk;
 for(const d of [-1,1])r.j['brow'+d].rotation.z+=d*(talk*.188+flourish*.268);
 return r;
}
function crewArchiveFamilyFrame(v,q,m,shot,t,aspect){
 const P=(x,y,z)=>crewArchiveWorld(m,x,y,z,crewV());
 const low=aspect<.86,wide=aspect>1.86;
 const u=ss(0,7.2,t),talk=CALM?0:crewArchiveSpeaking(t,1);
 const b=CALM?5:t,lean=ss(.19,2.977,b);
 let at,eye,fov=39,dy=low?-.159:-.106;
 if(shot==='archiveWings'){
    const r=crewArchiveCast(v,'hart'),p=P(0,0,0);
    const o=crewBody(-36,p.x,p.y,p.z,m.yaw+Math.PI,.524,3.3,7);
    Object.assign(o,{friend:true,kind:'aster',guide:true,loose:15,age:0,open:0,angry:0,phase:'rest',
       tint:0,head:0,kneel:.32*(1-lean),look:.231*(1-lean),second:false,bank:0});
    crewHartGround(q,o,CREW_STAG_SCALE);
    crewEnemyPose(r,o,t);r.root.scale.setScalar(CREW_STAG_SCALE);r.aperture.w=0;
    crewDawnPose(v,r,t,ss(.316,2.911,b));
    const d=lerp(6.674,7.847,ss(.013,3.136,b))*Math.max(1,1.243/Math.max(.691,aspect));
    const turn=.661-.917*ss(0,6.71,b);
    at=P(0,2.121-.137*u,-.219);
    dy=low?-.143:-.079;
    eye=P(d*Math.sin(turn),lerp(1.893,3.987,lean)+1.772*u,d*Math.cos(turn));
    fov=42.926;
 }else if(shot==='archiveWharf'){
    const o=crewArchiveQuay(v,t);
    at=crewV(o.x,o.y+1.477,o.z);
    eye=crewV(o.x+1.319-u*.63,o.y+1.404+.206*u,o.z-2.071+.199*u);
    fov=35.921;
    const g=v.glass||(v.glass=crewArchiveScope(v));
    g.feet.visible=true;g.turn.rotation.y=crewYaw(CREW_ARCHIVE_DESK,m)+Math.PI;
 }else if(shot==='archiveKeeper'||shot==='archiveGuard'){
    const face=shot==='archiveKeeper';
    crewArchiveKeeper(v,m,t,face?0:.279+.347*lean,face?talk:0);
    if(face){
       at=P(.004,3.634,-3.163);eye=P(-1.265+.717*u,3.537+.162*u,.743-.639*u);
       fov=34.243;
    }else{
       at=P(.031,3.413,-3.184);eye=P(4.55-3.773*u,1.659+.476*u,8.126-.613*u);
       fov=42.161+(low?11.37:0);
    }
 }else if(shot==='archiveDaughter'||shot==='archiveMother'){
    const child=shot==='archiveDaughter';
    const d=child?1:-1;
    crewArchiveFamily(v,m,t,child?.61+.369*lean:.591*lean,0,child?'mara':'orla',talk);
    at=P(d*.498,child?1.559:1.502,0);
    eye=P(-d*(.844-.159*u),child?1.452+.092*u:1.679-.153*u,1.369-.158*u);
    fov=34.075;
 }else if(shot==='archiveHands'){
    crewArchiveFamily(v,m,t,lean);
    at=P(0,1.019+.031*u,.167);eye=P(.277-u*.356,1.381+.271*u,1.536-.103*u);
    fov=31.385;
 }else if(shot==='archiveHug'||shot==='archiveHome'){
    const close=shot==='archiveHug';
    const hug=close?ss(.316,2.862,b):1;
    crewArchiveFamily(v,m,t,1,hug,close?'orla':'mara',talk);
    at=P(-.038,close?1.317:1.175,.016);
    eye=close?P(-.854+1.431*u,1.412+.183*u,3.37-.832*u):P(.627+1.827*u,1.047+.158*u,4.394+2.732*u);
    fov=close?32.917:35.293;
 }else if(shot==='archiveLetters'){
    crewArchiveFamily(v,m,t,0);
    at=P(.093,1.211,0);eye=P(6.473-9.66*u,5.328-3.274*u,8.192-.745*u);
    fov=42.515;
 }else return null;
 if(low){eye.lerp(at,-.127/Math.max(.442,aspect));fov+=3.768;}
 if(wide)fov+=3.44;
 return {at,eye,fov,dy};
}
/* One card for every birthday. On the wide shot they descend
   in two loose spirals. Keep the reverse angles clear at eye height. */
function crewBirthdayCards(fx,m,t,arrival=false,quiet=false){
 const {paint,add}=fx;
 const P=(x,y,z)=>crewArchiveWorld(m,x,y,z,crewV());
 const colors=[0xffe9ae,0xffe7d0,0xfeeac7,0xffcc93,0xfff8db,0xffca99,0xfab8a3];
 for(let i=0;i<57;i++){
    const side=i%2?1:-1;
    const a=i*2.3919,rest=i/57,seed=i%7;
    const r=1.339+4.326*(1-rest*rest);
    const sun=.783+.149*Math.sin(i*2.381);
    const delay=arrival?Math.max(0,t-.066*i):10;
    const u=ss(0,3.146,delay),f=ss(.412,1,u);
    const angle=a+side*((1-u)*3.693+.404*Math.sin(4*delay+a)*(1-f));
    const hovering=quiet?.042:(.148+Math.sin(2.7*t+a)*.096)*(.087+.913*sun);
    const y=.087+hovering+.035*(i%3)+(1-u)*(5.473+sun*3.477);
    const radius=r+(1-u)*(1.78+.682*Math.sin(a));
    const o=P(Math.sin(angle)*radius,y,Math.cos(angle)*radius);
    const flutter=quiet?.073:.22;
    const bank=(1-u)*.671*Math.sin(4.7*t+a)+.133*Math.cos(i*6.34);
    const across=crewV(Math.cos(a),bank,Math.sin(a)).normalize();
    const arc=(1-f)*1.698+.148+flutter*Math.sin(t*2.314+a);
    const up=crewV(-across.z,0,across.x).normalize().applyAxisAngle(across,arc);
    const size=.19+.038*Math.sin(i*4.67);
    const point=(x,y)=>o.clone().addScaledVector(across,size*x).addScaledVector(up,size*y);
    const L=point(-1,-.623),R=point(1,-.623),B=point(1,.623),A=point(-1,.623);
    const color=colors[seed];
    paint.band(L,R,B,A,color,.99);
    paint.dash(A,o,.009,0xb05537,.86);
    paint.dash(B,o,.009,0xb05537,.86);
    paint.card(o,.039,.042,i%3?0xbe192a:0xff700e,.994,1,.732,across,up);
    if(!quiet){
       const light=.431+.389*Math.cos(a+t*2.924);
       add.card(o,.27,.25,0xffb04e,light*.59);
       const at=o.clone();at.y+=.236+(1+Math.sin(i*32.91+t*.96))*.918;
       add.card(at,.038,.072,0xffdd85,light,1);
    }
 }
}
// Transfer the weight to the near shoe, then let the other catch up.
// Each sole remains planted on the same plank between steps.
function crewArchiveSteps(r,d,yaw,hug,x,z){
 const {j,o}=r;
 const start=d*2.038,end=d*1.656,turn=j.root.rotation.y-yaw;
 for(const i of [-1,1]){
    const forward=i===-d,progress=forward?ss(0,.575,hug):ss(.406,1,hug);
    const foot=crewV(i*.161*o.width,.091,i*.06);
    const a=foot.clone().applyAxisAngle(crewUp,start).multiplyScalar(o.scale).add(crewV(.509*d,0,0));
    const b=foot.clone().applyAxisAngle(crewUp,end).multiplyScalar(o.scale).add(crewV(.204*d,0,-.122*d));
    const to=a.lerp(b,progress).sub(crewV(x*d,0,z*d)).multiplyScalar(1/o.scale).applyAxisAngle(crewUp,-turn);
    const lift=Math.sin(progress*Math.PI);
    to.y+=.085*lift;
    crewChain(j,i,false,crewV(.106*o.width*i,j.chest.position.y,0),to,crewV(.182*i,.133,-.996),.358,.36,1,.078*i);
    const shoe=j['shoe'+i];shoe.position.copy(to);
    shoe.rotation.set(.21*lift,lerp(start,end,progress)-turn-.184*i,0,'YXZ');
 }
}
