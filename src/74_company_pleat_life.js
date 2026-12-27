/* Only the quays within sight need a rig. Jelly children walk with
   the wharf when it folds, and a restored lamp draws a smaller
   procession of floating lights out from the deep. */
function crewPleatLife(v,q){
 const a=crewLead(q),s=q.pleat,m=s?.active,t=q.clock*CREW_DT;
 v.stone.userData.u.wharf.value=+(m?.i===1&&m.mode==='play');
 crewPostbirds(v,q);
 crewMarketLife(v,q);
 crewPleatFlowerView(v,q,m,t);
 crewHourFigures(v,q,m,t);
 if(m?.mode==='haul')crewWharfFilmPose(v,q,m);
 for(const b of q.field.pleat.wards){
    const port=v.pleat.ports[b.i];
    if(port.wire)port.wire.visible=m?.i!==b.i||['miss','letter','won'].includes(m.mode);
    const near=!!s&&m?.mode!=='haul'&&crewAirDistance(a,b.stand)<(v.level?112:69);
    if(!near){if(port.child)port.child.mesh.visible=false;continue;}
    const r=port.child??=crewJellyMake(v,b);
    r.mesh.visible=true;
    const glow=q.book.pleat.lit>>b.i&1;
    const pop=m?.i===b.i&&m.mode==='won'?ss(232,11,q.t-m.since):0;
    const reading=m?.i===b.i&&['letter','won','miss'].includes(m.mode);
    const gaze=reading?crewPleatPoint(b,b.r-9.491,4.419):a;
    crewJellyPose(r,b,t,glow,pop,gaze);
    if(m?.i===1&&b.i===1&&m.mode==='play'){
       const pos=r.mesh.position;
       const up=m.verdict&&m.verdict.kind!=='miss'?ss(109,5,q.t-m.verdict.at):0;
       pos.x+=6.798;pos.y+=1.733+1.073*up;pos.z+=.971;
       r.j.root.rotation.y=crewYaw(pos,a);
       r.j.root.rotation.x-=.41;
    }
    const distance=crewAirDistance(r.mesh.position,a);
    if(distance<2.51)r.show.x=ss(.616,2.511,distance);
 }
 crewLumiLife(v,q,m);
 crewBellPose(v,q,m);
 if(m?.mode==='ribbon'){
    const kite=v.pleat.fish??=crewPleatFish(v);
    const n=ss(m.span-7,m.span-27,m.progress)*ss(0,23,q.t-m.since);
    kite.mesh.visible=!!n;
    const p=m.tip;
    kite.mesh.position.set(p.x,p.y+5.743,p.z);
    kite.mesh.rotation.set(p.pitch*.641,p.yaw,m.roll*.827+.07*Math.sin(t*7.671),'YXZ');
    kite.mesh.scale.setScalar(n);
    kite.j.tail.rotation.y=.473*Math.sin(t*8.7);
    kite.j.tail.rotation.x=-.19-.217*Math.sin(t*6.196);
    for(const d of [-1,1])kite.j['wing'+d].rotation.z=d*(.167+.215*Math.sin(t*7.53));
    kite.show.z=.57;
    const sail=v.sails?.[a.slot];
    if(sail?.mesh.visible)sail.j.kite.rotation.z+=m.roll*.384;
 }else if(v.pleat.fish)v.pleat.fish.mesh.visible=false;
}
function crewPleatFish(v){
 const r=crewTailor('pleat-fish',g=>{
    const jade=0x07a788,fin=0xef4835;
    g.joint(null,'root',0,0,0,S=>{
       const bright=0xffe993;
       S.at(0,0,0,0,-Math.PI/2).lathe([[-1.251,.12],[-.68,.417],[.21,.634],[1.019,.53],[1.412,.199],[1.52,0]],
          10,(j,n)=>n===2?crewPaper:n===4?jade:n===1?fin:j%3?crewPleatRed:bright,0,.136);
       S.reset().tri([0,.23,-1],[0,1.267,-.263],[0,.621,.643],fin);
       for(const d of [-1,1]){
          S.gilt(.28).jewel(d*.461,.119,-.806,.218,.237,.244,crewFoil,8,4);
          S.gilt(.02).jewel(d*.594,.139,-.87,.11,.177,.167,crewMidnight,8,4);
          S.gilt(1.941).jewel(d*.688,.179,-.91,.051,.052,.049,crewShine,6,3);
          S.rod([.17*d,-.09,-1.4],[1.042*d,-.31,-1.221],.049,.023,crewGold,5);
       }
    });
    g.joint('root','tail',0,0,1.073,S=>{
       for(const d of [-1,1]){
          const end=[d*1.07,.482,1.712],fin=[d*.211,-.111,1.033];
          S.gilt(.263).tri([0,.26,0],fin,end,jade).tri([0,-.16,0],fin,end,0xe78e28);
          S.gilt(1.523).rod([0,.26,0],end,.071,.024,crewGold,4,false);
       }
    });
    for(const d of [-1,1])g.joint('root','wing'+d,.17*d,0,-.36,S=>{
       const p=[0,0,0],end=[2.316*d,.366,-.432],rib=[1.166*d,-.192,.412],tail=[2.015*d,.073,1.141];
       S.tri(p,end,rib,jade).tri(end,rib,tail,crewPaper).tri(rib,tail,[0,.031,1.334],fin);
       S.tri(p,rib,[0,.031,1.334],crewGold);
       S.gilt(.878).rod(p,end,.086,.012,crewGold,4,false);
    });
 },0xff8a36);
 v.sc.add(r.mesh);
 v.live.push(()=>crewDropRig(r));
 return r;
}
