
/* The Night Shift. Mallow carries three wicks off into the dark.
   Each return follows the train as it moves. A yellow spark comes
   back off the fan, a red thread passes under a jump, a wing shadow
   marks the strip of paper about to be struck. */
const lineGates=[
 {at:40,entry:13,seat:7.25,title:'The reading room',moves:['spark','thread','spark']},
 {at:88,entry:59,seat:49,title:'The sorting room',moves:['wing','spark','thread','spark']},
 {at:136,entry:105,seat:97,title:'The engine',moves:['spark','wing','thread','spark','split','spark']}
];
const lineTargets=[[2,2,3],[3,3,4]],flybackTicks=69,linePrizeTicks=1008;
const lineKinds=['spark','wing','thread','split'];
const linePulseKinds=['approach','charge','cast','return','quiet','rise','finish','gather','rescue'];
const lineLimit=d=>lineGates[d.stage].at-9.8;
const lineNeed=d=>lineTargets[d.expert][d.stage];
const lineCooling=d=>d.fan>=0&&d.fan<82;
const lineGuard=d=>d.fan>=3&&d.fan<=(d.expert?35:51);
const lineWaiting=()=>caravan.rider&&caravan.rider.u<17.1&&!caravan.duty&&!caravan.call&&
 !P.carry&&!P.burning&&!P.fade&&P.match<=0&&!trip.cut&&!trip.wing&&P.stun<=0&&P.tumble<=0&&lineAllowed();
function newNightShift(expert=0){
 return {
    expert:expert?1:0,phase:'approach',stage:0,move:'spark',cue:0,start:0,tick:0,
    health:3,damage:0,rescues:0,clean:0,assist:0,perfect:0,score:0,
    hits:0,index:0,fan:-1,thud:0,shine:0,slow:0,flash:0,arm:0,
    u:lineLiftSeat,v:0,height:0,hold:0,at:0,lane:0,speed:0,up:0,
    turnU:0,turnV:0,turnH:0,teach:0,time:0,walk:0
 };
}
function nightShift(expert=false){
 if(!lineWaiting()||expert&&!journal.line.wins)return false;
 const r=caravan,d=r.duty=newNightShift(expert);
 d.u=r.rider.u;d.v=r.rider.v;
 lineHands();
 P.stam=P.max;P.tired=false;
 IN.cam=P.yaw=r.cam;IN.pitch=-.15;
 onLantern('start',d);return true;
}
function dropShift(won=false){
 if(!caravan.duty)return;
 const d=caravan.duty;
 caravan.duty=null;
 lineHands();onLantern(won?'free':'off',d);
}
function linePhase(d,phase,ticks=0){
 d.phase=phase;d.cue=d.start=ticks;
}
function strikeFan(d){
 if(!d||lineCooling(d)||d.phase==='finish'||d.phase==='rescue'||P.stun>0)return false;
 d.fan=0;onLantern('fan',d);return true;
}
function nightHands(){
 const d=caravan.duty;
 if(!d){
    if(IN.grab&&lineWaiting())nightShift((IN.grab===2||IN.grab!==3&&IN.sprint)&&journal.line.wins>0);
    return;
 }
 if(d.phase==='finish'){
    if(d.cue<linePrizeTicks-49&&(IN.jump||IN.grab||IN.drop))d.cue=1;
    lineHands();return;
 }
 if(d.phase==='rescue'){lineHands();return;}
 if(IN.drop){dropShift();return;}
 if(IN.use||IN.slash)strikeFan(d);
 IN.grab=IN.use=IN.slash=IN.cast=IN.gust=IN.wing=IN.roll=0;
}
function lineCharge(d){
 const g=lineGates[d.stage],cycle=g.moves;
 d.move=cycle[d.index++%cycle.length];
 d.lane=d.move==='split'?(d.v<0?-1:1):clamp(d.v,-3.53,3.53);
 d.at=g.at;d.up=d.move==='thread'?.17:3.12;
 d.speed=(d.move==='thread'?13.7:d.move==='spark'?15.28:18.44)*
     (d.expert?1.324:1)*(1-.0907*d.assist);
 const first=d.stage===0&&d.hits===0&&d.index===1;
 const hold=(d.move==='spark'?115:d.move==='thread'?104:142)+(first?68:0);
 linePhase(d,'charge',Math.round(hold*(d.expert?.71:1)+d.assist*15));
 onLantern('draw',d);
}
function lineReadyTime(d){
 if(!d||!d.speed)return Infinity;
 if(d.phase==='cast'||d.phase==='charge'){
    const delay=d.phase==='charge'?d.cue*STEP:0;
    const closing=Math.max(2,d.speed+d.walk);
    const march=delay+(d.at-d.u-delay*d.walk)/closing;
    const blocked=delay+(d.at-lineLimit(d))/d.speed;
    return Math.max(blocked,march);
 }
 return Infinity;
}
function lineRisk(d,v=d.v){
 return d.move==='wing'?Math.abs(v-d.lane)<2.084:d.move==='split'?v*d.lane>-.73:
    d.move==='thread'||Math.abs(v-d.lane)<.899;
}
function lineTurnChance(d){
 if(!d||d.move!=='spark'||Math.abs(d.v-d.lane)>3.136||d.height>1.947||lineCooling(d))return false;
 const eta=lineReadyTime(d);
 return eta>=.012&&eta<(d.expert?.37:.519);
}
function lineClearSeconds(d){return (d.expert?.393:.54)+d.assist*.076;}
function lineLaunch(d){
 linePhase(d,'cast');
 onLantern('cast',d);
}
function lampReturn(d){
 const good=d.fan<=18;
 if(good)d.perfect++;
 d.score+=good?3:1;d.shine=good?61:42;
 d.slow=good?9:3;
 d.turnU=d.at;d.turnV=d.lane;d.turnH=d.up;
 d.arm=good?1:0;
 linePhase(d,'return',flybackTicks);
 onLantern(good?'perfect':'answer',d);
}
function lampLight(d){
 const book=journal.line;
 book.lights|=1<<d.stage;
 d.flash=133;d.health=Math.min(3,d.health+1);
 d.clean=0;d.assist=0;d.index=0;
 linePhase(d,'rise',201);
 onLantern('light',d);
}
function ringOut(d,miss=false){
 d.teach=0;
 linePhase(d,'quiet',Math.round((miss?104:75)*(d.expert?.67:1)+d.assist*5));
 if(miss)onLantern('miss',d);
}
function lineMend(d){
 const r=caravan;
 d.rescues++;d.clean++;
 if(!d.expert)d.assist=Math.min(3,d.clean);
 d.turnU=d.u;d.turnV=d.v;d.turnH=d.height;
 d.fan=-1;d.thud=d.shine=d.slow=0;
 d.arm=0;d.hold=0;
 linePhase(d,'rescue',198);
 P.stun=0;P.vx=P.vy=P.vz=0;P.speed=0;
 setState('air');r.rider=null;r.awake=true;r.skip=0;r.grace=1;
 onLantern('rescue',d);
}
function lampHit(d){
 d.health--;d.damage++;d.thud=64;d.fan=-1;
 P.stun=.174;
 onLantern('hurt',d);
 if(d.health>0)ringOut(d,true);
 else lineMend(d);
}
function lampAward(d){
 const book=journal.line,level=d.expert;
 const ticks=d.time,best=book.best[level];
 book.lights=7;book.wins=Math.min(999999,book.wins+1);
 book.perfect=Math.max(book.perfect,d.perfect);
 if(!d.damage&&!d.rescues)book.clean|=1<<level;
 book.best[level]=best?Math.min(best,ticks):ticks;
 d.at=best||0;
 linePhase(d,'finish',linePrizeTicks);
 P.yaw=caravan.cam;
 P.vx=P.vy=P.vz=P.speed=0;P.stam=P.max;P.tired=false;
 onLantern('win',d);
}
// An unlit bank of windows trails a ribbon across the carriage.
// Running into it leaves all motion along the roof tangent intact.
function lampBrake(d,f){
 const limit=lineLimit(d);
 if(f.u<=limit||d.phase==='rise'||d.phase==='gather'||d.phase==='finish')return f;
 const r=caravan,height=clamp(P.y-f.y,0,5);
 const a=lineSpot(r.now,limit,f.v,0,r.foot);
 const along=(P.vx*a.ax+P.vz*a.az)/(a.ax*a.ax+a.az*a.az);
 P.x=a.x;P.z=a.z;P.y=a.y+height;
 if(along>0){
    const speed=!r.rider?Math.max(0,along-lanternSpeed):along;
    P.vx-=a.ax*speed;P.vz-=a.az*speed;P.speed=Math.hypot(P.vx,P.vz);
 }
 if(r.rider)plantOnLine(a,false);
 return a;
}
function lampAt(d){
 const r=caravan;
 const f=r.rider?lineSpot(r.now,r.rider.u,r.rider.v,0,r.foot):
   r.awake?lineFloor(r.now,P.x,P.y,P.z,5,r.foot):null;
 if(!f)return null;
 const a=lampBrake(d,f);
 d.walk=lerp(d.walk,clamp((a.u-d.u)/STEP,-10,10),.28);
 d.u=a.u;d.v=a.v;d.height=P.y-a.y;
 return a;
}
function lampMendStep(d,dt){
 const r=caravan,p=1-d.cue/198,gate=lineGates[d.stage];
 const before=r.last;r.last=r.now;r.now=before;
 lineDeck(r.now,lineDistance());
 const k=ss(.032,1,p);
 const u=lerp(d.turnU,gate.seat,k),v=lerp(d.turnV,0,k);
 const spot=lineSpot(r.now,u,v,0,r.foot);
 const x=P.px=P.x,y=P.py=P.y,z=P.pz=P.z;
 P.x=spot.x;P.z=spot.z;P.y=spot.y+lerp(d.turnH,0,k)+5*Math.sin(Math.PI*k);
 P.vx=P.vy=P.vz=P.speed=0;
 P.yaw=IN.cam=r.cam=lineHeading(r.now,u);P.airT+=dt;
 d.u=u;d.v=v;d.height=P.y-spot.y;
 if(!d.cue){
    setState('ground');P.airT=.12;P.coy=.12;P.jumped=0;
    plantOnLine(spot,false);P.match=P.stun=0;P.tired=false;P.stam=P.max;
    if(d.hits>=lineNeed(d)){
       if(d.stage===2)linePhase(d,'gather');
       else {d.stage++;d.hits=0;d.move='spark';linePhase(d,'approach');}
    }else linePhase(d,'approach');
    d.health=3;d.index=0;d.walk=0;
    onLantern('saved',d);
 }
 logStep(dt,x,y,z,true);
}
// Project a cast into the same coordinates as the player's feet. Use
// the continuous relative motion of both endpoints. A fast sprint or
// a jumping courier cannot skip the entire strip in one physics step.
function lampSweep(d,oldU,oldV,oldH){
 const before=d.at-oldU;
 d.at-=d.speed*STEP;
 d.up=d.move==='thread'?.212:1.032+2.362*ss(0,1,1-(lineGates[d.stage].at-d.at)*.157);
 const after=d.at-d.u;
 const nearest=Math.abs(after-before)<1e-9?1:sat(before/(before-after));
 const v=lerp(oldV,d.v,nearest),heel=lerp(oldH,d.height,nearest);
 const dist=Math.abs(lerp(before,after,nearest));
 if(d.move==='spark'&&lineGuard(d)&&Math.abs(v-d.lane)<3.136&&heel<1.947&&
    after<2.743&&before>-.544&&P.stun<=0){
    lampReturn(d);return;
 }
 const hit=dist<(d.move==='spark'?.771:d.move==='thread'?.505:1.37)&&lineRisk(d,v);
 if(hit&&(d.move==='thread'?heel<.64:d.move==='spark'?heel<1.46:true)){
    lampHit(d);return;
 }
 if(after< -2.27||d.at<.023){
    const miss=d.move==='spark';
    if(!miss){d.score++;onLantern('clear',d);}
    ringOut(d,miss);return;
 }
 if(!d.teach&&lineReadyTime(d)<lineClearSeconds(d)){
    d.teach=1;onLantern('now',d);
 }
}
function lampWork(d){
 if(d.phase==='charge'){
    if(d.cue>65&&d.move==='spark')d.lane=clamp(d.v,-3.76,3.76);
    if(!d.cue)lineLaunch(d);
 }else if(d.phase==='return'){
    const p=1-d.cue/flybackTicks;
    d.at=lerp(d.turnU,lineGates[d.stage].at,ss(-.1,1,p));
    d.lane=lerp(d.turnV,0,p);
    d.up=lerp(d.turnH,3.55,p)+2.057*Math.sin(Math.PI*p);
    if(!d.cue){
       d.hits++;
       if(d.hits>=lineNeed(d))lampLight(d);
       else {d.flash=51;onLantern('moth',d);ringOut(d);}
    }
 }else if(d.phase==='quiet'&&!d.cue)lineCharge(d);
 else if(d.phase==='rise'&&!d.cue){
    if(d.stage<2){
       d.stage++;d.index=0;d.hits=0;d.move='spark';
       linePhase(d,'approach');onLantern('run',d);
    }else {linePhase(d,'gather');onLantern('heart',d);}
 }else if(d.phase==='approach'&&d.u>=lineGates[d.stage].entry)lineCharge(d);
 else if(d.phase==='gather'&&caravan.rider&&d.u>=133.5)lampAward(d);
 else if(d.phase==='finish'&&!d.cue)dropShift(true);
}
function nightStep(){
 const r=caravan,d=r.duty;
 if(!d)return;
 if(P.fade>0||P.state==='glide'||P.state==='swim'||P.carry||!lineAllowed()){
    dropShift(d.phase==='finish');return;
 }
 if(d.phase!=='finish')d.time++;
 d.tick++;
 if(d.fan>=0&&++d.fan>=82)d.fan=-1;
 if(d.shine>0)d.shine--;
 if(d.thud>0)d.thud--;
 if(d.flash>0)d.flash--;
 if(d.phase==='rescue'){
    if(d.cue>0)d.cue--;
    lampMendStep(d,STEP);return;
 }
 const oldU=d.u,oldV=d.v,oldH=d.height;
 if(!lampAt(d)){
    if(++d.hold>=16)lineMend(d);
    return;
 }
 d.hold=0;
 if(d.slow>0){d.slow--;return;}
 if(d.cue>0)d.cue--;
 if(d.phase==='cast')lampSweep(d,oldU,oldV,oldH);
 else lampWork(d);
}
