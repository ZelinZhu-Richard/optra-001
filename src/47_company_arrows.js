/* A shot flies through the world. We measure motion relative to each
   moving capsule over a substep, then order the contacts from tail to
   head. A projectile deflected by a parry begins a fresh trajectory. */
function crewShot(q,a,target,hit,opts){
 const foe=!!a.foe,side=opts.side||0;
 const p=opts.origin||crewPoint(a,side*.22+(a.slot===1?.15:0),a.height*(foe?.58:.702),a.slot===1?.714:Math.min(a.r+.28,.83));
 const cable=target.bridle&&p.y>CREW_PLEAT.y+2.365;
 if(cable)target=crewLumiAim(q,target,p.y);
 const travel=crewGap(p,target)/opts.speed;
 const assist=foe?Math.min(.19,travel*.35):Math.min(.37,travel*.71);
 const drift=q.alba?crewAlbaDrift(q,a):a.rideWind&&q.archive?{x:a.rideWind.x,z:a.rideWind.z}:null;
 const lead=q.alba?crewAlbaIntercept(q,target,p,opts.speed,drift,assist):target.archiveSeal?crewArchivePredict(q,target,p,opts.speed):
    drift?crewArchiveIntercept(q,target,p,opts.speed,drift,assist):null;
 const x=(lead?.x??target.x+(target.vx||0)*assist)-p.x,z=(lead?.z??target.z+(target.vz||0)*assist)-p.z;
 const y=(lead?.y??target.y+(target.height||0)*.51+clamp((target.vy||0)*assist,-.56,.56))-p.y;
 const yaw=Math.atan2(-x,-z)+(opts.offset||0)+side*.11;
 const pitch=Math.atan2(y,Math.max(.067,Math.hypot(x,z)))+side*.031;
 // A tag can land after the caster has moved on. Every feather in
 // the same volley shares one chance, including after pierce.
 if(!foe&&hit.key==='tag'&&!hit.passive)hit={...hit,duet:a.action?.duet||null};
 const b={...p,ox:p.x,oy:p.y,oz:p.z,yaw,pitch,id:++q.next,age:0,born:q.t,
    kind:hit.kind,foe,owner:a.id,ownerRole:foe?-1:crewRole(a),slot:foe?-1:a.slot,target:target.id||0,r:opts.r,
    life:opts.life||340,speed:opts.speed,steer:opts.steer||0,pierce:opts.pierce||1,
    hit,crossed:new Set(),side,dead:false};
 // Release into the air with the current velocity of this tile. A
 // projectile carries its initial momentum even when Octavo turns.
 if(drift)b.drift=drift;
 if(q.alba&&lead&&!foe)crewAlbaLoft(q,b,lead);
 if(cable)b.cable=p.y;
 if(q.thread&&foe)b.bait=target.id<0?crewThreadSeat(q,-target.id-1):a.bait||0;
 q.shots.push(b);
 if(!foe)q.stats.shots++;
 crewEvent(q,'shot',b,{slot:b.slot,role:b.ownerRole,dir:yaw,shot:b.id,foe,kind:hit.kind});
 return b;
}
function crewBoltWall(q,b){
 if(q.alba)return crewAlbaArrowWall(q,b);
 if(q.field.clip)return b.y<crewWaterline(q,b.x,b.z)-.12||q.field.clip({x:b.ox,y:b.oy,z:b.oz},b,b.r*.32)<1;
 if(b.y<q.field.sea-.12||b.y<crewFloor(q,b.x,b.z)+b.r*.35)return true;
 for(const w of crewWalls(q,b.x,b.z,b.r)){
    if(w.broken||b.y>w.top+b.r||b.y<w.y-b.r)continue;
    if((b.x-w.x)**2+(b.z-w.z)**2<(w.r+b.r)**2)return true;
 }
 return false;
}
function crewBoltHit(b,o){
 const dx=b.ox-o.ox,dz=b.oz-o.oz;
 const x=b.x-o.x,z=b.z-o.z,r=b.r+o.r;
 if(Math.min(dx,x)>r||Math.max(dx,x)<-r||Math.min(dz,z)>r||Math.max(dz,z)<-r)return false;
 return crewBladeDistance(dx,b.oy-o.oy,dz,x,b.y-o.y,z,0,0,0,o.r,Math.max(o.r,o.height-o.r))<=r*r;
}
function crewShotCrossed(q,b,a){
 if(!a.hp)return false;
 const act=a.action,origin=act?.origin;
 const evaded=act?.key==='dodge'&&act.age<=q.rules.window&&
    crewBoltHit(b,{...origin,ox:origin.x,oy:origin.y,oz:origin.z});
 return crewBoltHit(b,a)||evaded;
}
function crewFlight(q,b){
 let a=b.foe&&q.thread?crewThreadPlayer(q,b.bait):crewLead(q);
 const o=b.foe?a:crewFind(q,b.target);
 if(o&&b.steer&&b.age>0&&!b.crossed.has(o.id)){
    const base=b.loft?crewAlbaStraight(b):b;
    const to=q.alba&&b.drift?crewAlbaIntercept(q,o,base,b.speed,b.drift)||o:b.cable&&o.bridle?crewLumiAim(q,o,b.cable):o.archiveSeal?crewArchivePredict(q,o,b,b.speed):
       b.drift?crewArchiveIntercept(q,o,b,b.speed,b.drift)||o:o;
    const turn=crewYaw(b,to),r=angDiff(turn,b.yaw);
    // Defeating a homing arrow by passing it remains possible.
    if(Math.abs(r)<1.422){
       const k=b.steer*CREW_DT;
       const pitch=Math.atan2(to.y+(to.height||0)*.51-base.y,Math.max(.1,crewGap(to,b)));
       b.yaw+=clamp(r,-k,k);b.pitch+=clamp(pitch-b.pitch,-k,k);
    }
 }
 b.ox=b.x;b.oy=b.y;b.oz=b.z;
 const span=b.speed*CREW_DT,h=Math.cos(b.pitch)*span;
 b.x-=Math.sin(b.yaw)*h;b.z-=Math.cos(b.yaw)*h;b.y+=Math.sin(b.pitch)*span;
 if(b.drift){b.x+=b.drift.x;b.z+=b.drift.z;if(b.drift.y)b.y+=b.drift.y;}
 if(b.loft)crewAlbaArc(b);
 b.age++;
 if(crewBoltWall(q,b)||b.age>=b.life){b.dead=true;return;}
 if(b.foe){
    let hit=crewShotCrossed(q,b,a);
    if(q.thread){
       const c=crewThreadPlayer(q,1-b.bait);
       // Test the second capsule even when the projectile was led at
       // the first. Only the frontmost interception spends the bolt.
       if(crewShotCrossed(q,b,c)&&(!hit||
          (c.x-a.x)*(b.x-b.ox)+(c.y-a.y)*(b.y-b.oy)+(c.z-a.z)*(b.z-b.oz)<0)){
          a=c;hit=true;
       }
    }
    if(hit){
       const archer=q.foes.find(v=>v.id===b.owner)||{...b,id:b.owner,height:1,hp:0};
       if(!q.beasts?.length||!crewBeastCatch(q,a,b))crewHurt(q,a,archer,{...b.hit,kind:'shot',dir:b.yaw});
       b.dead=true;
    }
    return;
 }
 const hits=[];
 let tethers;
 for(const e of q.foes){
    if(e.asleep||e.gone||e.hp<=0||b.crossed.has(e.id))continue;
    if(e.bridle){
       const cut=crewLumiBolt(q,e,b);
       if(cut){
          (tethers??=new Map()).set(e.id,cut);
          hits.push(e);continue;
       }
    }
    if(crewBoltHit(b,e))hits.push(e);
 }
 if(!hits.length)return;
 if(hits.length>1)hits.sort((l,r)=>{
    const x=tethers?.get(l.id)?.contact||l,y=tethers?.get(r.id)?.contact||r;
    return (x.x-y.x)*(b.x-b.ox)+(x.z-y.z)*(b.z-b.oz)+(tethers?(x.y-y.y)*(b.y-b.oy):0);
 });
 const owner=crewOwner(q,b);
 for(const e of hits){
    b.crossed.add(e.id);
    const cut=tethers?.get(e.id);
    const wound={...b.hit,yaw:b.yaw,contact:{x:b.x,y:b.y,z:b.z},push:b.hit.kind==='pierce'?6:2.2};
    const hit=crewDeal(q,owner,e,cut?crewCordBlow(wound,cut):wound);
    if(hit){
       if(crewRanged(owner)||b.hit.cast)q.stats.ranged++;
       if(b.hit.cast)crewStagImpact(q,owner,e,b);
       if(b.hit.deliver&&q.foldTrial&&e===q.foldTrial.foe)crewFoldLand(q,{id:b.hit.deliver,role:b.ownerRole});
       owner.lastHit=q.t;
       if(!b.hit.paper&&owner.action&&owner.action.born<=b.born)owner.action.hits++;
       q.assist=Math.max(q.assist,34);
    }
    if(--b.pierce<=0){b.dead=true;return;}
 }
}
function crewArrows(q){
 for(let i=q.shots.length-1;i>=0;i--){
    const b=q.shots[i];
    if(!b.dead){
       if(q.thread&&!b.foe)crewThreadSide(q,crewThreadSeat(q,b.slot),crewFlight,b);
       else crewFlight(q,b);
    }
    if(b.dead){
       crewEvent(q,'spent',b,{slot:b.slot,shot:b.id,foe:b.foe});
       q.shots.splice(i,1);
    }
 }
}
