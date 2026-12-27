function crewCarbonCloseFilm(v){
 v.chapter=null;v.reel=null;v.coastFade=0;
 if(v.shotNear!=null){
    v.cam.near=v.shotNear;v.shotNear=null;v.cam.updateProjectionMatrix();
 }
 if(v.script)v.script.root.visible=false;
 if(v.captain)v.captain.mesh.visible=false;
 if(v.windowStreet)v.windowStreet.root.visible=false;
 if(v.spentMatch)v.spentMatch.visible=false;
}
function crewLastMatch(v,q,r,a,t,k,aspect){
 // Cut to the south edge of the lamp terrace. The player can enter
 // from under the roof, at a column or in the shadow of the flag.
 const p=q.field.post;
 a.x=p.x+2.228;a.z=p.z+8.496;a.y=q.field.floor(a.x,a.z,p.y+.53);
 a.yaw=Math.PI-.176;
 const close=clamp(.641/aspect,1,1.427);
 const at=crewVec(crewPoint(a,.088,1.291,.048));
 const from=crewVec(crewPoint(a,-.392+.51*k,1.491-.195*k,(2.38-.647*k)*close));
 crewPose(r,a,t,{relax:1,wind:q.climate.windX,ember:true,talk:t<1.68||t>3.166?0:.72*Math.max(0,Math.sin((t-1.68)*19.28))});
 if(!v.spentMatch){
    const S=new CrewClay();
    S.rod([0,-.081,0],[0,.193,0],.012,.011,0xf9ca88,5);
    S.rod([0,.16,0],[0,.211,0],.012,.014,0x4c2826,5);
    S.jewel(0,.219,0,.023,.032,.023,0x6c1d16,9,4);
    S.gilt(4.27).jewel(0,.233,0,.021,.014,.021,0xff7017,8,4);
    v.spentMatch=crewStack(v,S,{shadows:false});
 }
 const b=v.spentMatch,hand=r.j.hand1;
 b.visible=true;
 b.position.copy(hand.position).applyQuaternion(r.root.quaternion).add(r.mesh.position);
 b.quaternion.copy(r.root.quaternion).multiply(hand.quaternion);
 v.emberTip=crewV(0,.236,0).applyQuaternion(b.quaternion).add(b.position);
 return {at,from,fov:41};
}
function crewCarbonCloseup(v,q,slot,read,t,k,aspect){
 const h=crewLead(q),role=q.heroes[slot];
 let r=v.heroes[slot];
 if(!r||r.arm!==role.arm){
    crewDropRig(r);r=v.heroes[slot]=crewRig(slot,role.arm);v.sc.add(r.mesh);
 }
 r.mesh.visible=true;r.aperture.w=0;
 const a={...role,x:h.x,y:h.y,z:h.z,yaw:h.yaw-.29,hp:1,stun:0,travel:null,climb:null,glide:false,swim:false,
    vx:0,vy:0,vz:0,fade:1,flash:0,fallen:0,ground:true,action:null};
 if(slot===0&&!read&&q.carbon.dialog?.kind==='dawn')return crewLastMatch(v,q,r,a,t,k,aspect);
 const page=read?{t,look:false}:null;
 const view=crewReadAngle(q,a,a.height,a.yaw,k,false,read,aspect);
 a.yaw=view.yaw;
 crewPose(r,a,t,{relax:.745,read:page,wind:q.climate.windX,talk:read||t>3.24?0:.62*Math.max(0,Math.sin(t*17.9))});
 if(page)crewHoldPage(v,a,page);
 return view;
}
// Stage the group on the local slope. Test the entire dolly track once
// per location so a fence or roof between two faces can't cause a cut.
function crewCarbonTrack(v,q,h,aspect){
 const yaw=q.controls.yaw;
 const width=clamp(1.028/aspect,1,2.49);
 const key=[h.x,h.y,h.z,yaw,width].join('/');
 if(v.castPlace?.key===key)return v.castPlace;
 const f=q.field;
 let best=null;
 for(const i of [0,-1,1,-2,2,-3,3,4]){
    const base={x:h.x,y:h.y,z:h.z,yaw:yaw+i*Math.PI/4};
    const cast=[];
    let rise=0,clear=1;
    for(const [dx,dz] of [[.483,.201],[-1.563,-.504],[-.546,.027],[1.527,-.679]]){
       const a=crewPoint(base,dx,0,dz);
       const floor=f.floor(a.x,a.z,h.y+.827);
       rise=Math.max(rise,Math.abs(floor-h.y));
       a.y=clamp(floor,h.y-.403,h.y+.657);
       a.yaw=base.yaw+dx*.149-.096;
       cast.push(a);
    }
    const at=crewVec(crewPoint(base,0,1.182,0));
    const from=k=>crewVec(crewPoint(base,-1.463+2.626*k,1.279+.412*k,(5.43-.479*k)*width));
    for(const k of [0,.25,.5,.75,1]){
       const eye=from(k);
       for(const a of cast){
          clear=Math.min(clear,f.clip(crewPoint(a,0,1.411,.072),eye,.177));
       }
    }
    const cost=8*(1-clear)+Math.min(3,rise)+Math.abs(i)*.038;
    if(!best||cost<best.cost)best={key,cast,at,from,cost};
    if(cost<.244)break;
 }
 return v.castPlace=best;
}
function crewCarbonCast(v,q,k,t,aspect){
 const {cast,at,from}=crewCarbonTrack(v,q,crewLead(q),aspect);
 for(const slot of [0,1,2,3]){
    const a=q.heroes[slot];
    let r=v.heroes[slot];
    if(!r||r.arm!==a.arm){
       crewDropRig(r);r=v.heroes[slot]=crewRig(slot,a.arm);v.sc.add(r.mesh);
    }
    r.mesh.visible=true;r.aperture.w=0;
    const p={...a,...cast[slot],stun:0,hp:1,fallen:0,travel:null,climb:null,glide:false,swim:false,
       vx:0,vy:0,vz:0,fade:1,flash:0,ground:true,action:null};
    crewPose(r,p,t+slot,{relax:.674,wind:q.climate.windX});
 }
 return {at,from:from(k),fov:44};
}
function crewCarbonPortrait(v,q,time,k,returning=false){
 if(!v.captain){
    const r=v.captain=crewEnemyRig('rusk');
    v.live.push(()=>crewDropRig(r));v.sc.add(r.mesh);
 }
 const r=v.captain,pose=v.morning.body;
 const local=(x,y,z)=>crewV(x,y,z).applyQuaternion(pose.quaternion).add(pose.position);
 // Ahead of the billow of the lateen sail. Use the same frame as
 // the ship even while she is pitching over the mast in the last act.
 const x=1.38,y=1.816,z=-12.106;
 const f=local(x,y,z);
 const o={...crewBody(-970,f.x,f.y,f.z,0,1,3.93,6),kind:'rusk',after:'',hp:1,open:0,
    angry:0,second:false,fallen:0,age:0,signal:returning?.013:.319};
 r.mesh.visible=true;
 crewEnemyPose(r,o,time);
 r.root.quaternion.copy(pose.quaternion);r.root.rotateY(-.414);
 r.aperture.w=0;
 if(returning){
    r.j.visor.rotation.x+=.158*k-.13;
    r.j.visor.rotation.y+=.184*k;
 }
 const at=local(x+.027,y+(returning?3.242:3.097),z-.112);
 const from=returning?local(x+.316+k*1.11,y+3.297+k*.241,z-3.396+.514*k):
    local(x+2.961-k*2.071,y+3.41-k*.631,z-4.08+.558*k);
 return {from,at,fov:39};
}
function crewCarbonShot(v,q,shot,t,aspect,age=t){
 crewCarbonCloseFilm(v);
 const c=q.carbon,k=ss(0,6.271,t),time=q.clock*CREW_DT;
 v.reel=time+t;
 crewShowActors(v,q);
 for(const r of v.heroes)if(r)r.mesh.visible=false;
 for(const r of v.foes.values())r.mesh.visible=false;
 for(const r of v.sails||[])if(r)r.mesh.visible=false;
 for(const r of v.fx?.spirits||[])if(r)r.mesh.visible=false;
 for(const r of Object.values(v.proofs||{}))r.mesh.visible=false;
 if(v.skate)v.skate.mesh.visible=false;
 const f=q.field,h=crewLead(q),mount=f.post;
 const wide=clamp(.992/aspect,1,1.91),low=aspect<.813;
 v.chapter={shot,t,k,age};
 let frame;
 if(['fleet','sinking','rusk','home'].includes(shot)){
    const carrier=v.morning||crewMorningBuild(v);
    carrier.body.visible=true;
    const body=carrier.body;
    const sink=shot==='sinking';
    if(sink){
       body.position.y+=k*8.181;
       body.rotation.z+=k*.392;
    }
    const at=body.position.clone();at.y+=3.088;
    const dir=body.rotation.y+Math.PI*(sink?-.52:.694)+k*(sink?.61:-.896);
    const d=(sink?58.11+13.64*k:56.13-k*14.43)*wide;
    const from=crewV(at.x-Math.sin(dir)*d,at.y+(sink?8.44-21.187*k:-6.28+15.232*k),at.z-Math.cos(dir)*d);
    frame=shot==='rusk'||shot==='home'?crewCarbonPortrait(v,q,t,k,shot==='home'):{at,from,fov:sink?43:42};
 }else if(shot==='peak'){
    const at=crewV(mount.x,mount.y+11.74,mount.z);
    const a=-.556+.886*k,l=44.926*wide;
    const from=crewV(at.x+l*Math.sin(a),at.y-6.387+12.216*k,at.z+Math.cos(a)*l);
    frame={from,at,fov:43};
 }else if(['street','sunrise','return'].includes(shot)){
    frame=crewWindowStreet(v,q,shot,t,k,wide);
 }else if(shot==='group'){
    frame=crewCarbonCast(v,q,k,t,aspect);
 }else if(shot==='rescue'){
    const a=c.anchor||h;
    const at=crewV(a.x,a.y+1.34,a.z);
    const from=crewV(a.x+9.84*Math.cos(k),a.y+8.76,a.z+11.36*Math.sin(k));
    crewViewTrim(q,at,from);
    frame={at,from,fov:42};
 }else{
    const id=CREW_CAST.findIndex(a=>a.id===shot);
    const slot=id>=0?id:shot==='mark'?2:q.front;
    frame=crewCarbonCloseup(v,q,slot,shot==='mark',t,k,aspect);
 }
 // A cinematic has one focus plane. Clip foreground trim that can
 // drift through a lens (flag ends, the vane, drifting leaves). Return
 // the short combat near plane before the next gameplay frame.
 const margin=shot==='group'?2.67:['tuck','miri','orris','lead','mark','home','rusk','sen'].includes(shot)?1.311:0;
 if(margin){
    v.shotNear=v.cam.near;v.cam.near=Math.max(v.cam.near,frame.from.distanceTo(frame.at)-margin);
 }
 const dy=low?-.203:aspect>2.12?-.139:-.119;
 crewViewSet(v,frame.at,frame.from,aspect,frame.fov+(low?10.6:0),0,dy);
 v.eye.cut=.72;
}
function crewCarbonLights(v,q){
 const fx=v.fx||crewBindFX(v,q),{add,paint}=fx;
 paint.begin(v.cam);add.begin(v.cam);
 const {t,shot}=v.chapter;
 if(v.windowStreet?.root.visible)crewWindowLights(v,t);
 if(v.spentMatch?.visible){
    const p=v.emberTip,heat=.847+.061*Math.sin(35.31*t)+.084*Math.sin(t*17.56);
    add.card(p,.436,.445,0xff803b,.371*heat,2);
    add.card(p,.107,.112,0xffd961,.916*heat,2);
    for(let i=0;i<7;i++){
       const u=(i/7+t*.962)%1,pt=p.clone();
       pt.x+=.028*Math.sin(6.12*u+i+t)*u+.061*u*u;
       pt.y+=.229*u;pt.z-=.061*u;
       add.card(pt,.008,.02,0xffb85b,(1-u)*heat,5,t+i);
    }
 }
 const count=v.level>0?106:44;
 for(let i=0;i<count;i++){
    const a=hash2(i,204),z=hash2(i,33),offset=hash2(i,6),dist=v.eye.converge;
    const depth=(.573+z*1.18)*dist;
    const x=dist*(a*1.463-.731)+Math.sin(i*4.83+t*.685)*.167;
    const y=dist*(((offset+(.046+.021*z)*t)%1)-.517);
    const p=crewV(x,y,-depth).applyQuaternion(v.cam.quaternion).add(v.cam.position);
    const size=(.0015+hash2(i,51)*.0057)*Math.min(19,depth);
    const bright=shot==='sunrise'||shot==='street'||shot==='return';
    const color=i%5?crewFoil:crewPositive;
    add.card(p,size*6,size*7,color,bright?.183:.124,2);
    paint.card(p,size,size*1.53,color,.716,5,i+t*.53);
 }
 paint.end();add.end();
}
