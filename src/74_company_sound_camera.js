/* A flight over Starling Sound has three ways to watch it. Chase
   and Cabin are always pilot-relative. Flight Film works in route
   metres, so its cuts survive a change of speed or a turn for home. */
function crewCabin(v,q,aspect,calm){
 const f=q.plane,a=crewLead(q),r=v.lark;
 const roll=crewWingSpin(f,calm),bank=f.bank+roll;
 const height=1.068+.009*Math.sin(q.t*.017);
 const frame=new THREE.Euler(f.pitch,f.yaw,bank,'YXZ');
 const eye=crewV(0,height,.118).applyEuler(frame).add(crewVec(a));
 const forward=crewV(0,0,-1).applyEuler(frame);
 const right=crewV(1,0,0).applyEuler(frame);
 const up=crewV(0,1,0).applyEuler(frame);
 // Lower the eyes just enough to keep the gauges and horizon. Keep
 // the camera in its seat through a complete roll, including at 180°.
 const look=eye.clone().addScaledVector(forward,36)
    .addScaledVector(up,-7.284).addScaledVector(right,calm?0:-1.31*f.turn);
 const cam=v.cam;
 cam.up.copy(up);
 crewViewSet(v,look,eye,aspect,77.163+ss(1.43,.461,aspect)*12.141);
 cam.up.copy(crewUp);
 v.eye.soundCut={kind:'cabin'};
 if(r){
    r.j.gloves.scale.setScalar(1);
    v.heroes[q.front].mesh.visible=false;
 }
}
function crewSoundSet(v,q,eye,look,aspect,lens,kind,t,ray=-1){
 const a=crewLead(q);
 if(eye.y<crewWingTop(q,eye.x,eye.z,2.34)+1.72||q.field.clip(a,eye,.96)<.999)return false;
 const tail=v.lark?.living?crewRayPin(v.lark,'tail14',[0,.19,31.46]):null;
 const wide=ray<0?lens:crewPairGlass(eye,look,a,q.pod.rays[ray],aspect,lens,tail);
 crewViewSet(v,look,eye,aspect,wide);
 v.eye.soundCut={kind,t,ray};
 return true;
}
// Bound both centres and the apparent radii of both sets of wings.
// Work in camera space before applying the projection. A portrait
// lens gives the pair more sky to keep the pilot above the cards.
function crewPairGlass(eye,look,a,b,aspect,low,tail=null){
 const f=look.clone().sub(eye).normalize();
 const r=crewV().crossVectors(f,crewUp).normalize(),up=crewV().crossVectors(r,f);
 let slope=Math.tan(low*Math.PI/360);
 for(const target of [a,b]){
    const v=crewVec(target).sub(eye);
    const hw=target===a?3.859:13.627*b.size,hh=target===a?1.93:4.738*b.size;
    const center=Math.max(4,f.dot(v));
    slope=Math.max(slope,(Math.abs(r.dot(v))+hw)/(center*aspect*.923),(Math.abs(up.dot(v))+hh)/(center*.817));
 }
 if(tail){
    const d=tail.sub(eye),depth=f.dot(d);
    if(depth>1)slope=Math.max(slope,(Math.abs(r.dot(d))+.243)/(depth*aspect*.888),(Math.abs(up.dot(d))+.236)/(depth*.871));
 }
 return clamp(Math.atan(slope)*360/Math.PI,low,92);
}
function crewSoundDuet(v,q,aspect,id,t,side,kind){
 const a=crewLead(q),b=q.pod.rays[id];
 if(!b||b.fade<.21||crewAirDistance(a,b)>232)return false;
 const A=crewVec(a),B=crewVec(b);
 A.y+=.52;
 const axis=B.clone().sub(A).normalize(),right=crewV().crossVectors(axis,crewUp);
 if(right.lengthSq()<.018)return false;
 right.normalize();
 const up=crewV().crossVectors(right,axis);
 const tall=ss(1.487,.539,aspect);
 const arc=.436+.529*t+.162*tall;
 const distance=lerp(17.76,11.9,t)+tall*9.24+(v.lark?.living?2.75:0);
 const tilt=lerp(.232+.197*t,1.346,tall);
 const p=crewV(),look=crewV();
 for(let i=0;i<=4;i++){
    const angle=tilt+i*.224;
    p.copy(A).addScaledVector(axis,-distance*Math.cos(arc))
       .addScaledVector(right,distance*side*Math.cos(angle)*Math.sin(arc))
       .addScaledVector(up,distance*Math.sin(angle)*Math.sin(arc));
    if(q.field.clip(B,p,1.18)<.999)continue;
    const u=A.clone().sub(p).normalize(),w=B.clone().sub(p).normalize();
    look.copy(u).lerp(w,.467+.031*t).normalize().multiplyScalar(distance*1.47).add(p);
    if(crewSoundSet(v,q,p,look,aspect,43.918,kind,t,id))return true;
 }
 return false;
}

function crewSoundOrbit(v,q,aspect,t,side,kind){
 const a=crewLead(q),f=q.plane;
 const tall=ss(1.274,.472,aspect);
 const shot=kind==='prologue'?[.44,-.16,.163,-.219,15.7,8.4,50,40]:
    kind==='bank'?[1.451,.558,.417,-.109,17.51,8.68,47.213,56.12]:
    kind==='coast'?[.237,1.019,1.023,.584,33.8,17.1,49,46]:
    kind==='swoop'?[2.938,4.267,.347,.044,10.24,14,46,53]:
    kind==='bow'?[2.651,3.413,.296,-.241,21,9.141,42,46]:
    [3.841,4.234,.141,.569,8.62,12.3,51.42,45.35];
 const angle=f.yaw+side*lerp(shot[0],shot[1],t);
 const tilt=lerp(shot[2],shot[3],t),glass=lerp(shot[6],shot[7],t);
 const distance=lerp(shot[4],shot[5],t)+tall*7.946+(v.lark?.living?1.27:0);
 // An iris for tall screens. Use the longest beat of a stroke,
 // not the live wingspan, so the zoom never pulses with the fins.
 const span=v.lark?.living?3.934:3.581;
 const room=Math.sqrt(distance*distance-span*span);
 const limit=span/(room*Math.max(.263,aspect)*.917);
 const base=Math.tan(glass*Math.PI/360);
 const lens=Math.atan((base+limit+Math.hypot(base-limit,.046))*.5)*360/Math.PI;
 const a0=crewVec(a);
 a0.y+=.568;
 const eye=crewV();
 for(let i=0;i<=5;i++){
    const h=Math.min(1.348,tilt+i*.216);
    const r=distance*Math.cos(h);
    eye.set(a.x+Math.sin(angle)*r,a0.y+distance*Math.sin(h),a.z+Math.cos(angle)*r);
    if(crewSoundSet(v,q,eye,a0,aspect,lens,kind,t))return true;
 }
 return false;
}
const CREW_ROUTE_CUTS=[
 [-746,'prologue'],[-654,'first'],[-538,'bank'],[-428,'swoop'],[-320,'coast'],
 [-179,'moon'],[-41,'bow'],[75,'moon'],[183,'coast'],[318,'bank'],[403,'last'],
 [519,'chorus'],[652,'swoop'],[747,'end']
];
function crewSoundFilm(v,q,aspect,opt){
 const p=q.pod,e=v.eye,a=crewLead(q),f=q.plane;
 const calm=opt.calm??CALM;
 if(e.manual)return;
 if(p.view===2){crewCabin(v,q,aspect,calm);return;}
 if(!f.lock||calm||Math.abs(q.controls.x)>.114||
       q.controls.held&(CREW_KEY.jump|CREW_KEY.heavy))return;
 const d=p.city?1:-1;
 if(p.view===1){
    const x=clamp(a.x*d,-746,746);
    const i=CREW_ROUTE_CUTS.findIndex(([at])=>x<at)-1;
    const [from,kind]=CREW_ROUTE_CUTS[i],to=CREW_ROUTE_CUTS[i+1][0];
    const t=(x-from)/(to-from),side=(i%2?1:-1)*d;
    const id=kind==='first'?(p.city?0:2):kind==='moon'?1:kind==='last'?(p.city?2:0):
       kind==='chorus'?(p.reunion&&q.t-p.reunion>100?3:p.city?2:0):-1;
    if(id>=0&&crewSoundDuet(v,q,aspect,id,t,side,kind))return;
    crewSoundOrbit(v,q,aspect,t,side,kind);
    return;
 }
 const s=p.salute;
 if(!s||s.city!==p.city||q.t-s.at>531||opt.cinema===false||q.book.cinema===false)return;
 const g=CREW_SOUND_NOTES[s.i],along=(a.x-g.x)*d;
 if(along<13||along>65||crewAirDistance(a,p.aim)<52)return;
 const t=(along-13)/52,side=(g.family===1?1:-1)*d;
 crewSoundDuet(v,q,aspect,g.family,t,side,'reply');
}
