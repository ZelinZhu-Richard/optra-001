/* Mora, the Long Night. Oriel kept the sun still. Every evening he
   owed the island has come to the counter, folded into a single moth.
   Free the two knots in the ribbon, then hold its broken seal to the
   light. No lives or resources from the walk are wagered here. */
const moraWords=[
 ['Tuck','“A blue door. A green sail. Three knocks. Does that sound like home?”'],
 ['Oriel','“Yes. But there were four of us.”'],
 ['Oriel','“Every day I held the sun still, my sister carried the night a little further.”'],
 ['At the door','Three small knocks. Then a fourth.']
];
const moraEnding=[
 ['Oriel','“I kept a chair for you.”'],
 ['Mora','“I know. I saw the light.”'],
 ['Under the seal','One more line appears in the little letter. “Bring the postman too.”']
];
const moraOpenIndex=()=>highLetters.length+highFragments.length;
const moraEndIndex=()=>moraOpenIndex()+moraWords.length;
const inMora=()=>trip.high?.game?.kind===0;
const moraHP=[116,148],moraLife=6;
const moraFacing=-.449;
const moraC=Math.cos(moraFacing),moraS=-Math.sin(moraFacing);
// X across the face of the postmark. V forward towards the moth.
function moraPoint(x,y,v){
 return {x:highPost.x+moraC*x+moraS*v,y:highPost.y+y,z:highPost.z+moraS*x-moraC*v};
}
function moraLocal(p=P){
 const dx=p.x-highPost.x,dz=p.z-highPost.z;
 return {x:dx*moraC+dz*moraS,y:p.y-highPost.y,v:dx*moraS-dz*moraC};
}
const moraFlourish=t=>Math.sin(sat(t)*Math.PI);
const moraCanBow=g=>g&&['battle','open','lens'].includes(g.state)&&!g.struck&&g.cut<1;
function moraBook(v){
 const n=(value,m)=>Number.isSafeInteger(value)&&value>0&&value<=m?value:0;
 const wins=n(v?.wins,99999),best=n(v?.time,86400*120);
 return {wins,time:wins&&best>=1200?best:0,clean:!!wins&&v?.clean===true,
    second:!wins&&v?.second===true,invited:!!wins&&v?.invited===true};
}
function moraGame(second=false){
 const phase=second?1:0;
 return {kind:0,state:'rise',phase,age:0,tick:0,active:0,cycle:0,life:moraLife,hp:moraHP[phase],
    poise:0,cut:0,cool:0,inv:0,hit:0,flinch:0,burst:0,last:0,clean:!second,
    parries:0,shots:0,struck:false,replies:0,marks:[],bolt:null,
    restart:second,grace:0,returning:null,land:null};
}
function moraState(g,state){
 g.state=state;g.age=g.cut=g.cool=g.grace=g.replies=0;
 g.bolt=g.returning=g.land=null;
 g.struck=false;g.marks=[];
 if(trip.road)trip.road.kick=0;
 solarCancel();onHigh('mora-'+state,highPost,g);
}
function moraStart(h,second=false){
 h.game=moraGame(second);h.reading=-1;
 solarClear();
 onHigh('mora-rise',highPost,h.game);
}
function moraFinish(h,g){
 highEnd(h);
 h.reading=moraEndIndex();h.age=0;
 onHigh('paper',highPost);
}
function moraUnfold(g){
 const log=highLog(),m=log.mora??=moraBook();
 if(!g.phase){
    if(!m.wins)m.second=true;
    moraState(g,'shift');
    return;
 }
 m.wins=Math.min(99999,m.wins+1);m.second=false;
 if(!g.restart&&g.active>=1200&&g.active<=86400*120)m.time=Math.min(m.time||g.active,g.active);
 if(g.clean&&!g.restart)m.clean=true;
 moraState(g,'won');
}
function moraAdvance(g){
 if(g.state==='shift'){
    g.phase=1;g.hp=moraHP[1];
    g.life=Math.min(moraLife,g.life+2);
 }
 g.cycle=g.poise=g.flinch=g.hit=g.burst=0;
 g.inv=55;
 moraState(g,'battle');
}
function moraHurt(g){
 if(g.inv||g.state!=='battle')return;
 g.life--;g.clean=false;g.inv=121;g.flinch=49;g.hit++;
 onHigh('mora-hurt',highPost,g);
 if(!g.life)moraState(g,'fall');
}
function moraCut(g,damage,poise,type){
 if(g.state!=='battle'&&g.state!=='open')return;
 const open=g.state==='open';
 g.hp=Math.max(0,g.hp-damage);
 if(!open)g.poise=Math.min(13,g.poise+poise);
 g.burst=31;g.last=damage;
 if(type==='return')g.parries++;
 onHigh(type,highPost,g);
 if(!g.hp){
    g.poise=0;moraState(g,'lens');
 }else if(!open&&g.poise>=13){
    g.poise=0;
    const land=moraLocal();
    moraState(g,'open');
    g.land={x:clamp(land.x,-4.11,4.11),v:clamp(land.v+2.72,-1.16,6.22)};
 }
}
function moraStep(h,g){
 const enter=!!(IN.grab||IN.slash);
 IN.grab=IN.slash=IN.cast=IN.wing=IN.fan=IN.roll=IN.gust=0;
 for(const k of ['cool','inv','flinch','burst'])if(g[k]>0)g[k]--;
 if(g.cut&&++g.cut>57)g.cut=0;
 g.age++;
 if(g.state==='rise'||g.state==='shift'){
    if(g.age>=(g.state==='rise'?594:393)||g.age>51&&enter)moraAdvance(g);
    return;
 }
 if(g.state==='fall'){
    if(enter&&g.age>=72){
       const second=!!g.phase;
       const a=moraGame(second);
       a.tick=g.tick;a.clean=false;
       Object.assign(g,a);
       moraAdvance(g);
    }
    return;
 }
 if(g.state==='won'){
    if(g.age>=933||g.age>107&&enter)moraFinish(h,g);
    return;
 }
 g.active++;
 // A swipe while winding the bow lets the string down. Released arrows
 // keep their flight. Each press commits the hand for 57 ticks.
 if(enter&&!g.cut&&(g.state==='battle'||g.state==='open')){
    solarCancel();g.cut=1;onHigh('swing',highPost,g);
 }
 const q=moraCore(g),yaw=Math.atan2(P.x-q.x,P.z-q.z);
 if(P.state==='ground'&&Math.abs(IN.x)+Math.abs(IN.y)<.217)P.yaw+=angDiff(yaw,P.yaw)*(1-Math.exp(-STEP*13));
 if(g.bolt)moraFlight(g);
 if(g.state==='open'){
    if(g.cut===15&&!g.struck&&distanceTo(solarOrigin(),moraCore(g))<=4.9){
       g.struck=true;moraCut(g,21,0,'breaker');
    }
    if(g.state==='open'&&(g.age>=513||g.struck&&g.cut>=44)){
       const next=g.cycle+1;
       moraState(g,'battle');g.cycle=next;
    }
 }else if(g.state==='battle')moraAttack(g);
}

// Keep the courier on the ordinary collision surface. Ease only the
// outward component as the ink boundary approaches the lip of the deck.
function moraWalk(){
 const {x,y,sprint,cam}=IN,g=trip.high.game;
 const active=['battle','open','lens'].includes(g.state);
 if(!active){
    IN.x=IN.y=IN.jump=0;IN.sprint=false;
 }else{
    IN.cam=moraFacing;
    const p=moraLocal(),l=Math.hypot(p.x,p.v)||1,dot=(p.x*x+p.v*y)/l;
    const wall=Math.max(0,dot)*ss(8.85,10.713,l);
    const ease=g.state==='lens'?lerp(.511,1,ss(.761,3,horiz(P,moraLock(g)))):1;
    IN.x=ease*(x-p.x*wall/l);IN.y=ease*(y-p.v*wall/l);
    if(ease<1)IN.sprint=false;
 }
 IN.jump=IN.jump&&!g.flinch?IN.jump:0;
 IN.grab=IN.use=IN.cast=IN.slash=IN.roll=IN.wing=IN.fan=0;
 stepPlayer(STEP);
 Object.assign(IN,{x,y,sprint,cam});
}
