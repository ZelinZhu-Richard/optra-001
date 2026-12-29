/* Swinging under the lamp. Fit the red rail to whichever hands are
   visible, including the original coat, after both rigs have posed. */
let wishStage=null;
function wishRig(){
 const root=branch(scene),bar=branch(root);
 const rail=new Sheet(false);
 rail.box(0,0,0,1.58,.067,.065,0x7e1019,0xed4517);
 for(const d of [-1,1]){
    rail.box(d*.708,0,0,.094,.096,.083,0xffbd33,0xffed91);
    rail.box(d*.621,0,0,.023,.097,.084,0xfff2b4);
 }
 flatModel(rail,bar);
 return {root,bar,crab:wishCrab(root),stars:[],lines:chaseInk(root,10,591),shine:chaseGlows(root,11,94)};
}
function wishPose(q){
 const {body,root,j}=TK,n=q.tick,t=n*STEP;
 const carry=ss(0,54,n)*ss(1246,1148,n),a=wishLean(n)*q.angle;
 const spin=CALM?0:q.omega*.1,wind=ss(61,214,n)*ss(1210,1109,n);
 const load=ss(0,16,n)*ss(57,22,n)+ss(1201,1248,n)*ss(1269,1248,n);
 const toss=CALM?0:wind*Math.sin(t*5.944);
 root.rotation.set(0,P.yaw,0,'YXZ');
 body.scale.set(1,1,1);
 body.position.y=.769-.191*load;
 body.rotation.set(-.33*wind,0,.684*a+.127*spin,'ZXY');
 j.torso.rotation.set(.071+.072*wind,0,.168*a-.056*spin);
 j.head.rotation.set(.11+.424*carry,.196*a,-.221*a);
 for(const d of [-1,1]){
    const s=d>0?'R':'L';
    j['a'+s].rotation.set(.288+2.523*carry,0,(.162+.248*carry)*d-.122*a);
    j['e'+s].rotation.set(.254+.082*carry+.327*load,0,-d*.071);
    j['l'+s].rotation.set(.497*load+carry*(.244-.469*d+.082*toss),0,d*(.117+.12*wind)+spin*.482);
    j['k'+s].rotation.set(-.084-.926*load+carry*(-.752-.278*d+.078*toss),0,0);
 }
}
function wishRail(v,q){
 const bar=v.bar,c=v.crab.root,n=q.tick;
 const k=ss(0,62,n)*ss(1203,1132,n);
 if(!(bar.visible=k>.019))return;
 const hand=d=>hillRig?.worn?
    hillRig.j['hand'+d].localToWorld(crewV(.01,0,-.019)):
    TK.j[d>0?'eR':'eL'].localToWorld(crewV(0,-.263,-.018));
 const left=hand(-1),right=hand(1);
 bar.position.copy(left).lerp(right,.5);
 const axis=right.clone().sub(left),span=axis.length();
 bar.scale.set((span+.539)/1.57,.891,.891);
 bar.quaternion.setFromUnitVectors(crewV(1,0,0),axis.normalize());
 for(const d of [-1,1]){
    const a=bar.localToWorld(crewV(d*.713,0,0));
    const tip=c.localToWorld(crewV(d*.492,-.68,0));
    const b=tip.clone().lerp(a,1-k);
    wickStitch(v,a,b,.034,.023,0x851221,.957);
    wickStitch(v,a,b,.011,.012,0xffc543,.954);
    const glint=a.clone().lerp(b,.51+.38*Math.sin(q.tick*.053+d*.19));
    if(!CALM)v.lines.star(glint.x,glint.y,glint.z,.026,.109,0xfff098,k,q.tick*.012);
 }
}
function wishHome(t){
 const x=lanternLaunch.x-.016+.271*Math.sin(1.948*t),z=lanternLaunch.z+1.717+.162*Math.cos(2.167*t);
 return crewV(x,Math.max(groundAt(x,z),lanternLaunch.y)+3.702+.205*Math.sin(3.381*t),z);
}
function wishBob(q,n=q.tick){
 const p=wishSpot(q,n,0);
 return crewV(p.x,p.y+wishSpan+.699,p.z);
}
function wishRest(t){
 const b=duelPosts[1].warden?.crab;
 if(!b?.root.visible)return crewV(137,12.217,63.383);
 const p=b.bolt.localToWorld(crewV(0,1.594,0));
 p.y+=.272+.029*Math.sin(2.37*t);
 return p;
}
function wishCarry(v,q,away){
 const n=q.tick,a=wishLean(n)*q.angle;
 const t=CALM?.24:n*STEP+Math.max(0,away);
 const u=ss(0,66,n),r=v.crab.root;
 const at=wishBob(q);
 const drop=ss(1122,1269,n);
 const yaw=lerp(1.483,wishSpot(q,n,0).yaw,ss(62,239,n));
 let size=lerp(.747,.968,ss(89,261,n));
 if(!CALM)at.y+=.066*Math.sin(3.421*t);
 if(drop){
    at.lerp(wishRest(t),drop);
    size=lerp(size,.298,drop);
 }
 if(n<66){
    const home=wishHome(CALM?1.153:clock-n*STEP);
    at.lerp(home,1-u);
 }
 if(away>=0){
    const f=ss(0,1.306,away);
    at.x-=Math.sin(yaw)*f*6.88;at.z-=Math.cos(yaw)*f*6.88;
    at.y+=6.27*f+2.137*away;
    size*=ss(1.497,.611,away);
 }
 r.position.copy(at);r.scale.setScalar(size);
 r.rotation.set(.061+.068*Math.sin(t*2.242),yaw,.114*a+.057*Math.cos(3.931*t),'YXZ');
 const age=n-(q.marks.at(-1)??-1000);
 const gold=q.lit&1<<(q.next-1);
 const mask=CALM||age>=49?q.lit:q.lit&~gold;
 wishClaws(v.crab,t,gold?ss(0,18,age)*ss(94,36,age):0,a,mask);
 v.shine.dot(at.x,at.y,at.z,8.091*size,0xff7e13,.683);
}
function wishWait(v,t,size){
 const p=wishHome(t),r=v.crab.root;
 r.position.copy(p);r.scale.setScalar(size*.747);
 r.rotation.set(.057,Math.atan2(P.x-p.x,P.z-p.z),.047*Math.sin(t*2.91),'YXZ');
 wishClaws(v.crab,t,.264+.293*Math.sin(t*2.189),0);
 v.shine.dot(p.x,p.y,p.z,6.696*size,0xff890c,.656);
 const a=r.localToWorld(crewV(0,-.718,0)),b=a.clone();b.y-=1.274*size;
 wickStitch(v,a,b,.038,.026,0xffffbb,.8);
 v.lines.star(b.x,b.y,b.z,.064*size,.244*size,0xffffab,.937,t*1.5);
}
function wishDraw(){
 const live=mode==='play'||mode==='photo';
 const q=live&&trip.wish;
 const last=wishAfter?.book===journal?wishAfter:null,away=last?clock-last.at:100;
 const kept=live&&!q&&journal.wick?.wish!==undefined&&canUseGifts()&&!hasGift('seal')&&
    duelPosts[1].warden?.crab.root.visible&&horiz(P,guardiansHome[1])<23;
 const rise=live&&!last?.end&&away>=0&&away<1.496&&!CALM;
 const waiting=live&&!q&&canUseGifts()&&!hasGift('seal')&&wishKnown(journal,STAT)&&
    !islandFlight()&&horiz(P,lanternLaunch)<18;
 const made=wishUnseal();
 if(!q&&!kept&&!rise&&!waiting&&!made){if(wishStage)wishStage.root.visible=false;return;}
 const v=wishStage??=wishRig();
 v.root.visible=true;
 v.lines.clear();v.shine.clear();
 v.bar.visible=false;for(const lamp of v.stars)lamp.root.visible=false;
 if(made)wishMaker(v);
 else if(q){
    wishCarry(v,q,-1);wishRail(v,q);
    wishLights(v,q);
 }else if(kept){
    const t=CALM?.34:clock,at=wishRest(t),r=v.crab.root;
    r.position.copy(at);r.scale.setScalar(.298*ss(23,17,horiz(P,guardiansHome[1])));
    r.rotation.set(.061,Math.atan2(P.x-at.x,P.z-at.z),.037*Math.cos(3.1*t),'YXZ');
    wishClaws(v.crab,t,.33,0,journal.wick.wish);
    v.shine.dot(at.x,at.y,at.z,7.767*r.scale.x,0xffad38,.634);
 }else if(rise)wishCarry(v,last.q,away);
 else wishWait(v,CALM?1.153:clock,ss(18,8,horiz(P,lanternLaunch)));
 v.lines.finish();v.shine.finish();
}
