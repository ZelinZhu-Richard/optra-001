/* The sparring court and the coast both expose a height and a short
   list of solid piers. Terrain and collision share the same surface. */
function crewCourt(radius=36){
 return {radius,sea:-12,walls:[],floor:()=>0,spawns:[],zone:0,key:'court'};
}
function crewFloor(q,x,z,limit=Infinity){
 return q.field.floor(x,z,limit);
}
function crewWaterline(q,x,z){
 return q.field.water?q.field.water(x,z):q.field.sea;
}
function crewWalls(q,x,z,r){
 return q.field.near?q.field.near(x,z,r):q.field.walls;
}
function crewCollide(q,o,x,z){
 const field=q.field,r=o.r;
 if(field.slide)return field.slide(q,o,x,z);
 if(field.radius){
    const range=Math.hypot(x,z),lim=field.radius-r;
    if(range>lim){x*=lim/range;z*=lim/range;}
 }
 for(const w of crewWalls(q,x,z,r)){
    const rr=r+w.r,dx=x-w.x,dz=z-w.z;
    if(dx*dx+dz*dz>=rr*rr||w.y>o.y+o.height||w.top<o.y+.19||w.broken)continue;
    const d=Math.hypot(dx,dz);
    x=w.x+(d?dx*rr/d:rr);z=w.z+(d?dz*rr/d:0);
 }
 const g=field.floor(x,z),g0=field.floor(o.x,o.z);
 const step=Math.max(.158,Math.hypot(x-o.x,z-o.z)*1.45);
 if(g>Math.max(o.y,g0)+step){
    // Project into the tangent of the contour. This permits movement
    // on the diagonal when a sprint or a strike drives into a cliff.
    const dx=field.floor(x+.16,z)-field.floor(x-.16,z);
    const dz=field.floor(x,z+.16)-field.floor(x,z-.16);
    const f=Math.max(0,((x-o.x)*dx+(z-o.z)*dz)/(dx*dx+dz*dz||1));
    x-=f*dx;z-=f*dz;
    if(field.floor(x,z)>Math.max(o.y,g0)+step)return false;
 }
 if(o.foe&&field.floor(x,z)<field.sea-.64&&!o.flying)return false;
 o.x=x;o.z=z;
 return true;
}
function crewDisplace(q,o,dx,dz){
 if(Math.abs(dx)+Math.abs(dz)<1e-7)return;
 // Even a broken guard cannot be pushed through a narrow gate.
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.128));
 for(let i=0;i<steps;i++)if(!crewCollide(q,o,o.x+dx/steps,o.z+dz/steps))break;
}
function crewGround(q,o,takeoff=false){
 if(q.field.ground)return q.field.ground(q,o,takeoff);
 const floor=crewFloor(q,o.x,o.z);
 const sea=q.field.sea;
 o.swim=!o.foe&&floor<sea-.86&&o.y<=sea-.41;
 const hover=o.flying&&o.stun<=0&&o.hp>0?o.flying+.18*Math.sin(q.t*.038+o.id):0;
 const top=Math.max(floor,sea-(o.foe?0:.475))+hover;
 if(o.y<=top||o.ground&&!takeoff&&o.y-top<.29&&o.vy<=0){
    if(!o.ground&&o.vy< -5&&!o.foe&&!o.swim)crewEvent(q,'land',o,{slot:o.slot,impact:-o.vy});
    o.y=top;o.vy=0;o.ground=true;o.glide=false;o.airDodge=false;o.airCuts=0;
 }else o.ground=false;
 o.wet=floor<sea+.024&&o.y<sea+.047;
}
function crewMomentum(q,o,gravity=25){
 crewDisplace(q,o,(o.vx+o.kx)*CREW_DT,(o.vz+o.kz)*CREW_DT);
 o.kx*=.93;o.kz*=.93;
 if(!o.ground||o.vy>0){
    o.vy-=gravity*CREW_DT;
    o.y+=o.vy*CREW_DT;
 }
 crewGround(q,o,o.vy>0);
}
function crewImpulse(a,yaw,power,lift=0){
 const k=power/(a.weight||1);
 a.kx-=Math.sin(yaw)*k;a.kz-=Math.cos(yaw)*k;
 if(lift&&a.weight<2.31&&!a.anchored&&!a.flying){
    a.vy=Math.max(a.vy,lift/Math.sqrt(a.weight));a.ground=false;
 }
}
function crewSight(q,a,b,radius=0){
 if(q.field.clip)return crewStreetSight(q,a,b,radius);
 const x=a.x,y=a.y+a.height*.61,z=a.z,dx=b.x-x,dy=b.y+b.height*.49-y,dz=b.z-z;
 const len2=dx*dx+dz*dz;
 if(len2<.0001)return true;
 const len=Math.sqrt(len2);
 const walls=crewWalls(q,x+dx*.5,z+dz*.5,len*.5+radius);
 for(const wall of walls){
    if(wall.broken)continue;
    const t=clamp(((wall.x-x)*dx+(wall.z-z)*dz)/len2,0,1);
    if((wall.x-x-t*dx)**2+(wall.z-z-t*dz)**2>=(wall.r+radius)**2)continue;
    if(y+dy*t<wall.top+radius&&y+dy*t>wall.y-radius)return false;
 }
 if(q.field.key==='court')return true;
 const n=Math.max(1,Math.ceil(len/1.27));
 for(let i=1;i<n;i++){
    const t=i/n;
    if(crewFloor(q,x+dx*t,z+dz*t)>y+dy*t-radius)return false;
 }
 return true;
}
function crewSeparate(q,a,b){
 const dx=b.x-a.x,dz=b.z-a.z,r=a.r+b.r;
 if(dx*dx+dz*dz>=r*r||b.y>a.y+a.height-.182||a.y>b.y+b.height-.182)return;
 const d=Math.hypot(dx,dz),x=d?dx/d:1,z=d?dz/d:0;
 const split=b.anchored?1:a.anchored?0:b.weight/(a.weight+b.weight);
 const push=Math.min(.24,r-d);
 crewDisplace(q,a,-x*push*split,-z*push*split);
 crewDisplace(q,b,x*push*(1-split),z*push*(1-split));
}
function crewContacts(q){
 const a=crewLead(q),list=q.foes;
 const skip=a.hp<=0||q.thread?.cross||a.travel&&[0,2,3].includes(a.travel.kind)||crewBlocks(a,'dodge')||crewFormOf(a)?.through;
 for(let i=0;i<list.length;i++){
    const o=list[i];if(o.hp<=0||o.asleep||o.gone)continue;
    if(o.archiveSeal){if(!skip&&!q.archive?.line)crewSeparate(q,a,o);continue;}
    if(!skip)crewSeparate(q,a,o);
    for(let j=0;j<i;j++){
       const b=list[j];if(b.hp>0&&!b.asleep&&!b.gone)crewSeparate(q,o,b);
    }
    crewGround(q,o);
 }
 if(!a.foe){
    // Aster stands on the surface. The ordinary swimmer's floor is
    // lower, so contact separation must not restart a fall every tick.
    const sailing=a.ground&&a.wet&&q.stag?.on&&a.vy===0;
    crewGround(q,a);
    if(sailing&&!a.ground){
       const sea=crewWaterline(q,a.x,a.z);
       if(Math.abs(a.y-sea)<=.056){a.ground=true;a.y=sea;a.swim=false;a.wet=true;}
    }
 }
}
function crewBody(id,x,y,z,yaw,r,height,weight){
 return {x,y,z,yaw,r,height,weight,id,ox:x,oy:y,oz:z,oyaw:yaw,
    vx:0,vy:0,vz:0,kx:0,kz:0,stride:0,ground:true,swim:false,wet:false,
    stun:0,flash:0,safety:0,glide:false,airDodge:false,airCuts:0,
    hp:1,max:1,fallen:0,pose:'idle',action:null};
}
function crewActor(slot,pos,book,level,role=slot){
 const data=crewCharacter(role);
 const a=crewBody(-role-1,pos.x,pos.y,pos.z,pos.yaw,data.radius,data.height,data.weight);
 const health=Math.round(data.hp*CREW_STORY[level].health);
 Object.assign(a,{slot,role,max:health,hp:health,arm:crewRoleArm(book,role),pips:0,chargeUntil:0,rushWait:0,
    chain:0,until:0,energy:0,burstWait:0,skill:0,entry:0,evade:0,dodgeLock:0,fade:0,stay:0,
    haste:0,blaze:0,follow:0,reprise:0,timer:0,roll:0,aim:false,tagged:0,
    target:0,pack:0,leap:0,flight:0,sail:0,light:0,defend:0,lastHit:-1000});
 return a;
}
function crewNew(opt={}){
 const field=opt.field||crewCourt(),level=clamp(opt.level??1,0,2);
 const pos={x:0,z:6,yaw:0,...opt.pos};
 pos.y??=field.floor(pos.x,pos.z);
 const q={
    field,book:opt.book||null,level,rules:CREW_STORY[level],seed:opt.seed??722713,
    t:0,real:0,serial:0,next:1,clock:opt.clock||0,fraction:0,halt:0,slow:0,slowRate:1,
    front:opt.front??0,heroes:CREW_CAST.map((_,k)=>crewActor(k,pos,opt.book,level)),
    foes:[],shots:[],effects:[],events:[],pickups:[],anchors:[],outcome:null,
    controls:{x:0,y:0,yaw:pos.yaw,dir:pos.yaw,amount:0,pitch:0,tap:0,held:0},queue:[],tagCool:0,assist:0,
    focus:0,soft:0,retarget:0,threat:0,peace:0,combo:0,comboClock:0,team:0,signs:0,duetMask:0,sealWait:0,
    vigor:100,rest:0,ward:0,wardLeft:0,fury:0,healTick:0,react:0,jolt:0,charge:0,
    climate:{windX:0,windZ:0,rain:0,sun:.78,...opt.climate},
    lastHint:-160,choice:null,group:null,stage:opt.stage||'drill',lab:!!opt.lab,
    stats:{hits:0,kills:0,falls:0,ranged:0,damage:0,taken:0,health:0,guards:0,perfect:0,parries:0,switches:0,handoffs:0,duets:0,blocks:0,
      links:0,breaks:0,combo:0,charged:0,shots:0,rescues:0,chorus:0,eightfold:0,react:[0,0,0,0,0,0],
      blows:[0,0,0,0],casts:[0,0,0,0],bursts:[0,0,0,0],marks:[0,0,0,0]}
 };
 crewRoster(q,pos,opt.hand??opt.book?.hand??0);
 const a=crewLead(q);a.fade=1;crewGround(q,a);
 for(const spawn of opt.foes||[])crewFoe(q,...spawn);
 return q;
}
function crewRemember(o){
 o.ox=o.x;o.oy=o.y;o.oz=o.z;o.oyaw=o.yaw;
 for(const key of ['flash','stun','safety'])if(o[key]>0)o[key]--;
 if(o.hp<=0)o.fallen++;
}
function crewFreeze(q,ticks,slow=0,rate=.45){
 q.halt=Math.max(q.halt,ticks);
 if(slow>0){q.slowRate=q.slow?Math.min(q.slowRate,rate):rate;q.slow=Math.max(q.slow,slow);}
}
