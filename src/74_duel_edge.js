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
function courtImpacts(d,t,read,live,u){
 const a=courtFoil??={lines:chaseInk(court.root,18,1248),shine:chaseGlows(court.root,19,28)};
 const {lines,shine}=a;
 lines.clear();shine.clear();
 courtWaxPrint(a,d,t,live);
 if(live){
    courtWarning(a,d,read);
    courtGust(a,d,t);
    courtStitch(a,d.p);
    let hand='',swing;
    for(const e of d.events){
       const age=t-e.t;
       if(e.type==='swing'){hand=e.text;swing=e;}
       if(age<0||age>.554)continue;
       if(e.type==='hit'||e.type==='block'||e.type==='sealbreak'){
          const finish=e.type==='sealbreak',heavy=e.k>1.2,glance=e.type==='block';
          const tilt=e.dive?(e.stroke==='heavy'?-1.514:-.631):hand==='second'?-.643:hand==='wheel'?.114:heavy?-1.126:.762;
          const reach=finish?1.286:heavy?.896:glance?.431:.622;
          const counter=counterStrokes.get(e);
          const col=glance?edgeRose:e.dive&&e.gold?edgeGold:counter||hand==='gale'?edgePearl:edgeGold;
          if(counter&&!e.dive&&!CALM)courtReturn(a,e,counter,age);
          const at=swing&&!e.dive&&!e.wing&&hand!=='gale'?courtRim(swing,e):e;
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
function courtRecoil(d,t){
 if(CALM)return null;
 const hit=d.events.findLast(e=>e.type==='hit'||e.type==='sealbreak'||e.type==='block');
 const age=hit?t-hit.t:1;
 if(age<0||age>.671)return null;
 const side=Math.sin(hit.yaw-d.b.yaw);
 const weight=hit.type==='sealbreak'?1.32:counterStrokes.has(hit)?1.138:hit.type==='block'?.191:hit.k>1?.868:.463;
 // The cut lands first. Loading the joint over the next few ticks
 // lets the impulse pass from the contact point into the body.
 const k=edgeFlex(age)*weight*(.096+.904*ss(0,.041,age));
 return {age,weight,k,side:Math.abs(side)>.24?Math.sign(side):hit.id%2?1:-1};
}
