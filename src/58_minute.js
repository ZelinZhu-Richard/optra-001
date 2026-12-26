/* The Minute Mail. A 60-second travelling shot across eight simulations.
   The director can set a clock and one control. Only the simulation
   decides whether a rider got through, and when the seal was earned. */
const MIN_CUT=840,MIN_OUT=MIN_CUT*8,MIN_END=7200;
const MIN_START=154,MIN_STOP=646,MIN_EARLY=361,MIN_LATE=463;
const MIN_AUTO=65534,MIN_MISS=65535;
const minuteActs=[
 {id:'fire',card:1,name:'One match',place:'The Flue',move:'Leap',goal:'Rise 66 m on the heat.',success:'Above the smoke',
  first:69,last:1580,lo:550,hi:660},
 {id:'silk',card:3,name:'The third kite',place:'Saffron Run',move:'Cast',goal:'Catch the third kite on gold.',success:'Three lines linked',
  first:216,last:1151,lo:672,hi:750},
 {id:'fox',name:'The wild post',place:'The Back Pages',move:'Recall',goal:'Cut the seal on the way back.',success:'Knot unbound',
  first:218,last:852,lo:618,hi:666},
 {id:'dial',name:'A return address',place:'Dear Yesterday',move:'Run',goal:'Take the stamp across the high bridge.',success:'Letter delivered',
  first:341,last:1620,lo:918,hi:1038},
 {id:'sea',card:2,name:'The tide turns',place:'Glasswake Sound',move:'Jump',goal:'Catch the second crest and land.',success:'Two crests skipped',
  first:249,last:1094,lo:738,hi:783},
 {id:'turn',name:'Through the fold',place:'The Endless Letter',move:'Bank',goal:'Fly through the gold centre.',success:'Twin stamp',
  first:3607,last:4698,lo:4282,hi:4324},
 {id:'ray',name:'A needle in the wind',place:'The Threadstorm',move:'Roll',goal:'Roll through the cut at the last instant.',success:'Threaded the storm',
  first:4417,last:5249,lo:4796,hi:4812},
 {id:'wing',card:0,name:'The last light',place:'Pale Finch',move:'Flap',goal:'Catch the swift on the wingtip.',success:'A reply from home',
  first:460,last:1478,lo:937,hi:1121}
];
/* Join two quadratic speed ramps to a linear stretch. A tap near the
   short window in the storm gets 102 film ticks to play 16 game ticks.
   No game timers, hit boxes or speed multipliers need special rules. */
function minuteClock(act,u){
 const rate=(act.hi-act.lo)/(MIN_LATE-MIN_EARLY);
 const t=clamp(u,0,MIN_CUT);
 if(t<MIN_EARLY){
    const v=MIN_EARLY-t;
    return Math.round(act.lo-v*rate-(act.lo-act.first-rate*MIN_EARLY)*(v/MIN_EARLY)**2);
 }
 if(t<=MIN_LATE)return Math.round(act.lo+(t-MIN_EARLY)*rate);
 const v=t-MIN_LATE,tail=MIN_CUT-MIN_LATE;
 return Math.round(act.hi+v*rate+(act.last-act.hi-rate*tail)*(v/tail)**2);
}
const minutePilot=()=>new Uint16Array(minuteActs.length).fill(MIN_AUTO);
const minuteIndex=t=>clamp(Math.floor(t/MIN_CUT),0,minuteActs.length-1);
// Tuck waits through the full suggested interval before stepping in.
const minutePulse=v=>v===MIN_AUTO?MIN_LATE:v;
const minuteValid=v=>Number.isInteger(v)&&(v===MIN_AUTO||v===MIN_MISS||v>=MIN_START&&v<=MIN_STOP);
const minuteTap=(act,v)=>v===MIN_MISS?Infinity:minuteClock(act,minutePulse(v));
function minuteTake(index){
 const act=minuteActs[index];
 const unit=act.card!==undefined?minutePostcard(act):
    act.id==='fox'?minuteFox():act.id==='dial'?minuteDial():
    act.id==='ray'?minuteStorm(act):minuteRibbon(act);
 return {index,act,unit,step:0,at:0,seal:false,hand:MIN_MISS,press:Infinity};
}
function minuteSeek(m,step,hand){
 if(!Number.isFinite(step)||!minuteValid(hand))return false;
 const u=clamp(Math.floor(step),0,MIN_CUT),at=minuteClock(m.act,u);
 const press=minuteTap(m.act,hand);
 if(press!==m.press){
    // Changing one decision only invalidates the portion that depended on it.
    const k=Math.min(m.press,press);
    if(k<m.unit.end)m.unit.trim(k);
 }
 m.step=u;m.hand=hand;m.press=press;m.at=at;
 m.unit.visit(at,press);
 m.seal=m.unit.won();
 return true;
}
function minuteRead(m){
 const q=m.unit.data,a=m.act;
 switch(a.id){
    case 'fire':return Math.floor(q.score.high)+' m high';
    case 'silk':return (q.score.linked||0)+' of 3 kites'+(q.score.gold?'  ·  Gold':'');
    case 'fox':return (9-q.left)+' of 9 knots cut';
    case 'dial':return q.falls?'A fall':q.done?'Delivered':q.stamp>0?'Stamp collected':'Bell '+((q.heard&4)?'rung':'waiting');
    case 'sea':return q.score.stamps+' of 2 crests';
    case 'turn':return q.marks[7]?q.marks[7].gap.toFixed(1)+' m off centre':'On the reverse';
    case 'ray':return q.p.life+' folds left';
    case 'wing':return q.score.stamps?'On the wing':'Closing in';
 }
}
