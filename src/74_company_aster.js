/* Seven crossings. The actors play to a mark on the real floor.
   Story blocking borrows the live rigs, leaving combat positions and
   any weapon cooldowns untouched. No prerecorded frames. */
function crewHartActor(v,q,role,x,z,yaw,time,talk=0,look=0,reach=null,speed=0){
 const a=q.roster[role],r=crewSeat(v,a,a.arm,q.heroes[a.slot]!==a);
 const p={...a,x,y:0,z,yaw,action:null,ground:true,fade:1,climb:null,travel:null,fallen:0,glide:false,
    flash:0,hp:a.max,airCuts:0,stun:0,swim:false,tagged:0,vx:-Math.sin(yaw)*speed,vy:0,vz:-Math.cos(yaw)*speed,stride:time*8};
 r.mesh.visible=true;
 crewPose(r,p,time,{relax:.87,talk,wind:2.48,reach});
 r.j.neck.rotation.x+=look;
 return {r,p};
}
function crewHartStory(d,v,q,aspect,still=CALM){
 const s=q.hart,end=q.outcome==='won',hard=s.hard;
 const shot=hard?d.reading*2:d.reading;
 const sec=still?3:d.introTime,arc=ss(0,5.63,sec),p=ss(.24,2.07,sec);
 const t=still?1.63:q.clock/120,breathe=still?1.37:t*.36;
 const speak=still?0:ss(.21,.43,sec)*ss(4.38,3.87,sec)*sat(.3+.456*Math.cos(t*22)+.336*Math.cos(t*32.173));
 const wide=clamp(.87/aspect-1,0,1.32);
 const o=q.foes[0],r=v.foes.get(o);
 const rise=end&&shot===2?ss(.51,2.486,sec):0;
 const animal={...o,x:0,z:0,y:0,yaw:Math.PI,track:null,vx:0,vy:0,vz:0,ground:true,
    kneel:end?.94*(1-rise):shot===2?.136*p:0,look:0,stride:0,flash:0,stun:0,tint:0,angry:0,open:0,age:0,plan:null,
    closed:end&&shot===1?.896*p:0,friend:end,loose:end?15:0};
 crewHideParty(v);
 for(const a of v.foes.values())a.mesh.visible=false;
 r.mesh.visible=true;
 crewEnemyPose(r,animal,breathe);
 const face=r.j.head.getWorldPosition(crewV());
 const nose=r.j.head.localToWorld(crewV(0,-.379,-1.289));
 const cast=[];
 const place=(...args)=>{const actor=crewHartActor(v,q,...args);cast.push(actor.p);return actor.r;};
 const blue={...q.climate,night:end?Math.max(.061,.669-.131*shot-.31*arc):.98,rain:0};
 crewTone(v,animal,t,blue);
 v.bell.position.x=-21.36;
 let eye,focus,fov,dy=-.096;
 if(!end&&shot===0){
    place(7,1.091,6.153,.19,t,speak,.254);
    place(3,-1.097,7.748,-.16,t,0,.207);
    eye=crewV(-2.36+.941*arc,1.22+.63*arc,15.176-1.417*arc);
    focus=crewV(.097,3.672-.26*arc,.67);
    fov=43.73+wide*11.43;
 }else if(!end&&shot===1){
    const orris=place(3,-.617,6.584,-.425,t,speak,.194);
    place(7,.763,6.846,.373,t,0,.146);
    focus=orris.j.head.getWorldPosition(crewV());focus.y-=.06;
    eye=crewV(-.57+arc*.496,1.356+.12*arc,4.383+.26*arc);
    fov=39.41+wide*11;dy=-.112;
 }else if(!end){
    const fenna=place(7,.224,4.824,.22,t,speak,.267);
    place(3,-.92,7.932,-.31,t,0,.172);
    const h=fenna.j.head.getWorldPosition(crewV());
    focus=h.clone().lerp(face,.463);focus.z+=.229;
    eye=crewV(6.034-.79*arc,1.821+.63*arc,5.448-.381*arc);
    fov=45.232+wide*12;dy=-.091;
 }else if(shot<2){
    const reach={point:nose.clone().add(crewV(.023,-.059,.039)),side:-1,amount:shot===1?1:ss(.51,2.261,sec)};
    const f=place(7,nose.x+.197,3.773,.044,t,speak,-.193*p,reach);
    const h=f.j.head.getWorldPosition(crewV());
    if(shot===0){
       place(3,-1.836,5.217,-.468,t,0,.047);
       focus=h.clone().lerp(face,.542);focus.y-=.119;
       eye=crewV(4.394-.726*arc,1.161+.217*arc,3.971-.664*arc);
       fov=41.563+wide*13;
    }else{
       focus=h.clone().lerp(nose,.458);focus.y+=.037;
       eye=crewV(2.123-.227*arc+wide*.318,1.691-.109*arc,3.269+.287*arc);
       fov=38.192+wide*19;
    }
    dy=-.122;
 }else{
    const turn=ss(.91,2.057,sec),walk=ss(1.737,5.921,sec);
    place(7,.271,3.773+3.085*walk,Math.PI*turn,t,speak,.04,null,1.284*Math.sin(Math.PI*walk));
    for(let j=0;j<7;j++){
       const side=j%2?1:-1,edge=Math.floor(j/2);
       const yaw=Math.PI+.122*side;
       const stride=lerp(1.139,1.341,ss(.84,1.36,aspect));
       const row=4.661-edge*.716+walk*1.53;
       place(j,side*(1.46+edge*stride)+.134*row-.46,row,yaw,t+j*.281,0,0,null,
          .933*Math.sin(Math.PI*walk));
    }
    focus=crewV(-.353,2.36+1.09*rise,2.95);
    eye=crewV(1.493-.417*arc,1.441+2.911*arc,14.427+1.468*arc+wide*7.21);
    const safeWidth=clamp(1.218/aspect-1,0,.54)*ss(.426,.816,aspect);
    eye.lerp(focus,-.842*safeWidth);
    fov=46.93+wide*18.7;dy=-.146;
 }
 crewViewSet(v,focus,eye,aspect,fov,0,dy);v.eye.cut=.731;
 return {actor:animal,cast,blue,sec,arc,shot,end,t,focus,nose};
}
function crewHartFilm(d,v,q,aspect){
 const story=crewHartStory(d,v,q,aspect);
 const fx=v.fx?.q===q?v.fx:crewBindFX(v,q);
 fx.paint.begin(v.cam);fx.add.begin(v.cam);
 fx.time=story.t;fx.level=v.level;fx.levelY=1.49;
 for(const r of fx.spirits)if(r)r.mesh.visible=false;
 for(const o of [...story.cast,story.actor])crewFootInk(fx,q,o);
 crewBreeze(fx,v,{...q,climate:story.blue});
 crewHartInk(fx,v,q,story);
 fx.paint.end();fx.add.end();
 crewExpose(v,q,{fade:CALM?0:ss(.355,0,story.sec)*.354,blur:story.shot===1?1.791:.587,bloom:.317});
}
