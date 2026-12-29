/* Below the Ink. The hawk carries Tuck, the player steers her wings.
   The sea uses its own fixed clock. Inputs, aim and hit tests live on this
   page, independent of camera, aspect, graphics settings and the climb. */
const wakeSongs=[
 // Contacts are spaced from the previous impact. The swing of the wings
 // and a player's reaction window must fit between two close quills.
 [['quill',354],['quill',360],['right',346],['wave',332],['quill',316],
  ['left',326],['quill',327],['quill',218],['wave',316]],
 [['left',332],['wave',295],['quill',296],['quill',171],['right',287],
  ['part',302],['quill',268],['quill',153],['wave',273],['left',267]],
 [['wave',334],['part',283],['left',266],['quill',241],['quill',144],
  ['quill',144],['right',282],['eye',263],['wave',257],['quill',269],
  ['part',273],['wave',259]]
];
const wakeRules=[
 {max:6,tempo:1.149,reach:.448,grace:9,beat:53,silver:24,rearm:67},
 {max:5,tempo:1,reach:.362,grace:6,beat:36,silver:16,rearm:68},
 {max:3,tempo:.855,reach:.293,grace:4,beat:27,silver:10,rearm:69}
];
const wakeStrike=207,wakeLength=467,wakeCosts=[[4,5,6],[4,7,9],[5,8,11]];
function wakeNeed(q){
 return wakeCosts[q.level][q.phase];
}
function wakeNew(level=1,side=1){
 const hp=wakeRules[level].max;
 return {level,side:side===-1?-1:1,hp,phase:0,knots:0,charge:0,beat:-500,
    x:0,vx:0,bank:0,wing:0,turn:0,roll:0,at:0,t:0,tick:0,play:0,hold:0,
    state:'rise',stateAt:0,dive:0,impact:0,bruise:0,skill:0,open:0,hit:0,
    lash:0,rescue:0,ready:0,boost:0,heal:0,blind:0,chain:0,high:0,good:0,
    marks:0,points:0,perfect:0,parries:0,dodges:0,misses:0,damage:0,
    lane:null,ebb:null,bar:0,last:null,block:0,start:0,finish:0,counted:false};
}
function wakePhase(q,state){
 q.state=state;q.stateAt=q.at;q.t=0;
}
// Keep the end of a lunge even when a second volley is already armed or a
// full gauge cancels the forecast. Only the current lane can deal damage.
function wakeLean(q){
 const a=q.lane,d=a?a.end-q.at:999;
 const force=a?ss(165,34,d)*ss(-79,6,d)*ss(0,43,q.at-a.start):0;
 const swell=a&&!wakeQuill(a)?force:0;
 const echo=q.ebb,fade=echo?ss(79,0,q.at-echo.when):0;
 const add=(n,v)=>v+(fade?echo[n]*fade*(1-force):0);
 return {danger:add('danger',force),swell:add('swell',swell),
    slant:add('slant',swell*(a?.side||0)),spit:add('spit',a?.kind==='wave'?force:0)};
}
function wakeCast(q,lane){
 if(q.lane)q.ebb={...wakeLean(q),when:q.at};
 q.lane=lane;
}
function wakeAim(q){
 const song=wakeSongs[q.phase],rules=wakeRules[q.level];
 const [kind,beats]=song[q.bar%song.length];
 const length=Math.round(beats*rules.tempo);
 const side=kind==='left'?-1:kind==='right'?1:0;
 const which=kind==='part'?(q.x<0?-1:q.x>0?1:q.side):side;
 wakeCast(q,{kind,side,which,start:q.at,end:q.at+length,length,
    lock:kind==='quill'?Math.min(length-17,Math.round(139*rules.tempo)):length,
    x:q.x,locked:false,done:false});
 q.bar++;
}
function wakeQuill(a){
 return a?.kind==='quill'||a?.kind==='wave';
}
const wakeGates={part:.487,eye:.399,edge:.224};
function wakeSafe(a,x){
 // Two doors at the ends of a split wave, one door at the eye.
 return a.kind==='part'?Math.abs(x)>=wakeGates.part:a.kind==='eye'?Math.abs(x)<wakeGates.eye:a.side*x>wakeGates.edge;
}
function wakeGold(a,x){
 return Math.abs(x-(a.kind==='part'?Math.sign(x):a.side)*.703);
}
function wakeHit(q){
 const a=q.lane;
 if(!a||a.done)return null;
 const d=a.end-q.at,r=wakeRules[q.level],beat=wakeQuill(a);
 return {a,d,beat,inRange:a.kind!=='quill'||Math.abs(a.x-q.x)<=r.reach,
    ready:q.at-q.beat>=r.rearm,window:!beat||d>r.beat||d< -r.grace?0:d<=r.silver?2:1};
}
function wakeCutWindow(q){
 const d=wakeStrike-q.t;
 return q.state!=='dive'||q.skill||d>83||d<0?0:d<=32?2:1;
}
function wakeGain(q,n,emit){
 const prior=q.charge;
 q.charge=Math.min(wakeNeed(q),q.charge+n);
 if(prior<wakeNeed(q)&&q.charge===wakeNeed(q)){q.open=q.at;q.ready=1;emit('full');}
}
function wakeHurt(q,a,emit){
 q.chain=0;
 q.bruise=1;q.blind=q.at;
 q.damage++;
 if(q.level||q.hp>1)q.hp--;
 else q.last.saved=true;
 emit('hurt',a.kind);
 if(!q.hp){
    q.hold=17;wakePhase(q,'fall');
 }else q.hold=6;
}
function wakeContact(q,a,grade,x,emit){
 a.done=true;
 q.last={kind:a.kind,x,grade,when:q.at,side:a.side,aim:a.x};
 if(grade===-1){q.misses++;q.chain=0;emit('miss');return;}
 if(!grade){wakeHurt(q,a,emit);return;}
 const amount=grade===2?2:1;
 q.last.gain=Math.min(wakeNeed(q)-q.charge,amount);
 q.hit=1;q.good++;
 if(grade===2)q.perfect++;
 if(wakeQuill(a)){
    q.parries++;
    q.impact=grade===2?1:.51;
    q.hold=grade===2?9:4;
 }else q.dodges++;
 q.chain++;q.high=Math.max(q.high,q.chain);
 q.points+=50*amount+10*Math.min(10,q.chain);
 emit('catch',grade);
 wakeGain(q,amount,emit);
}
function wakeWind(q,input,emit){
 const h=wakeHit(q);
 if(!h)return;
 const {a,d,beat,ready}=h,r=wakeRules[q.level];
 if(!a.locked){
    a.x=q.x;
    if(d<=a.lock){a.locked=true;emit('lock',a.kind);}
 }
 if(d===Math.min(a.lock-4,Math.round(88*r.tempo)))emit('tell',a.kind);
 if(beat&&d===r.silver)emit('silver',a.kind);
 if(!beat){
    if(d<=0){
       const clear=wakeSafe(a,q.x);
       wakeContact(q,a,clear?(wakeGold(a,q.x)<.205?2:1):0,q.x,emit);
    }
    return;
 }
 const press=!!input.beat;
 const help=q.level===0&&input.held&&d===Math.min(r.beat,37);
 // A beat has a recovery. Tapping early can still clear the top of a
 // wave but cannot parry a quill. A short grace covers a late frame.
 if(ready&&(press||help)){
    q.beat=q.at;emit('flap');
    if(h.window&&d<=0&&h.inRange){wakeContact(q,a,h.window,q.x,emit);return;}
 }
 if(d>0)return;
 const age=q.at-q.beat;
 if(!d){
    // Once the tip reaches the rider its lane can no longer change.
    a.here=q.x;
    if(!h.inRange){
       wakeContact(q,a,-1,q.x,emit);return;
    }
    if(age<=r.beat+(a.kind==='wave'?17:0)){
       wakeContact(q,a,age<=r.silver?2:1,q.x,emit);return;
    }
 }
 if(d<=-r.grace){
    if(!q.level&&input.held)wakeContact(q,a,1,a.here,emit);
    else wakeContact(q,a,0,a.here,emit);
 }
}
function wakeRide(q,input,emit){
 const a=q.lane;
 let steer=clamp(input.steer||0,-1,1);
 if(!q.level&&!steer&&a&&!a.done){
    const hold=wakeQuill(a)?a.x:a.which*.703;
    steer=clamp((hold-q.x)*5.6,-1,1);
 }
 q.turn=damp(q.turn,steer,10,STEP);
 q.vx=damp(q.vx,steer*2.43,12.54,STEP);
 q.x=clamp(q.x+q.vx*STEP,-1,1);
 q.bank=damp(q.bank,-.426*q.turn-.213*q.x,8.94,STEP);
 const rule=wakeRules[q.level];
 if(!q.lane||q.lane.done&&q.at>q.lane.end+rule.grace)wakeAim(q);
 if(q.charge===wakeNeed(q)&&(input.dive||q.block>0)){
    wakePhase(q,'dive');
    wakeCast(q,null);q.charge=0;q.ready=0;q.skill=0;q.block=0;
    q.dive=q.x;q.roll=q.bank;q.hit=0;q.boost=1;
    emit('dive');return;
 }
 wakeWind(q,input,emit);
}
function wakeUnbind(q,input,emit){
 const t=q.t,grade=wakeCutWindow(q);
 if(input.beat&&t>=96&&t<124)q.lash=30;
 if((input.beat||q.lash>0)&&grade){
    q.skill=grade;q.lash=0;emit('cut',grade);
 }
 if(t===wakeStrike){
    q.knots++;if(q.knots===3)q.finish=q.tick-q.start;
    q.marks+=+(q.skill===2);
    q.points+=500+q.skill*150;
    q.impact=1;q.hold=q.skill===2?23:14;
    if(q.skill===2){
       const hp=q.hp;
       q.hp=Math.min(q.hp+1,wakeRules[q.level].max);
       if(q.hp>hp)q.heal=1;
    }
    emit('break',q.skill);
 }
 if(q.knots===3&&t>=364){
    q.x=q.turn=q.bank=q.vx=0;
    wakePhase(q,'dawn');emit('free');return;
 }
 if(t>=wakeLength){
    q.phase++;q.x=q.vx=q.turn=q.bank=0;q.lane=null;q.bar=0;q.last=null;
    q.wing=0;q.beat=-500;
    wakePhase(q,'ride');emit('ride',q.phase);
 }
}
function wakeStep(q,input={},emit=()=>{}){
 if(q.state==='lost'||q.state==='won')return;
 q.tick++;
 if(input.dive&&!q.block&&q.state==='ride')q.block=19;
 if(q.hold>0){q.hold--;return;}
 q.at++;q.t++;
 if(q.block>0)q.block--;
 if(q.lash>0)q.lash--;
 q.impact=Math.max(0,q.impact-.016);
 q.hit=Math.max(0,q.hit-.009);
 q.bruise=Math.max(0,q.bruise-.012);
 q.heal=Math.max(0,q.heal-.006);
 q.boost=Math.max(0,q.boost-.004);
 q.wing=ss(-1,19,q.at-q.beat)*ss(75,22,q.at-q.beat);
 if(q.state==='rise'){
    if(q.t>=361||input.dive){
       wakePhase(q,'ride');q.start=q.tick;emit('ride',0);
    }
 }else if(q.state==='ride'){
    q.play++;wakeRide(q,input,emit);
 }else if(q.state==='dive'){
    wakeUnbind(q,input,emit);
 }else if(q.state==='fall'&&q.t>=213){wakePhase(q,'lost');emit('lost');}
 else if(q.state==='dawn'&&(q.t>=1110||input.dive&&q.t>168)){wakePhase(q,'won');emit('won');}
}

function wakeSave(q,b){
 if(!b.duels?.kite||!q.finish||q.knots!==3||q.hp<=0||q.counted)return null;
 const w=b.wick||(b.wick={}),first=!w.wake;
 const r=w.wake||(w.wake={wins:0,best:[null,null,null],clean:false,marks:0,show:true});
 q.counted=true;
 const old=r.best[q.level];
 r.best[q.level]=Math.min(q.finish,old||10368000);
 r.wins=Math.min(999999,r.wins+1);
 r.marks=Math.max(r.marks,q.marks);
 if(!q.damage)r.clean=true;
 return {first,faster:!!old&&q.finish<old};
}
