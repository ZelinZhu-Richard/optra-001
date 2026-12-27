/* Three bar phrases from the reed beds up to Moonpool and back
   down through the orchard. Both directions use the same notes. */
const CREW_SOUND_NOTES=[
 [-603,49,14],[-478,18,53],[-354,47,92],
 [-138,98,-9],[0,139,-64],[139,105,-85],
 [351,57,-37],[472,30,28],[606,58,16]
].map(([x,y,z],i)=>({x,y,z,i,family:Math.floor(i/3),r:28}));
function crewSoundField(book){
 const f=crewLayers(842,-.12);
 f.key='sound';f.before=crewSoundAir;f.rocks=[];
 function rock(x,z,y,width,kind,voice=0){
    const n=f.rocks.length;
    const yaw=n*2.39386;
    const sides=kind==='spire'?6:8;
    const s=crewDisk(f,x,y,z,width,{sides,yaw,kind});
    const island={x,y,z,r:width,yaw,sides,kind,voice,id:s.id};
    f.rocks.push(island);
    if(kind==='light')crewDisk(f,x,y+40,z,7.5,{sides:12,kind:'light'});
    if(kind==='tree')crewDisk(f,x,y+25,z,16,{sides:10,kind:'tree'});
    if(kind==='pipe')crewDisk(f,x,y+21,z,9,{sides:8,kind:'pipe'});
 }
 for(const d of [-1,1]){
    for(const i of [-1,1])rock(d*722,i*54,16,22,'light',d+1);
    rock(d*243,126*d,35,34,'light',1);
    rock(87*d,234*d,22,26,'light',1);
 }
 for(const [x,z,y,r] of [[-619,92,19,18],[-556,-27,45,18],[-521,-16,26,16],
    [-497,131,38,19],[-426,145,24,22],[-362,19,55,19],[-324,12,33,13],[-294,201,34,24]]){
    rock(x,z,y,r,'pipe');
 }
 // The caldera has gaps in both sides. A pilot can cross the lake
 // under the melody, as well as flying high with Lune.
 for(let i=0;i<23;i++){
    const t=i*TAU/23;
    const u=Math.sin(t),v=Math.cos(t);
    if(Math.abs(v)<.43)continue;
    rock(u*171,-48+v*150,20+(v<0?66:35)*(.6+.4*Math.sin(i*7.218)),21+(i%3)*5,'spire',1);
 }
 for(const [x,z,y,r] of [[313,36,16,24],[356,54,25,28],[401,-101,31,28],[438,-94,17,18],
    [456,118,23,28],[491,130,22,29],[545,-29,20,21],[577,95,43,33],[630,-56,12,16]]){
    rock(x,z,y,r,'tree',2);
 }
 for(let i=0;i<120;i++){
    const t=i*2.39996323,r=259+(Math.sin(i*43.5)*.5+.5)*473;
    const x=r*Math.cos(t),z=r*Math.sin(t);
    if(Math.abs(z)<232||f.rocks.some(b=>Math.hypot(x-b.x,z-b.z)<b.r+53))continue;
    const tall=Math.cos(i*12.32)*.5+.5;
    rock(x,z,6+86*tall,16+21*tall,i%5===0?'spire':x< -177?'pipe':x>170?'tree':'spire',x< -177?0:x>170?2:1);
 }
 crewPleatField(f,book?.pleat?.shape||0);
 return f;
}
function crewSoundAir(q){
 const a=crewLead(q),t=q.t*CREW_DT,c=q.climate;
 const haze=ss(367,87,Math.abs(a.x));
 c.windX=2.37*Math.cos(.721*t+.011*a.z)+.731;
 c.windZ=3.141*Math.sin(.013*a.x+.217*t);
 c.rain=.043*haze;c.night=.084+.906*haze;c.sun=.261+.557*ss(-566,647,a.x);
}
function crewSoundAim(q){
 const p=q.pod,a=crewLead(q),d=p.city?1:-1;
 if(p.town){p.aim=CREW_PLEAT_GATE;return;}
 let aim=p.gates[+p.city];
 for(let i=0;i<9;i++){
    const g=CREW_SOUND_NOTES[p.city?i:8-i];
    if((g.x-a.x)*d< -1||crewAirDistance(a,g)<8)continue;
    aim=g;break;
 }
 p.aim=aim;
}
function crewSoundTurn(q){
 const p=q.pod;
 if(!p||q.transfer)return;
 p.town=false;p.city=!p.city;
 crewSoundAim(q);crewEvent(q,'newCoast',crewLead(q),{city:p.city});
}
function crewSoundReply(q,a,g,gold){
 const p=q.pod,air=q.book.air,log=air.sound,bit=1<<g.i;
 const previous=crewSoundChorus(log.notes),before=log.notes,bright=log.gold;
 const complete=!(p.notes&bit);
 p.notes|=bit;log.notes|=bit;
 if(gold){log.gold|=bit;p.gold|=bit;}
 const voices=crewSoundChorus(log.notes);
 const newVoice=voices!==previous,choir=newVoice&&voices===7;
 const gilt=log.gold===CREW_SOUND_FULL&&bright!==CREW_SOUND_FULL;
 p.reply={at:q.t,i:g.i,gold,newVoice,choir,gilt,full:log.notes===511&&before!==511};
 if(choir||gilt)p.reward={at:q.t,gilt};
 const joined=!(p.friends>>g.family&1)&&!!(crewSoundChorus(p.notes)>>g.family&1);
 if(joined)p.salute={at:q.t,i:g.i,city:p.city};
 p.spent=g.i;p.boost=gold?199:118;p.rest=42;p.save=true;
 crewEvent(q,'refrain',a,{...p.reply,at:q.real,complete});
 if(choir||gilt)crewEvent(q,'piper',a,{gilt});
}
function crewSoundTick(q,f,a){
 const p=q.pod,k=CREW_KEY;
 if(p.rest)p.rest--;
 if(p.boost)p.boost--;
 // X switches the plotted heading. Passing through either light
 // deliberately also works, even with Follow turned off.
 if(crewConsume(q,k.aim))crewSoundTurn(q);
 if(crewConsume(q,k.fly)){
    p.view=(p.view+1)%3;
    if(p.view===1)f.lock=1;
    crewEvent(q,'openSea',a,{view:p.view});
 }
 if(p.view===1&&!f.lock)p.view=0;
 if(!p.print&&crewConsume(q,k.skill))crewPleatRoute(q);
 const g=CREW_SOUND_NOTES.find(o=>Math.abs(a.x-o.x)<65&&crewAirDistance(o,a)<65);
 p.call=g||null;
 const distance=g?crewAirDistance(a,g):Infinity;
 p.range=distance;
 // Wait until we leave this call before accepting a held note again.
 // An intentional press can still upgrade a reply on the same pass.
 if(!g||distance>44)p.spent=-1;
 const gold=distance<8.64;
 const improve=g&&gold&&!(p.gold&1<<g.i);
 p.near=!!g&&distance<=g.r&&!p.rest&&(p.spent!==g.i||improve);
 const held=!!(q.controls.held&k.use);
 const press=crewConsume(q,k.use);
 if(!p.rest&&(press||held)){
    if(p.near&&(press||p.spent!==g.i)){
       crewSoundReply(q,a,g,press&&gold);
       p.near=false;
    }else if(press){
       p.echo=q.t;crewEvent(q,'listen',a);
    }
 }
 if(!g||distance>43)p.sung=-1;
 else if(p.sung!==g.i&&distance<=37){
    p.sung=g.i;crewEvent(q,'calling',g,{i:g.i});
 }
 crewSoundAim(q);crewFlockTick(q,a);
 if(p.town&&!q.airOrders&&crewGap(a,CREW_PLEAT_GATE)<CREW_PLEAT_GATE.r){
    p.landing=true;return;
 }
 if(q.t<423)return;
 for(const exit of p.gates){
    const d=crewAirDistance(exit,a),bearing=angDiff(crewYaw(a,exit),f.yaw);
    if(d>exit.r||Math.abs(bearing)>1.285)continue;
    q.transfer={ocean:false,city:exit.city};q.airOrders=false;return;
 }
}
