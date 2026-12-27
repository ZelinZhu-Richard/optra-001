/* Inverse kinematics in root space, before camera and actor yaw. The
   far end is pinned to the exact boot contact or weapon socket. The
   bend plane follows the leg's step direction or the leading shoulder.
   Scale is longitudinal only, for a very short last inch of reach. */
const crewDown=crewV(0,-1,0),crewUp=crewV(0,1,0),crewAside=crewV(1,0,0),crewBack=crewV(0,0,1);
function crewPoseLink(b,from,to,radius,span,twist=0){
 const u=to.clone().sub(from),len=Math.max(.0001,u.length());
 b.position.copy(from);
 b.scale.set(radius,len/span,radius);
 b.quaternion.setFromUnitVectors(crewDown,u.divideScalar(len));
 if(twist)b.rotateY(twist);
}
function crewBend(p,t,pole,a,b){
 const axis=t.clone().sub(p);
 const l=Math.max(.0001,axis.length());
 axis.divideScalar(l);
 const out=pole.clone().addScaledVector(axis,-pole.dot(axis));
 if(out.lengthSq()<1e-7){
    out.crossVectors(axis,Math.abs(axis.z)>.94?crewAside:crewBack);
 }
 out.normalize();
 const reach=Math.max(.001,Math.min(l,a+b-.001));
 const u=(a*a-b*b+reach*reach)/(2*reach);
 const h=Math.sqrt(Math.max(.0001,a*a-u*u));
 return p.clone().addScaledVector(axis,u*l/reach).addScaledVector(out,h);
}
function crewChain(j,side,arm,start,end,pole,A,B,wide,twist){
 const bend=crewBend(start,end,pole,A,B);
 const upper=j[(arm?'upper':'thigh')+side],lower=j[(arm?'fore':'knee')+side];
 crewPoseLink(upper,start,bend,wide,arm?.28:.356,twist);
 crewPoseLink(lower,bend,end,wide,arm?.311:.355,twist*.69);
 return bend;
}
function crewBladePose(b,hand){
 const blade=crewV(b.tr,b.th,-b.tf);
 hand.position.set(b.grip.r,b.grip.h,-b.grip.f);
 const face=crewV(Math.cos(b.swing),0,Math.sin(b.swing)).applyAxisAngle(blade,b.flat);
 const side=crewV().crossVectors(blade,face);
 hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(side,blade,face));
}
function crewSetRig(r){
 const j=r.j,i=r.role??r.i,h=crewCuttings[i];
 j.coat.scale.set(h.coat,h.shoulder/.4,h.coat);
 j.skirt.scale.set(h.coat,h.shoulder/.4,h.coat);
 j.neck.position.set(0,h.shoulder+h.neck,-.029);
 j.head.scale.set(h.cap,h.cap,h.cap);
 for(const d of [-1,1]){
    j['foot'+d].scale.set(h.shoe,h.sole/.104,h.shoe);
    j['hand'+d].scale.setScalar(h.mitten);
 }
 r.furls=crewTies[i].map(([id,x,y,z,w,len,d,n],index)=>({
    id,x,y,z,w,len,d,n,index,links:Array.from({length:n+1},(_,k)=>j[id+k])
 }));
}
function crewRig(i,arm=0,ghost=false){
 if(i===8){
    const r=crewIroRig(ghost);
    r.role=8;r.i=0;r.arm=arm;r.j.weapon1=r.j.haft;
    return r;
 }
 if(i>=4)return crewOtherRig(i,arm,ghost);
 const r=crewTailor('company-'+i+'-'+arm,g=>{
    g.joint(null,'root');
    g.joint('root','hip');g.joint('root','chest');
    g.joint('chest','coat',0,0,0,S=>crewTorso(S,i));
    g.joint('chest','neck');
    crewHeads(g,i);crewLegs(g,i);crewSleeves(g,i);crewOrnaments(g,i);
    crewEquip(g,i,arm);
 },CREW_CAST[i].color,ghost);
 r.role=r.i=i;r.arm=arm;crewSetRig(r);return r;
}
function crewStream(r,time,speed,action,turn,wind=0){
 const {j,i}=r;
 if(!i&&!crewPartner(r))j.pack.rotation.set(-.096+speed*.065,-.059,.079+.058*Math.sin(time*4.07));
 if(i===1&&!crewPartner(r)){
    j.pack.rotation.set(-.138,.031,-.505+.037*Math.sin(time*4.7));
    const pt=crewV(0,.241,.183);
    for(let k=0;k<9;k++){
       const b=j['braid'+k],t=k/8,windUp=Math.max(action,speed);
       b.position.copy(pt);
       const bend=lerp(-.412,1.409,ss(0,.56,t))*(1-.791*windUp);
       b.rotation.set(bend+.166*Math.sin(time*3.27-t*5)-.257*windUp,
          .217+.177*Math.cos(time*2.01-t*3.169)-turn*t*.5,.269*Math.sin(t*6.14+time*3.11),'YXZ');
       pt.add(crewBack.clone().applyQuaternion(b.quaternion).multiplyScalar(.101));
    }
 }
 for(const u of r.furls){
    const {x,y,z,len,d,n,index,links}=u,pt=crewV(x,y,z);
    const run=Math.max(speed,action*.971);
    for(let k=0;k<=n;k++){
       const link=links[k],t=k/n,f=ss(0,.3,t);
       link.position.copy(pt);
       const phase=time*(2.81+run*3.61)-t*5.28+index*1.584;
       const i0=i===0,drop=i0?.918:i===3?1.36:1.332;
       const pitch=lerp(i0?-.107:.721,drop,f)*(1-run*.825)+Math.cos(phase)*(.17+t*.178);
       const yaw=d*(i0?.71:.69-.321*f)+.216*Math.sin(phase*.81)+t*(wind*.07-.56*turn);
       link.rotation.set(pitch,yaw,.317*d+.261*t*Math.sin(phase),'YXZ');
       pt.add(crewBack.clone().applyQuaternion(link.quaternion).multiplyScalar(len/n));
    }
 }
}

function crewBowPose(r,a,v){
 const {j}=r,m=crewFormOf(a),age=a.action?.age||0;
 const draw=a.action?.key==='draw',heavy=a.action?.key==='heavy';
 const bow=j['hand-1'],hand=j.hand1;
 const next=m?.strikes.find(e=>age<=e.at);
 const dt=next?next.at-age:Infinity;
 const release=m?.strikes.filter(e=>e.at<=age).at(-1);
 const after=release?age-release.at:1e5;
 const ready=a.action?.readyBow&&age<12?1:v.action;
 const prep=draw?ss(0,60,age):next?ss(heavy?41:13,0,dt):0;
 const group=a.action?.eight?ss(3,34,age)*ss(m.cinema+23,m.cinema-2,age):0;
 const part=ss(0,1,ready)*(1-group),recoil=ss(17,0,after);
 let tilt=.16*Math.cos(v.time*2.38)+.09;
 if(next?.kind==='storm')tilt=.99;
 else if(a.action?.key==='chorus')tilt=-.84;
 else if(draw||ready)tilt=.064;
 const target=a.action?.aim,len=target?Math.max(.1,crewGap(a,target)):.1;
 const pitch=target?clamp(Math.atan2(target.y-a.y-a.height*.702,len),-.7,.74):0;
 bow.position.set(lerp(-.463,.154,part),
    lerp(.971+.032*v.breath,a.height*.702-.011+recoil*.067,part),lerp(-.153,-.714,part));
 bow.rotation.set(.068*(1-part)+pitch*part,-1.582*(1-part)+.043*part,lerp(.672,tilt,part),'YXZ');
 if(group){
    bow.position.x-=.066*group;
    bow.position.y+=.127*group;
    bow.position.z-=.115*group;
    const hold=new THREE.Quaternion().setFromEuler(new THREE.Euler(.081,-1.34,.217,'ZXY'));
    bow.quaternion.slerp(hold,group);
 }
 const line=crewV(0,0,.204+.421*prep+.126*recoil);
 const nock=line.clone().applyQuaternion(bow.quaternion).add(bow.position);
 hand.position.set(.364+.088*v.avoid,1.001-.209*v.pace*v.run-.146*v.avoid,-.217);
 hand.position.lerp(nock,part);
 hand.position.x+=recoil*.167;
 hand.position.z-=part*(1-part)*.44;
 hand.rotation.set(-.423+prep*.377,.37,1.239-.713*part,'ZXY');
 r.nock=line;r.ready=!!(next||draw)&&part>.31;
 r.draw=prep;
}
function crewWrists(r,a,v,b,l){
 const {j,i}=r;
 r.draw=a.action?.key==='draw'?ss(0,crewDrawTime(a),a.action.age):0;
 if(crewPartner(r))crewOtherWrists(r,a,v,b,l);
 else if(i===1)crewBowPose(r,a,v);
 else{
    const off=j['hand-1'];
    crewBladePose(b,j.hand1);
    if(i===2)crewBladePose(l,off);
    else if(i===3){
       const amount=.364-.061*v.action;
       off.position.copy(j.hand1.position).addScaledVector(crewV(b.tr,b.th,-b.tf),-amount);
       off.quaternion.copy(j.hand1.quaternion);off.rotateY(Math.PI*.57);
    }else{
       const p=v.run*v.pace,s=v.action;
       off.position.set(-.331-s*.176-.076*v.avoid,.796+.04*v.breath+.21*v.run+s*.226,
          -.134-.322*p-.18*v.avoid+.25*s*Math.sin(b.swing));
       off.rotation.set(-.21-p*.5,-.21,-.74-s*.51,'ZXY');
    }
 }
 for(const d of [-1,1]){
    const h=j['hand'+d];
    if(a.glide&&!crewWingShot(a)||a.swim||a.hp<=0||v.relax){
       const S=v.size;
       const lift=a.glide?.991:a.swim?.565:.22;
       const point=crewV(d*(a.glide?.32:.328)*S.mitten,S.hip+S.shoulder+(lift-.597)*S.mitten,
          a.glide?-.141:a.swim?-.436+.24*v.pace*d:-.084+.238*v.pace*v.run*d);
       h.position.lerp(point,v.relax||1);h.rotation.set(.07,-.011,d*.53);
    }
 }
}
/* An armorer shows the edge broadside to the buyer. The four
   presentation stances still use the fighting skeleton and sockets. */
function crewPresent(r,v){
 const {j,i}=r;
 const right=j.hand1,left=j['hand-1'],breath=v.breath*.008;
 const rest=(hand,x,y,z,tilt,roll=0)=>{
    hand.position.set(x,y+breath,z);
    hand.rotation.set(.071,roll,tilt,'ZXY');
 };
 if(crewPartner(r))crewOtherPresent(r,v,rest);
 else if(i===0){
    rest(right,.458,.785,-.269,-.339,-.31);
    rest(left,-.29,.861,-.053,-.969);
 }else if(i===1){
    rest(left,-.506,1.063,-.261,.153,1.322);
    rest(right,.293,1.008,-.246,.739);
 }else if(i===2){
    rest(right,.444,1.012,-.31,-.351,-.214);
    rest(left,-.433,.998,-.238,2.846,.146);
 }else{
    rest(right,.618,1.943,-.272,Math.PI+.24,.093);
    rest(left,-.433,1.024,-.13,-.217);
    right.position.y=2.052;
 }
}
function crewPlant(r,a,v,d){
 if(v.stroke)return crewSwimFoot(r,v,d);
 const {j,i}=r,S=v.size,foot=j['foot'+d],stride=a.stride;
 const pace=v.pace*d,pump=Math.cos(stride)*d,vault=v.leap*(d>0?.269:.153);
 const reach=.397*Math.pow(S.thigh/.36,.723),support=i===1?-1:1;
 const lift=v.run*Math.max(0,pump)**1.13;
 const stance=1.59+.68*v.action+.72*v.avoid;
 const step=v.run*pace*reach;
 const forward=v.dirz*step,sway=v.dirx*step*.71;
 const range=(v.action*.176+.106)*(1-v.run)*support*d*(1-.58*v.relax);
 const contact=crewV(d*S.stance*stance+sway,S.sole+lift*.229+vault,-range-forward+lift*.061-v.leap*d*.181);
 if(v.tuck){
    contact.y+=v.tuck*(d===1?.268:.158);
    contact.z+=v.tuck*(d===1?.241:.402);
 }
 if(a.glide){contact.y+=.031;contact.z=.432+.115*d;}
 if(a.hp<=0){contact.x*=1.23;contact.z+=d*.213;}
 if(v.floor&&a.ground&&!a.swim){
    const t=crewPoint(a,contact.x,0,-contact.z);
    contact.y+=clamp(v.floor(t.x,t.z,a.y+.29)-a.y,-.164,.193);
 }
 const fieldAngle=a.climb||a.travel?crewFieldFoot(r,a,v,d,contact):null;
 foot.position.copy(contact);
 foot.rotation.set(-lift*.826-v.leap*.48-(a.glide?.395:0),-d*(.163+v.action*.221)+v.run*v.dirx*-.417,0,'YXZ');
 if(fieldAngle)foot.rotation.set(...fieldAngle,'YXZ');
 const src=crewV(d*S.stance,0,0).applyQuaternion(j.hip.quaternion).add(j.hip.position);
 crewChain(j,d,false,src,contact,crewV(d*(.293+.283*v.action),0,-1),
    S.thigh,S.shin,S.leg,-d*(.121+.264*v.action));
}
function crewPose(r,a,time,options={}){
 if(r.role===8)return crewKeeperPose(r,a,time,options);
 const {j,i}=r,role=r.role??i,S=crewCuttings[role],old=i===3;
 const b=role!==1?crewBlade(a):null,l=crewTwoHands(a)?crewBlade(a,-1):null;
 const lead=b?.arc?.alpha>=(l?.arc?.alpha||0)?b:l;
 const m=crewFormOf(a),u=a.action,age=u?.age||0;
 const avoid=u?.key==='dodge'?ss(0,8,age)*ss(48,23,age):0;
 const action=m&&u.key!=='dodge'?ss(0,Math.min(11,m.strikes[0]?.at||11),age)*ss(m.total,m.total-16,age):0;
 const relax=options.relax||0,leap=!a.ground?ss(0,14,a.flight):0;
 const gait=Math.hypot(a.vx,a.vz),inv=1/Math.max(.001,gait);
 const run=ss(.12,6.4,gait)*(1-leap)*(1-action*.74);
 const dirx=(a.vx*Math.cos(a.yaw)-a.vz*Math.sin(a.yaw))*inv;
 const dirz=-(a.vx*Math.sin(a.yaw)+a.vz*Math.cos(a.yaw))*inv;
 const pace=Math.sin(a.stride),breath=Math.sin(time*2.674+i);
 const impact=ss(0,9,a.flash),fallen=a.hp<=0?ss(0,24,a.fallen):0;
 const v={size:S,breath,pace,run,dirx,dirz,impact,avoid,action,leap,time,relax,floor:options.floor};
 r.mesh.position.set(a.x,a.y,a.z);r.root.rotation.set(0,a.yaw,0,'YXZ');
 const rw=b?.arc?.alpha||0,lw=l?.arc?.alpha||0,both=Math.min(rw,lw);
 const pivot=(rw*Math.sin(b?.swing||0)+lw*Math.sin(l?.swing||0))/Math.max(1,rw+lw);
 const twist=lead?.arc?-pivot*(old?.83:.874):role===1?-1.032:old?-.417:-.302;
 const salute=u?.eight?ss(2,33,age)*ss(m.cinema+21,m.cinema-1,age):0;
 const spin=lerp([.138,-.431,.243,-.276][i]*(1-run),lerp(twist,-.091,salute),action)+.217*pace*run;
 const shift=avoid*Math.sin(angDiff(a.yaw,u?.heading||0));
 const raise=m?.cinema?ss(0,m.cinema*.58,age)*ss(m.cinema+18,m.cinema,age):0;
 const compression=((i===1?.078:.118)*action+.243*avoid+.215*fallen-.096*raise)*S.thigh/.361;
 const dy=S.hip-compression+run*(.011-.054*Math.cos(a.stride*2))+.007*breath;
 const lean=.154*run+(i===1?-.082:.166)*action+.54*avoid+.81*fallen-.154*impact;
 j.hip.position.set(.027*pace*run+.096*shift,dy,-.068*action+.033*impact);
 j.hip.rotation.set(-.016,spin*.36,-.022*pace*run,'YXZ');
 j.skirt.rotation.set(-.074-.063*run,.068*pace*run,.021*pace);
 j.chest.position.copy(j.hip.position);
 j.chest.position.z-=both*.052;
 if(i===1)j.chest.position.x-=.057*action;
 j.chest.rotation.set(-.065-lean-.022*breath,spin,-shift*.312-.104*action*pivot+.029*pace*run,'YXZ');
 j.neck.rotation.set(.067+lean*.68-.055*impact+breath*.022,-spin*.72+.091*Math.sin(time*.713)*(.86-action),
    .034*Math.cos(time*1.4)+.117*pivot,'YXZ');
 if(role>=4)crewOtherPose(r,a,v,b,l,spin);
 crewFacePose(r,time,Math.max(impact,action),options.talk||0);
 crewWrists(r,a,v,b,l);
 if(a.climb||a.travel)crewFieldStance(r,a,v);
 if(options.reach){
    const {side,point,amount}=options.reach;
    const palm=j['hand'+side];
    palm.position.lerp(r.root.worldToLocal(point.clone()),amount);
    palm.rotation.set(-.924,-.188*side,side*1.046);
    j.neck.rotation.x-=amount*.234;
 }
 if(options.hold){
    const {points,strength,bend}=options.hold;
    j.hip.position.y-=.221*bend;j.chest.position.y-=.211*bend;
    j.chest.rotation.y=lerp(j.chest.rotation.y,-.121,bend);
    j.chest.rotation.x+=.047*bend;
    for(const d of [-1,1]){
       const hand=j['hand'+d];
       const p=r.root.worldToLocal(points[d>0?1:0].clone());
       const shoulder=crewV(d*S.span,S.shoulder,0).applyQuaternion(j.chest.quaternion).add(j.chest.position);
       const reach=p.sub(shoulder).clampLength(.117,S.upper+S.lower+.047);
       hand.position.lerp(reach.add(shoulder),strength);
       hand.rotation.set(-.37,-.546*d,d*1.178);
    }
 }

 if(a.swim&&a.hp>0&&!a.travel&&!a.climb&&!a.action)crewSwimPose(r,a,v);
 if(options.spring&&!a.action)crewSpringPose(r,v,options.spring);
 if(options.display)crewPresent(r,v);
 if(options.read)crewLetterPose(r,v,options.read);
 if(options.ember)crewLastMatchPose(r,v);
 if(options.friends)crewTakeHand(r,a,options.friends.t);
 for(const d of [-1,1]){
    crewPlant(r,a,v,d);
    const start=crewV(d*S.span,S.shoulder,0).applyQuaternion(j.chest.quaternion).add(j.chest.position);
    const end=j['hand'+d].position;
    const reach=end.distanceTo(start);
    if(reach>S.upper+S.lower)start.lerp(end,Math.min(.079,reach-S.upper-S.lower)/reach);
    crewChain(j,d,true,start,end,v.stroke?crewSwimElbow(v,d):crewV(d*(.74+.32*action),-.67+.26*run,.86),
       S.upper,S.lower,S.arm,d*.083);
 }
 crewPoseGear(r,a,v);
 crewStream(r,time,run,Math.max(action,leap,avoid),spin,options.wind||0);
 r.show.set(a.fade,impact*.729,Math.max(.91*r.draw,raise,.37*action,.36*(a.blaze||a.haste?1:0)),+r.ghost);
 return r;
}
