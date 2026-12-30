/* A cue at Tuck's feet stays on the same spot as the collision disc.
   It closes at first contact. Gold is the inner perfect-fold window.
   A committed hand never asks the player for an impossible dodge. */
let courtFoil=null;
function courtWarning(a,d,read){
 const {p}=d,{lines,shine}=a;
 if(!read||!read.can||read.queued)return;
 const u=ss(.53,0,read.left),k=ss(.53,.34,read.left);
 const w=read.exact?edgeGold:edgePearl;
 const r=CALM?1.375:2.276-1.187*u;
 const point=(i,rad,y)=>[p.x+Math.sin(i)*rad,y,p.z+Math.cos(i)*rad];
 for(let i=0;i<4;i++){
    const theta=i*TAU/4+p.yaw;
    for(let j=-6;j<6;j++){
       const b=theta+j*.097,c=b+.097;
       const p=point(b,r,.105),q=point(c,r,.105);
       lines.line(...p,...q,.083,.083,w[0],k);
       lines.line(...p,...q,.043,.043,read.now?w[3]:w[2],k);
    }
    const head=point(theta,r-.276,.14);
    for(const dir of [-1,1]){
       const foot=point(theta+dir*.192,r+.172,.106);
       lines.line(...foot,...head,.054,.136,w[0],k);
       lines.line(...foot,...head,.018,.093,read.now?w[3]:w[2],k);
    }
 }
 if(read.now)shine.dot(p.x,.27,p.z,3.31,w[2],.61*k);
}
function courtImpacts(d,t,read,live,u,seal){
 const a=courtFoil??={lines:chaseInk(court.root,18,1248),shine:chaseGlows(court.root,19,28)};
 const {lines,shine}=a;
 lines.clear();shine.clear();
 courtWaxPrint(a,d,t,live,seal);
 if(live){
    courtWarning(a,d,read);
    courtGust(a,d,t);
    courtStitch(a,d.p);
    let hand='',swing;
    for(const e of d.events){
       const age=t-e.t;
       if(e.type==='swing'){hand=e.text;swing=e;}
       if(e.type==='partner'){hand='';swing=null;}
       if(age<0||age>.554)continue;
       if(e.type==='hit'||e.type==='block'||e.type==='sealbreak'){
          const finish=e.type==='sealbreak',heavy=e.k>1.2,glance=e.type==='block';
          const tilt=e.dive?(e.stroke==='heavy'?-1.514:-.631):hand==='second'?-.643:hand==='wheel'?.114:heavy?-1.126:.762;
          const reach=finish?1.286:heavy?.896:glance?.431:.622;
          const counter=counterStrokes.get(e);
          const col=glance?edgeRose:e.dive&&e.gold?edgeGold:counter||e.back||hand==='gale'?edgePearl:edgeGold;
          if(counter&&!e.dive&&!CALM)courtReturn(a,e,counter,age);
          const at=swing&&!e.dive&&!e.wing&&!e.back&&hand!=='gale'?courtRim(swing,e):e;
          edgeBlow(a,at.x,finish?1.522:1.231,at.z,age,reach,col,tilt,heavy||!!counter);
          if(finish&&!CALM&&age<.375)edgeSplit(lines,edgePlane(lines,e.x,1.463,e.z,1.23),.517,2.77,age,edgePearl);
       }
       if(e.type==='hurt')courtBruise(a,d,e,age);
       if(e.type==='perfect'){
          edgeBlow(a,e.x,.872,e.z,age,.819,edgePearl,.19);
          edgeGuard(a,e.x,1.31,e.z,1.073,.817*ss(.483,.037,age),true);
       }
    }
    const p=d.p;
    if(p.reward>0&&fightingTuck.blade.root.visible){
       const u=ss(0,.572,p.reward);
       const k=.832+.168*Math.cos(CALM?0:10.82*t);
       const q=fightingTuck.blade.root;
       court.root.worldToLocal(q.localToWorld(gripPoint.set(.16,.015,-1.903)));
       shine.dot(gripPoint.x,gripPoint.y,gripPoint.z,p.action==='dive'?1.178:2.86,0x65fff5,u*k);
    }
 }
 if(!CALM&&mode==='duelReel'&&duel.reel==='arrival')courtOathInk(a,d,u);
 courtGift(a,d,u);
 lines.finish();shine.finish();
}
// Catch a ripple at the heel, the falling ink above the shoulder
// and a wing or claw across the body. The brief slide into the hit
// uses the same recorded vector as the supporting foot.
function courtBruise(a,d,e,age){
 const shape=INK_MOVES[d.record.lastMove]?.shape;
 const high=shape==='drops',low=shape==='wave';
 const {p}=d,v=Math.hypot(p.vx,p.vz)||1;
 const k=CALM?0:.237*ss(0,.146,p.stun);
 const angle=high?-1.382:low?.069:shape==='rush'?-.825:shape==='arc'?.337:-.36;
 edgeBlow(a,e.x-k*p.vx/v,high?1.537:low?.281:1.071,e.z-k*p.vz/v,age,.668,edgeRose,angle,false);
}
// A right-to-left stroke strikes the guardian's left shoulder, the
// return crosses the other way, and an overhead cut drives both down.
// Read back the origin of each cut rather than the action in progress:
// that may already be a roll, a friendly wing or the next combo.
function courtRecoil(d,t){
 if(CALM)return null;
 const pulses=[];
 let hand='';
 for(const hit of d.events){
    if(hit.t>t)continue;
    if(hit.type==='swing'){hand=hit.text;continue;}
    if(hit.type!=='hit'&&hit.type!=='sealbreak'&&hit.type!=='block')continue;
    const age=t-hit.t;
    if(age>.941)continue;
    const key=hit.type==='sealbreak'?'finish':hit.dive?'dive':hit.wing?'wing':hit.back?'back':hit.courier?['','first','second','heavy'][hit.courier]:hand;
    const launch=hit.dive||hit.wing||hit.back;
    const from=launch?d.events.find(e=>e.id===launch)?.side:0;
    const lateral=from?-from*.798:key==='second'?.97:key==='first'?-.97:
       key==='wheel'?-.884:key==='heavy'?-.294:key==='finish'?-.146:0;
    const rim=Math.sin(hit.yaw-d.b.yaw);
    const bend=lerp(lateral,Math.sign(rim),ss(.19,.856,Math.abs(rim)));
    const fall=key==='finish'?1:key==='heavy'?.873:key==='dive'?hit.stroke==='heavy'?.946:.629:
       key==='first'?.412:key==='second'?-.661:key==='gale'?-.38:key==='wing'?-.261:key==='back'?-.865:.073;
    const weight=hit.type==='sealbreak'?1.32:counterStrokes.has(hit)?1.138:hit.type==='block'?.191:hit.k>1?.868:.463;
    pulses.push({age,weight,bend,fall});
 }
 if(!pulses.length)return null;
 // An earlier hit can still be travelling down the spine as the
 // next hits the brow. Every joint samples the same short history.
 function wave(lag){
    let k=0,side=0,drop=0;
    for(const p of pulses){
       const a=p.age-lag;
       if(a<0||a>=.392)continue;
       const u=edgeFlex(a)*p.weight*(.096+.904*ss(0,.041,a));
       k+=u;side+=p.bend*u;drop+=p.fall*u;
    }
    return {k:clamp(k,-.38,1.41),side:clamp(side,-1.22,1.22),drop:clamp(drop,-1.04,1.4)};
 }
 return {...wave(0),wave};
}
