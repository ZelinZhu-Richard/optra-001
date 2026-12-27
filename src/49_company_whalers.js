/* Book thieves fly relative to Edda instead of returning to a fixed
   spawn point. A brass clip trails a cotton line down to a window.
   Break it to return the most recent page before the next drain. */
const CREW_ESCORT=[
 ['clip','pin','mill'],
 ['clip','clip','lamp','pin','pin'],
 ['clip','clip','mill','lamp','tailor']
];
function crewConvoyOffset(ship,p,t){
 const {side,slot,index,kind,wave}=p;
 const u=t*.00833333,theta=index*2.398+wave*1.506+u*(kind==='pin'?.581:.416);
 let x,y,z;
 if(kind==='clip'){
    x=(27.719+Math.sin(u*.873+index)*5.71)*side;
    y=16.971+Math.cos(u*.764+index)*8.628;
    z=slot?16.473:-12.72;
 }else{
    x=(kind==='lamp'?37.791:45.484)*Math.cos(theta);
    y=30.313+7.798*Math.sin(theta*2.71);
    z=42.456*Math.sin(theta);
 }
 const enter=1-ss(-49,231,t);
 y+=enter*17.89;
 z+=enter*31.73;
 const out=crewLibraryPosition(ship.body,x,y,z);
 out.y=Math.min(181.244,out.y);
 return out;
}
function crewConvoyRaid(q,f,a,d){
 const s=d.ship,wave=d.wave,list=CREW_ESCORT[wave];
 for(let i=0;i<list.length;i++){
    const kind=list[i],side=i%2===wave%2?1:-1;
    const p={side,kind,slot:i,index:i,wave};
    const pos=crewConvoyOffset(s,p,0);
    const o=crewSkyUnit(q,kind,null,0,i,pos);
    o.convoy=p;o.bank=side*.171;o.yaw=shipYaw(s);
    o.wait=108+(i%3)*63;
    if(kind==='clip'){
       o.priority=-44;
       s.lamps=Math.max(0,s.lamps-1);s.faded++;s.flash=74;
       crewEvent(q,'roomDark',o,{rooms:s.lamps,unit:o.id});
       o.spool={x:side*4.856,y:14.618,z:i?8.515:-7.744,side,spent:0,
          pulled:0,delay:Math.round((501+261*i)/q.rules.speed),hot:0};
    }
 }
 function shipYaw(s){return s.body.yaw+Math.PI;}
 d.wave++;d.waveAt=q.t;d.sent=true;
 crewEvent(q,'skyWave',a,{index:wave,count:list.length});
}
function crewConvoyWing(q,f,o){
 const d=f.sky.mission,s=d.ship,p=o.convoy;
 p.travel=(p.travel||0)+(o.etch?.28:o.stun?.31:1);
 const target=crewConvoyOffset(s,p,p.travel);
 target.y=Math.max(target.y,crewWingTop(q,target.x,target.z,o.r*1.38)+7.812);
 const length=crewAirDistance(o,target);
 const m=length>.419?.419/length:1;
 o.x=lerp(o.x,target.x,m);o.y=lerp(o.y,target.y,m);o.z=lerp(o.z,target.z,m);
 o.vx=(o.x-o.ox)*120;o.vy=(o.y-o.oy)*120;o.vz=(o.z-o.oz)*120;
 const theta=o.spool?s.body.yaw+Math.PI:Math.atan2(-o.vx,-o.vz);
 const turn=angDiff(theta,o.yaw);
 o.yaw+=turn*.096;
 o.pitch=damp(o.pitch,Math.atan2(o.vy,Math.max(11,Math.hypot(o.vx,o.vz))),5.86,CREW_DT);
 o.bank=damp(o.bank,clamp(turn*3.48,-.811,.811)-p.side*.262,3.512,CREW_DT);
}
function crewStampThief(q,f,o){
 const s=f.sky.mission.ship,n=o.spool;
 n.end=crewLibraryPosition(s.body,n.x,n.y,n.z);
 if(n.hot)n.hot--;
 const gap=crewAirDistance(o,n.end);
 if(o.broken||o.stun||o.etch||o.age<91||gap>56){
    o.warning=0;return;
 }
 n.pulled++;
 if(n.pulled===n.delay-156){
    crewEvent(q,'pageTear',o,{unit:o.id});
 }
 if(n.pulled>=n.delay){
    s.lamps=Math.max(0,s.lamps-1);s.faded++;
    s.flash=79;n.spent++;n.hot=74;
    n.pulled=0;n.delay=Math.round(452/q.rules.speed);
    crewEvent(q,'roomDark',n.end,{rooms:s.lamps,unit:o.id});
 }
 o.aim=156;o.warning=Math.max(0,n.pulled>n.delay-156?n.delay-n.pulled:0);
}
function crewUnbind(q,f,o){
 const d=f.sky.mission,n=o.spool;
 if(!n||!d?.ship||d.finish)return;
 const s=d.ship;
 s.cleared++;s.song=134;
 const restore=Math.min(15-s.lamps,n.spent>0?1:0);
 s.lamps+=restore;s.relit+=restore;
 crewWingRepair(q,4,4);
 crewEvent(q,'pageFree',o,{rooms:s.lamps,unit:o.id,recovered:restore,to:n.end||s.body});
}
function crewEscortTick(q,f,a,d){
 const s=d.ship;
 if(!s||d.muster)return;
 if(d.reading){crewPagePassage(q,f,d);return;}
 if(!s.lamps){
    d.failed=true;d.finish=q.t;f.lock=0;
    f.sky.foes.length=f.sky.rounds.length=f.sky.zones.length=0;
    f.sky.target=0;
    crewEvent(q,'lostMail',s.body,{job:d.id});return;
 }
 if(!d.sent&&q.t>=d.next)crewConvoyRaid(q,f,a,d);
 if(d.sent&&!f.sky.foes.some(o=>o.hp&&!o.away)){
    d.sent=false;f.sky.target=0;d.next=q.t+277;
    f.sky.rounds=f.sky.rounds.filter(r=>!r.enemy);
    crewWingRepair(q,14);
    crewLooseLeaves(q,f,d);
 }
}

/* Every clip takes a page when it lands. After a wave the released
   paper flies past the pilot. Turn it with the mirror to send it
   to the lantern on Edda's brow. The flight continues on a miss. */
const CREW_WHISPER=[
 '“The sea was too wide for a bedtime story.”',
 '“So I folded it once, from one shore to the other.”',
 '“I put the moon in the crease.”',
 '“He was asleep before I could read the last page.”',
 '“I left it open. Just in case.”'
];
function crewLooseLeaves(q,f,d){
 const s=d.ship;
 const count=CREW_ESCORT[d.wave-1].filter(k=>k==='clip').length;
 const first=d.wave===1?0:d.wave===2?1:3;
 d.reading={at:q.t,notes:Array.from({length:count},(_,i)=>({
    index:first+i,beat:q.t+308+i*258,at:0,miss:false
 }))};
 d.next=d.reading.notes.at(-1).beat+237;
 s.song=121;f.reflect=0;f.guard=0;
 f.sky.rounds.length=0;f.sky.zones.length=0;
 crewEvent(q,'reading',s.body,{wave:d.wave});
}
function crewLeafCue(q,f){
 const passage=f?.sky.mission?.reading;
 if(!passage)return null;
 const page=passage.notes.find(t=>!t.at);
 if(!page)return null;
 const dt=page.beat-q.t;
 return {page,dt,ready:dt<=47&&dt>=-34};
}
function crewTurnPage(q,a,f,d){
 const cue=crewLeafCue(q,f);
 if(!cue)return false;
 const {page,ready,dt}=cue;
 if(!ready){
    if(dt>47&&dt<=194)crewEvent(q,'pageWait',a,{index:page.index});
    return false;
 }
 page.at=q.t;page.hit={x:a.x,y:a.y+1.444,z:a.z};
 page.perfect=Math.abs(dt)<=17;
 const s=d.ship;
 const restored=Math.min(15-s.lamps,page.perfect?2:1);
 s.relit+=restored;s.lamps+=restored;
 s.song=129;s.replies++;
 f.guard=31;
 crewWingRepair(q,page.perfect?19:13,page.perfect?11:7);
 crewPower(q,page.perfect?21:12);crewEnergy(a,18);
 crewEvent(q,'pageSent',a,{index:page.index,perfect:page.perfect,rooms:s.lamps});
 return true;
}
function crewPagePassage(q,f,d){
 const s=d.ship;
 for(const n of d.reading.notes){
    if(n.at||q.t-n.beat<=34)continue;
    n.at=q.t;n.miss=true;n.hit=crewGunPoint(crewLead(q),f,-1,1.616,1);
    crewEvent(q,'pageDrift',n.hit,{index:n.index});
 }
 if(q.t<d.next)return;
 d.reading=null;
 if(d.wave===CREW_ESCORT.length){
    d.rooms=s.lamps;d.answered=s.replies;
    crewNightWin(q);
 }
}
