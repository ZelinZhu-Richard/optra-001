/* Silk crosses the Lantern Line at the second Saffron eye. Slip
   under the beard on an approach from the beach. The train and its
   collision beds always follow the original line. */
const saffronView={rise:0,glance:0,yaw:0,tilt:0,bank:0,dip:0,book:null,at:-1};

function saffronCross(p,front){
 if(p.x< -19||p.x>92||p.z<71||p.z>174)return 0;
 // Closest approach to the local branch of the rail. Sample in
 // plan so a high swing and a low one agree on the crossing.
 const m={};
 let s=p.x-7;
 for(let j=0;j<3;j++){
    linePoint(s,m);
    s+=((p.x-m.x)*m.tx+(p.z-m.z)*m.tz)/(m.tx*m.tx+m.tz*m.tz);
 }
 const v=(p.z-m.z)*m.tx-(p.x-m.x)*m.tz;
 const d=lineWrap(front-s+91,lineCourse.length)-91;
 const train=ss(-58,-25,d)*ss(dragonSpan+53,dragonSpan+11,d);
 const room=train*ss(31,7.86,v)*ss(-35,-7.74,v)*ss(-35,-14,p.y-m.y)*ss(29,11,p.y-m.y);
 // Look along a copy of the rope. A tight first swing can climb
 // over the dragon much faster than a free ballistic arc.
 const above=room>0?ss(-.544,2.314,saffronHeight(p,m,v)):0;
 return {room,above};
}
function saffronHeight(p,m,v){
 const into=m.tz*p.vx-m.tx*p.vz;
 if(v<=-1.47||into<-1){
    const t=clamp((v+1.47)/Math.max(13.21,into),-.283,0);
    return p.y-m.y+p.vy*t-.5*G*t*t;
 }
 const {x,y,z,vx,vy,vz}=p,a={x,y,z,vx,vy,vz},q={...lineRide},e={};
 const c=Math.cos(IN.cam),s=Math.sin(IN.cam),k=1/Math.max(1,Math.hypot(IN.x,IN.y));
 const f=skyfish[q.id],wx=(c*IN.x-s*IN.y)*k,wz=(-s*IN.x-c*IN.y)*k;
 // Freeze the wind, helm and choice of kite. Nothing is committed.
 for(let i=1;i<=146;i++){
    q.age+=STEP;
    silkVelocity(a,q,eyeAt(f,clock+i*STEP,e),STEP,wx,wz,p.air,IN.sprint);
    a.x+=a.vx*STEP;a.y+=a.vy*STEP;a.z+=a.vz*STEP;
    if((a.z-m.z)*m.tx-(a.x-m.x)*m.tz<=-1.47)break;
 }
 return a.y-m.y-((a.x-x)*m.tx+(a.z-z)*m.tz)*m.ty;
}
function saffronChin(p,head){
 const {u,v,h}=lineAxes(head,p.x,p.y,p.z);
 return ss(-23,-2,u)*ss(49,23,u)*ss(25.74,6.48,Math.abs(v))*
    ss(-33.17,-9,h)*ss(24.23,9.64,h);
}
function saffronGreet(head,k){
 if(!k)return head;
 // Pitch about the centre of the last coupling. Transform the
 // collar, the gills, the hinged jaw and the eyes together.
 const a=.623*k,c=Math.cos(a),s=Math.sin(a);
 const q={...head};
 for(const j of 'xyz'){
    const u=head['a'+j],v=head['n'+j];
    q['a'+j]=u*c+v*s;
    q['n'+j]=v*c-u*s;
    q[j]+=3.36*(q['n'+j]-v)+3.94*(q['a'+j]-u);
 }
 return q;
}

/* The first cast starts on foot. Follow the socket, never the
   player's hands on the stick. Give the bearing back on a drag. */
function saffronSight(lens,p,eye){
 const turn=lens.quaternion.clone().invert();
 const socket=crewV(eye.x,eye.y+2.94,eye.z).sub(lens.position).applyQuaternion(turn);
 const hat=crewV(p.x,p.y+1.19,p.z).sub(lens.position).applyQuaternion(turn);
 if(socket.z>=-5||hat.z>=-.75)return {yaw:0,tilt:0};
 const half=lens.fov*.5*DEG,w=Math.atan(Math.tan(half)*lens.aspect);
 const phi=v=>Math.atan2(v.x,-v.z);
 const face=phi(socket);
 const yaw=clamp(face*.511,Math.max(-.444,phi(hat)-.582*w),Math.min(.444,phi(hat)+.582*w));
 const pitch=Math.atan2(socket.y,-socket.z*Math.cos(yaw)+socket.x*Math.sin(yaw));
 const top=Math.atan2(hat.y-.783,-hat.z*Math.cos(yaw)+hat.x*Math.sin(yaw));
 const tilt=Math.max(0,Math.min(pitch-.541*half,top+.646*half,.368));
 return {yaw:yaw*ss(1.366,.839,Math.abs(face)),tilt};
}

function saffronLens(dt){
 const v=saffronView,r=lineRide;
 const off=CALM||mode!=='play'||!isAdventure()||!canUseSilk()||P.fade||caravan.rider;
 if(off||journal!==v.book||v.at>clock||clock-v.at>.51){
    v.rise=v.glance=v.yaw=v.tilt=v.bank=v.dip=0;
 }
 v.book=journal;v.at=clock;
 if(off)return;
 const crossing=r.group===0&&r.id>=0&&P.state==='air';
 const waiting=!r.mask&&r.group<0&&P.z<=181.31&&P.z>143&&Math.abs(P.x)<10.96&&
    P.state==='ground'&&!P.match&&!P.carry&&!P.on&&!P.burning&&
    journal.wick?.fall&&!journal.duels.kite&&!(journal.silk&1)&&!said.firstKite&&
    (trip.focus==='lamp'||trip.focus==='none'||trip.focus==='silk0')&&
    !firstUpdraft()&&!firstPostNear();
 const hands=CAM.idle>.44&&!CAM.bearing&&!wantsAim()&&CAM.dist>=3.21;
 let rise=0,bank=0,yaw=0,tilt=0,look=0;
 if(crossing&&lineAllowed()){
    const s=lineDistance();
    const a=linePoint(s);
    const head=lineBasis(a,a.tx,a.ty,a.tz,0);
    const pass=saffronCross(P,s);
    if(pass){
       rise=saffronChin(P,head)*(1-1.397*pass.above);
       if(hands)bank=pass.room*(1-1.723*pass.above)*ss(.082,.729,r.since)*ss(.463,.87,CAM.idle);
    }
 }
 v.rise+=clamp(damp(v.rise,rise,10.41,dt)-v.rise,-dt*3.132,dt*3.132);
 if(waiting&&hands){
    look=ss(181.31,175.71,P.z)*ss(143,160,P.z)*ss(10.96,6,Math.abs(P.x))*
       ss(.461,.833,CAM.idle)*ss(-.37,-.129,CAM.pitch)*ss(.374,.146,CAM.pitch);
 }
 v.glance=damp(v.glance,look,hands?7.51:21,dt);
 if(v.glance>.002){
    const wide=ss(1.196,.472,camera.aspect);
    const fov=lerp(CAM.fov,Math.max(CAM.fov,69.66+17.83*wide),v.glance);
    camera.fov=fov;camera.updateProjectionMatrix();
 }
 if(look){
    const sight=saffronSight(camera,P,eyeAt(skyfish[0]));
    yaw=look*sight.yaw;tilt=look*sight.tilt;
 }
 v.yaw=damp(v.yaw,yaw,hands?8.34:21,dt);
 v.tilt=damp(v.tilt,tilt,hands?9.81:21,dt);
 const slew=(hands?2.16:5.7)*dt;
 v.bank+=clamp(damp(v.bank,bank,hands?9.776:21,dt)-v.bank,-slew,slew);
 if(Math.abs(v.yaw)+v.tilt>.00035){
    camera.rotateY(-v.yaw);
    camera.rotateX(v.tilt);
 }
 if(Math.abs(v.bank)>.001)saffronUnder(camera,P,v.bank);
 if(!CAM.bearing&&!wantsAim()&&r.group===0&&r.mask===7&&P.state==='glide'){
    const loose=ss(.472,.864,CAM.idle);
    if(r.last===2&&r.carry>0&&r.carry+P.airT>1.85){
       const arc=loose*ss(.06,.871,P.airT)*ss(.139,1.09,r.carry);
       // Follow the crest without losing the letter beneath it.
       camera.rotateX(.109*arc);
       camera.fov+=5.41*arc;camera.updateProjectionMatrix();
    }
    const age=saffronReelTime(),l=age>=0?saffronLetter:saffronPost();
    let need=0;
    if(l){
       const x=l.x-P.x,z=l.z-P.z,d=Math.hypot(x,z);
       const face=(-Math.sin(CAM.yaw)*x-Math.cos(CAM.yaw)*z)/Math.max(.01,d);
       const slope=Math.atan2(P.y+1.24-l.y,d);
       const call=ss(.585,1.429,P.airT)*(age<0?1:ss(.907,.321,age));
       need=loose*call*ss(.067,.564,face)*ss(58,31,d)*
          clamp((slope-.357)*1.142,0,.858);
    }
    v.dip+=clamp(damp(v.dip,need,8.27,dt)-v.dip,-1.826*dt,1.824*dt);
    if(v.dip>.004){
       saffronUnder(camera,P,-v.dip,-.06);
       camera.fov+=v.dip*9.671;camera.updateProjectionMatrix();
    }
    saffronCorner(camera,P,loose);
 }else v.dip=0;
}
function saffronUnder(lens,p,amount,zoom=.414){
 const anchor=crewV(p.x,p.y+1.241,p.z);
 const right=crewV(1,0,0).applyQuaternion(lens.quaternion);
 const from=lens.position.clone().sub(anchor);
 const arm=from.length();
 const turn=Math.min(.761*amount,Math.max(0,.99+Math.asin(clamp(from.y/arm,-1,1))));
 const arc=new THREE.Quaternion().setFromAxisAngle(right,turn);
 const goal=from.applyQuaternion(arc).normalize();
 const reach=arm*(1-zoom*Math.abs(amount));
 const hit=rayHit(anchor.x,anchor.y,anchor.z,goal.x,goal.y,goal.z,reach+.36);
 const room=ss(.578,.999,(hit-.263)/reach);
 if(!room)return;
 const at=anchor.clone().addScaledVector(goal,Math.min(reach,hit-.26));
 at.y=Math.max(at.y,groundAt(at.x,at.z)+.42,.51);
 const pos=lens.position;
 const adjust=new THREE.Quaternion().setFromUnitVectors(
    pos.clone().sub(anchor).normalize(),at.clone().sub(anchor).normalize());
 pos.lerp(at,room);
 lens.quaternion.premultiply(new THREE.Quaternion().slerp(adjust,room));
 lens.rotateZ(-.089*amount*room);
}

// Sight along the bound edge when the glider slips behind the
// triangular fold. The physical lip stays where the player can climb it.
function saffronCorner(lens,p,hands){
 const page=DOGEAR;
 const x=p.x-page.x,z=p.z-page.z,h=p.y-page.y;
 if(Math.abs(x)>31||Math.abs(z)>31||h<5||h>36)return;
 const c=Math.cos(page.yaw),s=Math.sin(page.yaw);
 const u=c*x-s*z,d=s*x+c*z;
 const enter=ss(13.5,3.64,d)*ss(.85,2.52,d)*ss(-3.67,2.57,u)*ss(15.89,8.41,u)*
    ss(8.15,14.49,h)*ss(33.76,26.48,h)*hands;
 if(enter<=0)return;
 // Solve the plane of the sloping paper triangle for local depth.
 const lip=2.35+(4-u)*19.25/87.48+(27.23-h)*11.9/87.48;
 const behind=lerp(ss(1.74,-1.07,d-lip),ss(-.029,-.404,d-lip),ss(-.81,2.391,u));
 const side=lerp(-2.5,-9.53,behind),zoom=lerp(11.2,1.21,behind);
 const goal=crewV(p.x+c*side+s*zoom,p.y-9.9*behind+3.61,p.z-s*side+c*zoom);
 const distance=lens.position.distanceTo(crewV(p.x,p.y+1.47,p.z));
 const before=crewV(0,0,-distance).applyQuaternion(lens.quaternion).add(lens.position);
 const wide=lerp(1,1.17,ss(1,.46,lens.aspect));
 const focus=crewV(p.x,p.y+1.469,p.z);
 goal.sub(focus).multiplyScalar(wide).add(focus);
 lens.position.lerp(goal,enter);
 lens.lookAt(before.lerp(focus,enter));
}

function saffronDistance(){
 if(mode!=='play'||CALM||lineRide.group!==0||lineRide.mask!==7||P.state!=='glide')return CAM.dist;
 const pos=camera.position;
 return Math.hypot(P.x-pos.x,P.y+1.47-pos.y,P.z-pos.z);
}
