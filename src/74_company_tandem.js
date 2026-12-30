/* Counterstep. A well timed exchange can leave two people standing
   on the same square. The incoming player and every unfinished strike
   stay where the battle put them. Once the last edge has passed, the
   outgoing courier springs to one side and signs from there. */
function crewTandemSpot(q,a,h,u){
 const f=q.field,s=f.paper;
 const start={x:a.x,y:a.y,z:a.z,yaw:u.heading};
 // The incoming courier is still moving. Keep the entire approach open.
 const goal={x:u.origin.x+u.dx,z:u.origin.z+u.dz};
 let best=null,score=-Infinity;
 const bias=(a.slot%2?1:-1)*(a.role>=4?-1:1);
 for(const side of [bias,-bias])for(const [span,rise] of [[1.38,.35],[1.33,-.513],[.933,.07]]){
    const end=crewPoint(start,side*span,0,rise);
    const path=[start],distance=crewGap(start,end),n=Math.ceil(distance/.218);
    let y=a.y;
    for(let i=1;i<=n;i++){
       const x=lerp(a.x,end.x,i/n),z=lerp(a.z,end.z,i/n);
       y=crewQuireNav(f,a,x,z,y,distance/n);
       if(y==null||Math.abs(y-a.y)>.68||crewOutingSafe(f,a,x,z,y+.059)==null||
          s.roof(x,y+.131,z,a.height+.36)<a.height+.203)break;
       path.push({x,y,z});
    }
    if(path.length<=n)continue;
    const spot=path[n];
    const room=Math.min(crewGap(spot,h),crewGap(spot,goal));
    if(room<.832||q.foes.some(o=>!o.gone&&o.hp>0&&!o.asleep&&Math.abs(o.y-spot.y)<1.632&&crewGap(o,spot)<o.r+a.r+.081))continue;
    const quality=room+.41*span+.2*rise;
    if(quality>score){score=quality;best={path,side};}
 }
 return best;
}
function crewTandemMark(fx,q){
 const h=crewLead(q),u=h.action;
 if(u?.duet&&u.key==='tag'&&u.age===1&&u.perfect&&h.ground&&!h.swim){
    fx.pair={lead:h,source:q.roster[u.duet.from],move:u,at:q.t,start:0};
 }
 const x=fx.pair;
 if(!x)return;
 const a=x.source;
 if(h!==x.lead||!a.hp||!h.hp||q.t-x.at>104||q.plane||q.stag?.on||q.foldTrial||q.outcome||
    a.role===8||!a.ground||a.travel||a.swim||a.climb){
    fx.pair=null;return;
 }
 if(!x.hit&&x.move.duet.spent){
    x.hit=q.effects.find(e=>e.kind==='duet'&&e.born>=x.at&&e.ownerRole===a.role&&e.to===h.role);
 }
 if(x.start){
    // If the player cuts back through the exit, finish dissolving
    // instead of sliding the already planted partner out of the way.
    const end=x.step?.path.at(-1)||a;
    const room=crewGap(h,end);
    if(!x.leave&&q.t-x.start>=12&&room<1.107&&Math.abs(h.y-end.y)<1.371)x.leave=q.t;
    if(x.leave)x.opacity=Math.min(x.opacity??1,ss(10,0,q.t-x.leave),ss(.523,1.107,room));
    return;
 }
 // This condition also covers the second edge of a multi-hit attack.
 if(a.action&&crewFormOf(a).strikes.some(e=>a.action.age<=(e.end??e.at)))return;
 if(x.move!==u&&!x.hit){fx.pair=null;return;}
 x.start=q.t;
 if(crewGap(a,h)<1.423)x.step=crewTandemSpot(q,a,h,x.move);
}
function crewTandemPose(fx,q,calm){
 const x=fx.pair;
 if(!x?.start)return;
 const a=x.source,e=x.hit,age=q.t-x.start;
 const stay=e?ss(44,24,e.age):ss(32,16,age);
 if(!stay&&!a.fade)return;
 const p={...a,fade:Math.max(a.fade,stay)};
 if(x.step){
    const {path}=x.step;
    const t=ss(0,calm?19:14,age);
    const point=t*(path.length-1),i=Math.min(path.length-2,Math.floor(point));
    const b=path[i],c=path[i+1],k=point-i;
    p.x=lerp(b.x,c.x,k);p.z=lerp(b.z,c.z,k);
    const ground=lerp(b.y,c.y,k);
    const floor=crewOutingSafe(q.field,p,p.x,p.z,ground+.149);
    const hop=Math.sin(Math.PI*t)*(calm?.063:.246);
    p.y=(floor!=null&&Math.abs(floor-ground)<.18?floor:ground)+hop;
    p.ground=hop<.012;p.flight=hop*67;
    p.vx=p.vz=0;
    p.stride=(a.slot%2?1:-1)*1.371;
    if(!p.ground&&p.action)p.action=null;
    if(e||x.move.aim)crewFace(p,crewYaw(p,e||x.move.aim),t);
 }else if(crewGap(p,x.lead)<1.096){
    // Narrow ledges cannot carry two bodies. Keep the playable one legible.
    p.fade*=1-.826*ss(0,11,age)*ss(1.096,.613,crewGap(p,x.lead));
 }
 if(x.leave)p.fade*=x.opacity;
 return {p,source:a,hit:e,start:x.at,side:x.step?.side||1};
}

/* Draw from both actual hands. A missed tag never has a field, and
   the gold centre is struck only when the field actually pulses. */
function crewTandemInk(fx,q,v,e,amp){
 const {paint,add}=fx,{age,slot}=e;
 const paper=crewDyeFor(slot),ink=crewDyeFor(slot,'ink'),gold=crewDyeFor(slot,'bright');
 const arrive=ss(-1,e.delay,age),out=ss(e.delay,e.life,age);
 const live=amp*ss(59,29,age),power=ss(e.delay+22,e.delay,age)*arrive;
 const beat=e.pulse?power:0;
 const forward=crewV().crossVectors(add.across,add.up);
 const across=add.across,up=add.up;
 // Lift the seal clear of the weapon flash once its second blow lands.
 const rise=CALM?0:ss(e.delay-2,29,age);
 const axis=crewV(e.x,e.y+1.081+rise*1.093,e.z).addScaledVector(forward,.431);
 const at=(x,y,z=0)=>axis.clone().addScaledVector(across,x).addScaledVector(up,y).addScaledVector(forward,z);
 const polar=(angle,r,z=0)=>at(Math.cos(angle)*r,Math.sin(angle)*r,z);
 if(!CALM&&age<35){
    for(const role of [e.ownerRole,e.to]){
       const guest=role===e.ownerRole;
       const r=(guest?v.reserve:v.heroes)[slot];
       if(!r?.mesh.visible||r.role!==role||!r.show.x)continue;
       const d=role===1||role===7?-1:1;
       const hand=r.j['hand'+d].getWorldPosition(crewV());
       const sign=(guest?-1:1)*(v.pair?.side||1);
       const near=ss(8,35,age),far=ss(-4,e.delay,age);
       const fade=ss(35,15,age)*Math.min(1,r.show.x*1.47);
       const color=guest?paper:gold;
       let last=hand;
       for(let i=0;i<=12;i++){
          const t=lerp(near,far,i/12),bend=Math.sin(t*Math.PI);
          const point=hand.clone().lerp(axis,t).addScaledVector(across,sign*bend*.641)
             .addScaledVector(up,bend*(guest?.871:-.316)).addScaledVector(forward,bend*.338);
          if(i){
             paint.dash(last,point,.028+.022*bend,ink,.866*fade);
             add.dash(last,point,.016+.018*bend,color,.946*fade);
          }
          last=point;
       }
       crewFlair(fx,last,sign*age*.077,fade*.717,.469,paper,gold);
    }
 }
 if(live<=.001)return;
 const size=(.55+.394*arrive+.426*out)*(CALM?.89:1);
 const spin=CALM?.246:.81*arrive+out*1.924;
 if(slot===0){
    // The two piston heads stamp a twelve-tooth cog.
    for(let i=0;i<12;i++){
       const angle=spin+TAU*i/12;
       const r=size*(.987+.217*beat);
       const l=polar(angle-.143,r,.053),b=polar(angle+.143,r,.053);
       const end=polar(angle,r*1.227,.023);
       paint.band(polar(angle-.232,r*.759),l,b,polar(angle+.232,r*.759),ink,live*.803);
       paint.face(l,b,end,i%2?paper:gold,live*.94);
       add.dash(b,end,.029,gold,live);
       if(i%2===0)add.dash(end,polar(angle,r*(1.421+.466*out),.35),.041,paper,live*.874,0,3,.14);
    }
    crewCelestialLoop(fx,axis,across,up,size*.762,gold,live,-spin,.047,32);
 }else if(slot===1){
    // The two crossing cuts peel into four flight feathers.
    for(const d of [-1,1])for(const k of [-1,1]){
       const l=at(d*.137,k*.03),b=at(d*size*.423,k*size*.818,.148);
       const tip=at(d*size*1.474,k*size*(.926+.411*out),-.514),fold=at(d*size*.741,k*size*.491,.269);
       paint.face(l,b,tip,paper,.733*live);
       paint.face(l,fold,tip,ink,.671*live);
       add.dash(l,tip,.044,gold,live,live*.413,3,.027);
       if(k>0)crewFlair(fx,tip,d*.713,live,.29,paper,gold);
    }
 }else if(slot===2){
    // Two paper crescents pass in front of and behind the orrery.
    for(const d of [-1,1]){
       const turn=.618+spin+(d>0?Math.PI:0);
       const curve=(t,thin)=>{
          const r=size*(.615+.48*Math.sin(t*Math.PI)*(thin?.091:.731));
          return polar(turn+t*2.426,r,d*.312*Math.sin(t*Math.PI));
       };
       for(let i=0;i<16;i++){
          const t=i/16,u=(i+1)/16;
          const a=curve(t,false),b=curve(u,false);
          paint.band(a,b,curve(u,true),curve(t,true),d>0?crewPaper:paper,.916*live);
          add.dash(a,b,.033,gold,live);
       }
       crewFlair(fx,curve(.993,false),turn,live,.566,0xffdb93,gold);
    }
 }else{
    // Hammer, bell and the rings of the shared ward.
    for(let j=0;j<3;j++){
       const r=size*(.435+.319*j+.297*beat),bias=.37*j-.349;
       const side=across.clone().addScaledVector(forward,bias).normalize();
       crewCelestialLoop(fx,axis,side,up,r,j===1?paper:gold,live,spin,j===1?.058:.025,36,j===2?6:0);
    }
    for(const d of [-1,1]){
       const top=at(0,size*.86),a=at(d*size*.596,size*.02),bottom=at(0,-size*.918,.072);
       paint.face(top,a,bottom,d>0?ink:paper,live*.594);
       add.dash(a,bottom,.046,gold,live,.268*live);
    }
 }
 crewNorthStar(fx,axis,spin*.263,.29*arrive+.213*beat,live*.786,paper,gold);
 if(!CALM&&beat)add.card(axis,1.426,1.216,paper,beat*.234);
}

function crewTandemReady(q){
 if(!q.carbon||q.carbon.ledger.won||q.carbon.dialog||!q.carbon.threat||q.outcome||q.foldTrial||
    q.ember||q.plane||q.stag?.on||q.tagCool||q.spring||q.assist<3||q.duetMask)return;
 const h=crewLead(q),b=q.reserve[q.front];
 if(!h.ground||h.hp<=0||h.action&&crewFormOf(h).cinema&&h.action.age<crewFormOf(h).cinema+5||
    h.swim||h.climb||h.travel||h.stun||b.entry||b.stay||b.action||b.hp<=0)return;
 // At range Sen can land a shot while Tavi is too far away to help.
 // Check from the place where the other courier would actually arrive.
 const target=crewTarget(q,{...b,x:h.x,y:h.y,z:h.z},'tag');
 if(!target||target.safety||target.statue||target.home||target.nest!==0)return;
 const reach=crewRanged(b)?13.5:2.39;
 if(crewGap(target,h)-target.r>reach||Math.abs(h.y-target.y)>1.837)return;
 return b;
}
