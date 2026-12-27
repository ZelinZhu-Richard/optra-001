/* The Last Post. Shots belong to their subjects. Only the eye and the
   framing puppet in a reading insert can move independently of a run. */
function crewLastFocus(a,r=0,h=0,f=0){
 return crewVec(crewPoint(a,r,h,f));
}
function crewLastGlass(v,q,aspect,at,eye,glass,fit=[],shift=0,lift=0){
 const tall=ss(1.5,.479,aspect),r=crewV().subVectors(eye,at).normalize();
 const wide=crewV().crossVectors(crewUp,r).normalize(),up=crewV().crossVectors(r,wide);
 // Pick the shortest dolly that keeps all the requested points.
 // Use the same limits in a close phone frame and a wide screen.
 shift*=1-.91*tall;
 const slope=Math.tan(glass*Math.PI/360)*(1+.491*tall);
 const kx=aspect*slope*(.932-Math.abs(shift)*2);
 const ky=slope*(.839-Math.abs(lift)*2);
 let depth=eye.distanceTo(at);
 for(const [p,radX,radY=radX] of fit){
    const offset=crewV().subVectors(p,at),z=offset.dot(r);
    depth=Math.max(depth,z+(Math.abs(offset.dot(wide))+radX)/kx,z+(Math.abs(offset.dot(up))+radY)/ky);
 }
 eye.copy(at).addScaledVector(r,depth);
 // A tilt just above the waves can put an extended track under
 // them on a phone. Keep the camera on the same side of the water.
 if(q.field.key==='bellwater')eye.y=Math.max(eye.y,q.field.sea+.693);
 if(q.thread)eye.y=Math.max(eye.y,.631);
 crewViewSet(v,at,eye,aspect,Math.atan(slope)*360/Math.PI,shift,lift);
 v.eye.cut=.671;
}
function crewLastRead(v,q,aspect,t,end){
 const a=crewLead(q),r=v.heroes[q.front];
 const pose={...a,fade:1,ground:true,wet:false,glide:false,swim:false,stun:0,action:null,climb:null,
    yaw:end?-2.77:-1.33,vx:0,vy:0,vz:0};
 const page={t:.442+t,look:true};
 crewPose(r,pose,t,{read:page,wind:2.716,relax:1});
 crewHoldPage(v,pose,page);
 const u=ss(0,2.61,t),h=pose.height;
 const at=crewLastFocus(pose,0,lerp(page.rise+.103,h*.807,u),.193-u*.11);
 const eye=crewLastFocus(pose,.729-.859*u,h*.76+.063-.174*u,1.124+u*.955);
 const face=crewLastFocus(pose,0,h*.9,.026);
 crewLastGlass(v,q,aspect,at,eye,44,[[face,.253,.235],[v.script.root.position,.295,.129]],end?.06:-.056,.034);
 v.eye.cut=.97;
}
function crewLastFlight(v,run,m,aspect){
 const {q}=run,a=crewLead(q),f=q.plane,t=m.t;
 v.postCloud=ss(1205,1260,t);
 if(!f)return crewLastRead(v,q,aspect,t/120,false);
 if(t<517){
    const u=ss(287,521,t);
    const at=crewLastFocus(a,0,.32,0);
    const eye=crewLastFocus(a,-4.4-6.44*u,1.423-1.576*u,4.16+5.11*u);
    crewLastGlass(v,q,aspect,at,eye,48,[[at,2.972,1.89]],-.137,.046);
 }else if(t<893){
    const u=(t-517)/376;
    const at=crewLastFocus(a,-1.4+1.34*u,-1.214,2.182);
    const eye=crewLastFocus(a,-12.776+8.3*u,11.12-8.38*u,-13.311+4.741*u);
    crewLastGlass(v,q,aspect,at,eye,54,[[crewVec(a),3.24,1.324]],.083,0);
 }else{
    const u=ss(888,1260,t),g=f.runway;
    const at=crewLastFocus(a,0,1.22,5.163);
    const eye=crewLastFocus(a,2.9-3.78*u,1.19+.679*u,-10.31);
    crewLastGlass(v,q,aspect,at,eye,56,[[crewVec(a),3.14,2.133],[crewVec(g),3.5,3.5]],.014,0);
 }
}
function crewLastChime(v,run,m,aspect){
 const {q}=run,a=crewLead(q),t=m.t,stop=q.field.stops[7];
 v.postmark=t-821;
 if(v.postmark>0){
    const dusk=ss(863,1196,t);
    crewTone(v,a,(q.clock+v.postmark)*CREW_DT,{...q.climate,night:lerp(q.climate.night||0,.948,dusk)});
    v.key.color.lerp(crewPigment(0xff995e),dusk);
 }
 if(t<326){
    const k=t/326,at=crewLastFocus(a,.168,1.16,7.517);
    const eye=crewLastFocus(a,8.47-6.06*k,2.74+k*1.07,-6.791);
    crewLastGlass(v,q,aspect,at,eye,57,[[crewVec(a),1.732,1.227],[crewVec(stop),3,3]]);
 }else if(t<622){
    const k=ss(326,622,t),at=crewLastFocus(a,0,1.33,0);
    const eye=crewLastFocus(a,3.248-4.882*k,.816-.24*k,5.614-1.971*k);
    crewLastGlass(v,q,aspect,at,eye,49,[[at,1.297,1.186]],-.1,.036);
 }else if(t<849){
    const k=ss(622,818,t),at=crewLastFocus(a,0,1.272,0);
    const eye=crewV(a.x+3.18,a.y+6.15-4.58*k,a.z+3.01);
    crewLastGlass(v,q,aspect,at,eye,52,[[at,1.179,1.472]],.127,.025);
 }else if(t<1112)crewLastRead(v,q,aspect,(t-849)/120,true);
 else{
    const k=ss(1100,1328,t);
    const at=crewV(3.5,49.582+23*k,-146.3);
    const eye=crewV(28.731+36.23*k,56.539+59.34*k,-76.73+97.09*k);
    crewLastGlass(v,q,aspect,at,eye,51,[[crewVec(stop),18.8,7.6]]);
 }
}
function crewLastCamera(v,run,m,aspect,calm=false){
 const {i,q}=run;
 crewFollow(v,q,1/30,aspect,{snap:true,calm,cinema:true});
 if(calm)return;
 if(i===0)crewLastFlight(v,run,m,aspect);
 if(i===1)crewLastLune(v,run,m,aspect);
 if(i===2)crewLastHart(v,run,m,aspect);
 if(i===3)crewLastChase(v,run,m,aspect);
 if(i===4)crewLastOrla(v,run,m,aspect);
 if(i===5)crewLastTies(v,run,m,aspect);
 if(i===6)crewLastOwl(v,run,m,aspect);
 if(i===7)crewLastChime(v,run,m,aspect);
 crewSightline(v,q);
}

function crewLastChase(v,run,m,aspect){
 const {q}=run,a=crewLead(q),t=m.t,o=q.archive.pose;
 const mid=crewV(a.x,a.y+2.031,a.z);
 if(t<118){
    const k=ss(0,247,t);
    const eye=crewV(a.x-6.623+9.451*k,a.y+5.321-3.41*k,a.z-5.311-1.915*k);
    crewLastGlass(v,q,aspect,mid,eye,47,[[mid,1.913,2.031]],.1);
 }else if(t<253){
    const k=ss(118,252,t);
    const eye=crewV(a.x-8.961+9.183*k,a.y+3.91-2.19*k,a.z+4.281+3.216*k);
    crewLastGlass(v,q,aspect,mid,eye,53,[[mid,2.516,2.297]],-.073);
 }else if(t<483){
    const k=ss(255,521,t);
    const eye=crewV(a.x-6.192+2.275*k,a.y+1.139,a.z-6.728+k);
    crewLastGlass(v,q,aspect,mid,eye,51,[[mid,2.021,1.927]],-.106,.042);
 }else if(t<833){
    const k=ss(462,874,t);
    const at=crewV(o.x-4.12,o.y+3.84,o.z+2.39);
    const eye=crewV(o.x-41.237+58.128*k,5.618+8.27*k+ss(1.42,.56,aspect)*16.163,o.z+55.547);
    crewLastGlass(v,q,aspect,at,eye,53,[[at,28.528,23.631],[mid,2.23]],.027,-.043);
 }else if(t<1054){
    const k=ss(833,1054,t);
    const eye=crewV(a.x+3.488-1.079*k,a.y+2.031-1.148*k,a.z+6.615+k);
    crewLastGlass(v,q,aspect,mid,eye,54,[[mid,2.213,1.926]],.092);
 }else{
    const k=ss(1054,1319,t);
    const eye=crewV(a.x+17.763-17.713*k,a.y+7.39+3.32*k,a.z+18.323-6.247*k);
    const at=crewV(a.x-1.91,a.y+3.131-2.45*k,a.z-2.913);
    crewLastGlass(v,q,aspect,at,eye,53,[[mid,2.213,1.926]],-.067);
 }
}

function crewLastLune(v,run,m,aspect){
 const {q}=run,a=crewLead(q),t=m.t,o=q.pod.rays[1];
 v.postCloud=ss(64,1,t);
 if(t<177){
    const k=t/177,at=crewLastFocus(a,0,.507,4.91);
    const eye=crewLastFocus(a,-1.68-1.963*k,1.97+3.771*k,-9.831-2.37*k);
    crewLastGlass(v,q,aspect,at,eye,52,[[crewVec(a),3.23,1.61]],-.021);
 }else if(t<754){
    crewSoundDuet(v,q,aspect,1,ss(177,754,t),1,'moon');
 }else if(t<1003){
    const k=ss(754,1003,t),p=o.size;
    const at=crewLastFocus(o,0,0,p*1.891);
    const eye=crewLastFocus(o,(-14.73+15.284*k)*p,(-6.987+9.332*k)*p,(17.471+10.45*k)*p);
    crewLastGlass(v,q,aspect,at,eye,53,[[crewVec(o),9.718*p,3.051*p]],.047,.031);
 }else{
    crewCabin(v,q,aspect,false);
 }
}
function crewLastHart(v,run,m,aspect){
 const {q}=run,a=crewLead(q),t=m.t,o=q.foes[0];
 if(!o)return;
 if(t<132){
    const k=t/132;
    const at=crewLastFocus(a,0,1.203,0);
    const eye=crewLastFocus(a,1.841-.551*k,1.229-.141*k,1.613+1.917*k);
    crewLastGlass(v,q,aspect,at,eye,43,[[at,.664,.413]],.098);
 }else if(t<336){
    const k=ss(139,369,t);
    const at=crewLastFocus(o,0,3.712,1.788);
    const eye=crewLastFocus(o,2.162+1.423*k,3.07-1.792*k,6.277+3.611*k);
    crewLastGlass(v,q,aspect,at,eye,48,[[at,1.819,2.163]],-.106);
 }else if(t<803){
    const k=ss(338,808,t),p=crewVec(a),b=crewVec(o);
    const at=p.clone().lerp(b,.469);at.y+=2.131;
    const eye=crewV(at.x-8.403-1.633*k,1.13+.62*k,at.z+4.272-9.716*k);
    crewLastGlass(v,q,aspect,at,eye,48,[[p,1.467,1.081],[b,1.418,.231]],-.043);
 }
}

function crewLastOrla(v,run,m,aspect){
 const {q}=run,a=crewLead(q),t=m.t,o=q.archive.guard;
 const P=(x,y,z)=>crewArchiveWorld(q.archive.pose,x,y,z,crewV());
 const b=crewLastFocus(a,0,1.177),h=crewLastFocus(o,0,1.895);
 if(t<193){
    const k=ss(0,171,t);
    const at=b.clone().lerp(h,.649);
    crewLastGlass(v,q,aspect,at,P(-10.29+4.816*k,2.713-1.478*k,5.933-6.011*k),48,
       [[h,1.361,1.641],[b,.649,1.035]],-.072);
 }else if(t<252)return;
 else if(t<398){
    const k=ss(248,391,t);
    const at=P(.45,1.245,2.448+2.811*k);
    crewLastGlass(v,q,aspect,at,P(-4.31,11.81-3.7*k,5.64+6.44*k),52,[[b,.999],[h,1.216]]);
 }else if(t<584){
    const k=(t-398)/186;
    const at=P(1.324,1.493,6.131);
    crewLastGlass(v,q,aspect,at,P(8.493-1.934*k,2.381-1.585*k,4.421+1.791*k),46,[[b,.719],[h,1.138,1.698]]);
 }else if(t<638)return;
 else if(t<931){
    const k=ss(636,940,t);
    const at=P(1.237,1.574,6.281);
    crewLastGlass(v,q,aspect,at,P(-4.777-1.884*k,1.682+1.093*k,2.551+7.091*k),45,
       [[b,.881,1.144],[h,1.424,1.756]],.042);
 }else if(t<1167){
    const k=ss(931,1167,t);
    const at=P(1.12,1.317,6.43);
    crewLastGlass(v,q,aspect,at,P(7.204-1.846*k,4.938-4.391*k,10.11-4.881*k),47,[[b,.911,.987],[h,1.251,1.356]]);
 }else{
    const k=ss(1164,1354,t);
    const at=P(1.016,1.771,6.013);
    crewLastGlass(v,q,aspect,at,P(6.863-4.721*k,1.707+11.41*k,10.311+13.581*k),53,[[b,1.431,1.396]]);
 }
}

function crewLastTies(v,run,m,aspect){
 const {q}=run,a=crewLead(q),t=m.t,g=q.thread;
 const b=crewThreadPlayer(q,1),o=g.bird;
 const A=crewLastFocus(a,0,1.192),B=crewLastFocus(b,0,.928),O=crewLastFocus(o,0,1.85);
 if(t<196){
    const k=ss(0,237,t);
    const eye=crewV(-11.328+4.516*k,5.747+1.847*k,-11.821+3.424*k);
    const at=A.clone().lerp(O,.427);
    crewLastGlass(v,q,aspect,at,eye,55,[[A,1.724],[O,4.551,3.317]]);
 }else if(t<501){
    const k=ss(189,503,t);
    const eye=crewV(13.647-2.33*k,5.112-3.906*k,3.451-5.132*k);
    const at=crewV(1.032,1.481,4.22);
    crewLastGlass(v,q,aspect,at,eye,52,[[A,1.542],[O,1.937]],.068);
 }else if(t<675)return;
 else if(t<831){
    const k=ss(666,843,t);
    const at=A.clone().lerp(O,.472);
    crewLastGlass(v,q,aspect,at,crewV(5.113-4.679*k,5.731-2.571*k,-9.143-5.189*k),52,[[A,1.152],[O,2.217]]);
 }else if(t<1001){
    const k=ss(830,1041,t);
    const eye=crewV(10.771-11.928*k,17.62+4.231*k,-19.23+8.526*k);
    const at=crewV(0,1.865,1.144);
    crewLastGlass(v,q,aspect,at,eye,59,[[A,1.65],[B,1.65],[O,2.21]]);
 }else{
    const k=ss(1004,1271,t);
    const at=crewV(5.933,1.762,.476);
    const eye=crewV(8.323-4.706*k,5.179-4.227*k,-8.521+2.265*k);
    crewLastGlass(v,q,aspect,at,eye,53,[[A,.971,1.293],[O,1.62]],-.074);
 }
}
function crewLastOwl(v,run,m,aspect){
 const {q}=run,a=crewLead(q),t=m.t,f=q.plane,w=f.sky.mission.index;
 if(!w||v.eye.indexCut)return;
 if(t>=1310){
    const k=ss(1405,1500,t);
    const b=w.body,at=crewVec(b);
    const eye=crewLastFocus(b,-13.14+28.846*k,56.994+36.143*k,69.531-31.02*k);
    crewLastGlass(v,q,aspect,at,eye,48,[[at,38,21]]);
    return;
 }
 if(t>415&&t<712||t>894&&t<1046)return;
 const moon=w.body,k=t<415?t/415:t<927?(t-712)/182:(t-1046)/265;
 const A=crewVec(a),O=crewVec(moon);
 const d=O.clone().sub(A).normalize(),side=crewV().crossVectors(d,crewUp).normalize();
 const up=crewV().crossVectors(side,d).normalize();
 const alt=t<415?4.936-7.363*k:t<927?10.537-4.765*k:9.113-12.538*k;
 const sway=t<415?12.912-8.396*k:t<927?-11.863+4.729*k:-12.194+22.848*k;
 const eye=A.clone().addScaledVector(d,-10.16).addScaledVector(side,sway).addScaledVector(up,alt);
 const at=eye.clone().lerp(A,.86).lerp(O,.104);
 const wide=crewPairGlass(eye,at,a,{...moon,size:2.325},aspect,53);
 crewLastGlass(v,q,aspect,at,eye,wide,[[A,3.167,1.16],[O,21.366,13.198]]);
}
