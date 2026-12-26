/* A crossing keeps the island's clock, weather, letters and companions
   at the original tick. Only a trip from the beach owns the away flag.
   Walking out of the title viewer never opens or saves the island. */
function boardForBellwater(resumeCity=false){
 if(mode!=='play'||!isAdventure()||companyDesk)return;
 if(!resumeCity&&!atPassengerBell())return;
 if(!resumeCity){
    const b=journal.ferry;
    b.trips=Math.min(999999,b.trips+1);b.away=true;
    saveRun();
 }
 const d=openCompany(false,true);
 if(!d)return;
 if(resumeCity)crewEnterPort(d);
 else crewVoyageBegin(d,false);
}
function crewSailHome(d){
 if(!d.q?.port||d.crossing)return;
 crewStore(d);
 crewVoyageBegin(d,true);
}
function crewVoyageCard(d){
 const home=d.crossing.home;
 return `<div class="crPass">
    <div class="crCap">${crewIcon('seal')} &nbsp; Marigold &nbsp; / &nbsp; ${home?'Westbound':'Eastbound'}</div>
    ${crewButton('land','Skip','Skip','crSkip')}
    <div class="crLandfall"><small>Bound for</small><h2>${home?'Mount Quire':'Bellwater'}</h2></div>
 </div>`;
}
function crewVoyageBegin(d,home){
 crewSilence(d);d.suspended=true;
 d.crossing={home,t:0,span:4.723};
 if(CALM||!d.book.cinema){crewVoyageEnd(d);return;}
 if(!home)drawPassengerFerry(liveT,true);
 crewChange(d,'voyage');
 if(!AC||muted)return;
 const m=crewSoundGate(d),now=m.tick;
 crewPeal(m,home?391.995:349.228,.136,now,-.36,1.271);
 crewPitch(m,80,.164,2.78,now+.28,'sine',46,-.03,.26);
 crewHiss(m,256,2322,.051,3.381,now+.576,.219);
 crewPeal(m,home?523.25:587.329,.093,now+1.536,.41,1.748);
 crewHiss(m,1341,130,.069,1.914,now+2.802,-.131);
}
function crewVoyageEnd(d){
 if(!d?.crossing||d!==companyDesk||mode!=='company')return;
 const {home}=d.crossing;
 crewSilence(d);d.crossing=null;
 if(!home){crewEnterPort(d,0);return;}
 const origin=d.origin;
 leaveCompany();
 if(origin==='pause')resume();
 if(origin==='title')begin(!!saved(),'adventure',false,true);
}
function crewVoyageFrame(d,dt,aspect){
 const x=d.crossing;
 x.t+=dt;
 const p=Math.min(1,x.t/x.span);
 if(p>=1){crewVoyageEnd(d);return;}
 const {view:v,q}=d;
 const home=x.home,run=ss(.142,1,p);
 if(home){
    crewShowActors(v,q);
    v.stone.userData.u.sight.value.w=0;
 }
 const f=home?v.marigold:beachFerry;
 f.group.visible=true;
 crewFerryLife(f,(home?q.clock*CREW_DT:liveT)+x.t,run);
 const pos=f.keel.position,k=ss(.018,.84,p);
 const dist=lerp(10.512,21.917,k)*(aspect<.84?1.351:1);
 const angle=lerp(.853,2.449,k)+f.keel.rotation.y;
 const eye=crewV(pos.x+dist*Math.sin(angle),pos.y+lerp(4.336,8.953,k),pos.z+dist*Math.cos(angle));
 const at=crewV(pos.x+lerp(3.449,-1.786,k),pos.y+lerp(5.973,4.873,k),pos.z);
 // Pull into the upper right as the name of the next shore appears.
 // A tall screen has space above the title but little horizontal room.
 const space=ss(.316,.853,p),wide=ss(.629,1.172,aspect);
 const pan=space*wide*2.524;
 at.x-=Math.cos(angle)*pan;at.z+=Math.sin(angle)*pan;
 at.y-=space*lerp(1.13,.633,wide);
 const lens=lerp(49,43,k)+Math.max(0,1.22-aspect)*26;
 const root=$('crPage').querySelector('.crPass');
 if(root){
    root.style.setProperty('--shutter',String(ss(.924,1,p)));
    root.style.setProperty('--word',String(ss(.23,.481,p)));
 }
 if(home){
    for(const r of v.heroes)if(r)r.mesh.visible=false;
    crewViewSet(v,at,eye,aspect,lens);v.eye.cut=.791;
    crewFX(v,q);crewExpose(v,q,{bloom:.278,blur:.234});
 }else{
    // Let the paper camera borrow the island only for this draw.
    const position=camera.position.clone(),rotation=camera.quaternion.clone(),field=camera.fov;
    const time=U.uTime.value,body=TK.root.visible;
    TK.root.visible=false;
    try{
       camera.position.copy(eye);camera.lookAt(at);
       camera.fov=lens;camera.updateProjectionMatrix();camera.updateMatrixWorld();
       U.uTime.value=time+x.t;renderWorld();
    }finally{
       U.uTime.value=time;TK.root.visible=body;
       camera.position.copy(position);camera.quaternion.copy(rotation);
       camera.fov=field;camera.updateProjectionMatrix();camera.updateMatrixWorld();
    }
 }
}
