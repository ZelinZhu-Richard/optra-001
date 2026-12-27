/* The line cutters. Fight on Yori's moving pier without switching
   scenes. A hook is attached to an enemy, so you can defeat it,
   break its stance or signal Yori to pull when the line is taut.
   Pulling the line moves the entire fight by almost two roof spans. */
Object.assign(CREW_PLANS,{
    clawReach:{name:'Long claw',form:'fan',wind:99,late:48,hit:23,rest:81,half:1.227,reach:4.826,slant:.443,power:148,push:9.8},
    lowTail:{name:'Tail fan',form:'fan',wind:89,late:50,hit:25,rest:96,half:2.518,reach:5.638,power:174,push:11.3,low:true},
    tugHook:{name:'Haul in',form:'line',wind:118,late:56,hit:22,rest:82,width:1.383,reach:13.82,power:163,push:-31.77},
    tidePool:{name:'Undertow',form:'wave',wind:112,late:51,hit:143,rest:89,reach:17.1,width:.571,power:157,low:true,inward:true},
    clawShut:{name:'Close the claws',form:'beak',wind:114,late:74,hit:55,rest:97,reach:7.71,half:.982,width:.361,power:184,lift:3.68,push:9.84,low:true}
});
CREW_FOES.garnet={
 name:'Garnet',title:'Lobster of Red Wharf',hp:4626,guard:'front',r:1.082,h:2.88,mass:4.722,pace:3.674,poise:319,
 second:['clawShut','lowTail','tidePool','tugHook','clawReach','clawShut'],
 pattern:['tugHook','clawReach','lowTail','tidePool','clawShut','clawReach','tugHook','clawShut']
};
const CREW_LINE_CREWS=[
 [['snip',-4,-2.518],['snip',-2.71,2.516]],
 [['quill',-1.385,4.1],['lance',-3.762,-.472],['hound',-5.73,-4.781]],
 [['garnet',-3.38,0]]
];
const CREW_WHARF={inner:-16.871,outer:3.029,half:6.163};
function crewWharfRail(b,a,x,z){
 const v=CREW_WHARF;
 const {r,s}=crewPleatLocal(b,{x,z});
 return crewPleatPoint(b,clamp(r,b.r+v.inner+a.r,b.r+v.outer-a.r),clamp(s,a.r-v.half,v.half-a.r));
}
function crewWharfWave(q,m,b){
 m.spawn=q.t;m.cut=null;m.respite=0;m.verdict=null;
 const leader=crewLead(q);
 const wave=CREW_LINE_CREWS[m.wave];
 const big=m.wave===2;
 const ahead=m.direction??(crewPleatLocal(b,leader).r-b.r< -6.3);
 m.beckon=null;m.direction=null;
 let first;
 for(const [j,[kind,r,s]] of wave.entries()){
    const spot=crewPleatPoint(b,b.r+(ahead?r:-16.68-r),s);
    const yaw=crewYaw(spot,leader);
    const o=crewFoe(q,kind,spot.x,spot.z,{yaw,aware:true,ceiling:spot.y+.514,
       wait:big?96:57+52*j,scale:big?[.736,1,1.423][q.level]:[1.173,1.761,2.356][q.level]});
    o.post=b.i;o.rise=q.t;o.agro=2048;
    crewGround(q,o);
    first??=o;
 }
 m.nextAt=q.t+(big?171:96);
 q.pleat.threat=true;
 q.threat=376;q.peace=0;
 if(m.wave)crewEvent(q,'wharfCrew',first,{i:m.wave});
 // The opening look is towards the cutters. Later crews approach
 // from the empty end, giving the current camera time to turn.
 if(!m.wave||!q.focus)q.focus=first.id;
 if(big)crewWharfShow(q,m,b,first,ahead);
}
function crewPleatSiege(q,m,b){
 crewPleatPlace(q,b,b.r-13.437);
 Object.assign(m,{wave:0,held:3,wins:0,breaks:0,total:0,cuts:0,perfect:0,parries:q.stats.parries,
    drops:q.stats.falls,prev:q.stats.perfect});
 crewWharfWave(q,m,b);
 crewEvent(q,'wharfCrew',q.foes[0],{i:0});
}
function crewWharfStart(q,m){
 const candidates=q.foes.filter(o=>o.hp>0&&!o.gone&&!o.open&&!o.stun);
 if(!candidates.length)return;
 candidates.sort((a,b)=>b.hp-a.hp||a.id-b.id);
 const o=candidates[0];
 const span=[519,448,397][q.level]-(m.wave===2?38:0);
 const gold=[156,126,104][q.level];
 const side=++m.total%2?1:-1;
 m.cut={id:o.id,from:q.t,end:q.t+span,taut:q.t+span-gold,side,star:false};
 crewEvent(q,'wharfHook',o,{foe:o.id,side});
}
function crewWharfKey(q,m){
 const c=m.cut;
 if(!c||q.t<c.taut||q.t>c.end)return null;
 return {key:'tug',label:'Pull the line',progress:sat((c.end-q.t)/(c.end-c.taut))};
}
function crewWharfStop(q,m,kind){
 const a=crewLead(q),c=m.cut;
 if(!c)return;
 const o=q.foes.find(o=>o.id===c.id);
 const b=q.field.pleat.wards[m.i];
 const clean=kind==='pull'||kind==='answer';
 m.verdict={at:q.t,kind,side:c.side};
 m.cut=null;m.nextAt=q.t+[404,321,266][q.level];
 if(clean){
    m.wins++;
    if(kind==='answer')m.perfect++;
    crewPleatSnap(q,b);
    // A successful tug is also a party opener. Do not spend the
    // enemy's existing ink or send a weapon's elemental reaction.
    for(const body of q.foes){
       if(!body.hp||body.gone)continue;
       const source=body===o;
       const n=source?body.kind==='garnet'?462:273:124;
       crewDeal(q,a,body,{kind:'heave',power:n,guard:0,bypass:true,passive:true});
       if(body.hp>0)crewCrack(q,body,a,body.poise+1);
    }
    crewPower(q,12);a.safety=Math.max(73,a.safety);
    q.assist=Math.max(91,q.assist);
    crewFreeze(q,4,32,.671);
 }else if(kind==='miss'){
    m.held--;m.cuts++;
 }else m.breaks++;
 crewEvent(q,'wharfPull',o||a,{kind,side:c.side,held:m.held});
}
function crewPleatSiegeTick(q,m,b,a){
 if(m.wave===2){
    const beast=q.foes.find(o=>o.kind==='garnet');
    if(beast?.hp>0&&!beast.second&&beast.hp<beast.max*.57){
       beast.second=true;beast.guard=null;beast.cycle=0;beast.molt=q.t;
       crewEvent(q,'shedShell',beast,{foe:beast.id});
    }
 }
 const lift=q.stats.perfect>m.prev||q.stats.parries>m.parries;
 m.prev=q.stats.perfect;m.parries=q.stats.parries;
 const c=m.cut;
 if(c){
    // Freeze the fuse for the entire burst shot even with the camera
    // turned off. The timing window is the same for every player.
    const span=crewFormOf(a)?.cinema;
    if(span&&a.action.age<span+13){c.from++;c.taut++;c.end++;}
    const o=q.foes.find(o=>o.id===c.id);
    if(q.t>=c.taut&&lift)crewWharfStop(q,m,'answer');
    else if(!o?.hp||o.open)crewWharfStop(q,m,'break');
    else if(q.t>=c.end)crewWharfStop(q,m,'miss');
    else if(q.t>=c.taut&&!c.star){
       crewEvent(q,'wharfGold',a);c.star=true;
    }
 }
 if(!m.held){crewPleatMiss(q,'The last rope broke. Pull when the line turns gold.');return;}
 if(!q.foes.some(o=>o.hp>0)){
    if(!m.respite)m.respite=q.t;
    const quiet=q.t-m.respite;
    if(m.wave<2&&quiet>=33&&!b.move&&!m.beckon){
       m.direction=crewPleatLocal(b,a).r-b.r< -6.3;
       m.beckon=crewWharfComing(m,b,0);
    }
    if(b.move||quiet<(m.wave===2?82:177))return;
    if(m.wave===2){
       crewPleatWin(q,m,!m.cuts&&q.stats.falls===m.drops);
       return;
    }
    m.wave++;
    crewHealParty(q,109,true);
    crewWharfWave(q,m,b);
    return;
 }
 if(!m.cut&&q.t>=m.nextAt&&!b.move)crewWharfStart(q,m);
}

/* Keep the complete combat simulation in the translating pier frame.
   Each start and end of a swept contact receives exactly the same
   displacement. A moving line cannot invent a parry or erase a bolt.
   Travel arts, delayed dives and fallen figures inherit it as well. */
function crewWharfMove(q,b){
 const dx=b.dx*(b.r-b.prev),dz=b.dz*(b.r-b.prev);
 const move=o=>{
    if(!o||!Number.isFinite(o.x)||!Number.isFinite(o.z))return;
    o.x+=dx;o.z+=dz;
    if(Number.isFinite(o.ox)){o.ox+=dx;o.oz+=dz;}
 };
 const line=l=>{move(l?.start);move(l?.end);};
 for(const a of q.roster)if(a.fade||a.stay||a===crewLead(q)){
    move(a);move(a.action?.origin);move(a.action?.aim);
    if(a.travel){
       const t=a.travel;
       move(t.start);move(t.back);line(t.line);
       for(const p of t.trail)move(p);
    }
 }
 for(const o of q.foes){
    if(o.gone)continue;
    move(o);move(o.from);move(o.pull);move(o.plan);move(o.plan?.mark);
 }
 for(const o of q.shots)move(o);
 for(const e of q.effects)move(e);
 const shiftWing=o=>{
    move(o);move(o.dive);move(o.dive?.origin);
    move(o.path);move(o.path?.start);
    for(const p of o.ribbon)move(p);
 };
 for(const o of q.beasts||[])shiftWing(o);
 if(q.ninth)shiftWing(q.ninth);
 move(q.kite);move(q.relay);line(q.tow);
}

function crewWharfComing(m,b,j){
 const [,r,s]=CREW_LINE_CREWS[m.wave+1][j];
 return crewPleatPoint(b,b.r+(m.direction?r:-16.68-r),s);
}
function crewWharfShow(q,m,b,boss,ahead){
 const a=crewLead(q),yaw=crewYaw(a,boss);
 q.pleat.bearing={at:q.t,yaw};
 if(q.book.cinema===false||m.attempt>1)return;
 m.film={age:0,span:338,dir:ahead?1:-1,boss,r:crewPleatLocal(b,boss).r};
 crewPleatMode(q,m,'haul');
 crewClear(q);
}
function crewWharfFilmTick(q,m){
 const f=m.film,k=CREW_KEY;
 const skip=q.controls.tap&(k.cut|k.jump|k.use|k.evade);
 f.age++;
 if(f.age===151)crewEvent(q,'lobsterDown',f.boss);
 if(f.age===229)crewEvent(q,'lobsterRattle',f.boss);
 if(f.age>=f.span||f.age>18&&skip||q.book.cinema===false){
    const yaw=crewYaw(crewLead(q),f.boss);
    q.pleat.bearing={at:q.t,yaw};
    q.controls.yaw=q.controls.dir=yaw;
    m.film=null;
    crewPleatMode(q,m,'play');
 }
 crewClear(q);
 return true;
}
