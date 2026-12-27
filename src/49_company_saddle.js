/* The saddle owns gait, jump stock and persistence. The rider owns
   collision, stamina, targets and damage. There is never a second
   courier or an extra member of the enemy roster. */
const CREW_STAG_SCALE=.673;
function crewSaddle(q,ride=false,escort=false){
 const earned=crewHartRank(q.book);
 const borrowed=!!(escort&&q.port&&!earned),rank=earned||+borrowed;
 if(!rank||!q.port&&!q.carbon)return null;
 const h=crewLead(q),region=borrowed?0:q.port?1:2;
 const o=crewBody(-20,h.x,h.y,h.z,h.yaw,.524,3.3,7);
 Object.assign(o,{kind:'aster',guide:true,friend:true,loose:15,deck:h.deck,pose:'rest',
    age:0,open:0,angry:0,tint:0,plan:null,phase:'rest',look:0,climb:null});
 const s=q.stag={rank,region,borrowed,o,on:false,show:0,lift:0,fresh:true,still:0,stuck:0,
    leaps:0,rest:0,dash:0,wait:0,fire:0,water:0,drop:null,cast:-1000,leap:-1000,
    call:-1000,arm:0,turn:0,history:[],traces:[],covered:0,run:0,step:0,
    spotted:new Set(),head:0,stance:0};
 if(ride||q.book.hart.riding&region)crewMount(q,h,true);
 return s;
}
function crewMountClear(q,a){
 const h=3.67;
 const f=q.field;
 if(f.paper)return f.paper.roof(a.x,a.y+a.height-.042,a.z,h-a.height+.053)>=h-a.height+.042;
 for(const s of f.grid?.get(crewCell(a.x,a.z))||[]){
    if(s.off||s.pass||!crewWithin(s,a.x,a.z,.321))continue;
    const b=crewBase(s,a.x,a.z);
    if(b>=a.y+.44&&b<a.y+h)return false;
 }
 return true;
}
function crewMount(q,a,quiet=false){
 const s=q.stag;
 if(!s||s.on||s.rest||a.stun||!a.hp)return false;
 if(a.action||a.climb||a.travel||!a.ground&&!a.swim||s.drop){
    if(!quiet)crewDeny(q,a.slot,'Whistle when your feet touch down');
    return false;
 }
 if((a.swim||a.wet)&&q.vigor<26){
    if(!quiet)crewDeny(q,a.slot,'Catch your breath first');
    return false;
 }
 if(!crewMountClear(q,a)){
    if(!quiet)crewDeny(q,a.slot,'Find open sky for Aster');
    return false;
 }
 if(q.ember)return crewKeeperRetire(q)&&crewMount(q,crewLead(q),quiet);
 const o=s.o;
 s.on=true;s.call=q.t;s.fresh=false;s.leaps=0;s.show=quiet?1:.09;
 s.lift=quiet?1:0;s.rest=23;s.dash=0;s.water=0;s.stuck=0;s.run=0;s.cast=-1000;
 s.traces.length=0;s.spotted.clear();s.link=null;
 if(a.swim||a.wet){
    a.y=Math.max(a.y,crewWaterline(q,a.x,a.z));a.swim=false;a.ground=true;a.vy=0;
 }
 a.sail=0;a.aim=a.glide=false;a.chain=0;
 Object.assign(o,{x:a.x,y:a.y,z:a.z,yaw:a.yaw,vx:a.vx,vy:0,vz:a.vz,ground:true,
    deck:a.deck,stand:0,kneel:0,look:0,swim:false,wet:a.wet,stride:0,track:null});
 crewHartGround(q,o,CREW_STAG_SCALE);
 q.book.hart.riding|=s.region;
 (q.port||q.carbon).save=true;
 if(!quiet)crewEvent(q,'mount',a,{slot:a.slot,rank:s.rank});
 return true;
}
function crewDismount(q,a,why='rest'){
 const s=q.stag;
 if(!s?.on)return;
 s.on=false;s.lift=0;s.run=s.dash=0;s.call=q.t;s.rest=why==='hurt'?191:66;
 q.book.hart.riding&=~s.region;
 (q.port||q.carbon).save=true;
 const speed=Math.hypot(a.vx,a.vz);
 if(speed>11){a.vx*=11/speed;a.vz*=11/speed;}
 if(why==='drop'){
    s.drop={at:q.t,slot:a.slot,role:crewRole(a),y:a.y};
    a.y+=1.47;a.vy=7.44;a.ground=false;a.swim=false;a.deck=-1;a.leap=0;
    a.yaw=crewFind(q,q.focus)?crewYaw(a,crewFind(q,q.focus)):a.yaw;
    crewBegin(q,a,'air');
 }
 if(why==='water')crewGround(q,a);
 crewEvent(q,'dismount',a,{slot:a.slot,why});
}
function crewStagJump(q,a){
 const s=q.stag;
 if(!a.ground&&!a.leap){
    if(!s.leaps||q.vigor<17)return;
    s.leaps--;
    q.vigor-=17;q.rest=87;
    a.vy=11.93;
 }else{
    a.vy=13.49;s.leaps=s.rank;
 }
 s.leap=q.t;
 a.leap=0;a.ground=false;a.swim=false;a.deck=-1;
 crewEvent(q,'gather',a,{slot:a.slot,count:s.leaps,rank:s.rank});
}
function crewStagOrders(q,a){
 const k=CREW_KEY,s=q.stag;
 if(!s.on){
    if(crewConsume(q,k.mount))return crewMount(q,a);
    return false;
 }
 if(a.stun||!a.hp){crewDismount(q,a,'hurt');return false;}
 if(crewConsume(q,k.mount)){
    if(!s.rest)crewDismount(q,a);
    return true;
 }
 // Let the same order resolver as on foot test energy, the target
 // and cooldowns. Dismount only if it actually started an action.
 if(q.queue.some(v=>v.key&(k.skill|k.burst|k.chorus|k.ride)))return false;
 if(crewConsume(q,k.jump))crewStagJump(q,a);
 if(crewConsume(q,k.evade)&&!s.wait&&q.vigor>=22){
    s.wait=113;s.dash=44;q.vigor-=22;q.rest=89;
    s.spotted.clear();a.safety=Math.max(a.safety,23);
    crewEvent(q,'rush',a,{slot:a.slot});
 }
 if(crewConsume(q,k.heavy)){
    crewDismount(q,a,'drop');
    return true;
 }
 if((crewConsume(q,k.cut)||q.controls.held&k.cut)&&!s.fire)crewStagShot(q,a);
 return true;
}
function crewStagTick(q,a){
 const s=q.stag,c=q.controls;
 const steer=c.amount>.089?c.dir:a.yaw;
 const max=s.dash?.039:a.ground?.073:.05;
 const d=clamp(angDiff(steer,a.yaw),-max,max);
 crewFace(a,a.yaw+d);
 s.turn=lerp(s.turn,d/max,.113);
 const speed=c.amount*(s.rank===2?14.83:13.94);
 const forward=s.dash?21.79+8.76*Math.sin(Math.PI*s.dash/44):speed;
 const ease=a.ground?.084:.049;
 s.run=lerp(s.run,forward,s.dash?.184:ease);
 if(c.amount>.1&&Math.cos(steer-a.yaw)<-.03)s.run*=.87;
 a.vx=-Math.sin(a.yaw)*s.run;a.vz=-Math.cos(a.yaw)*s.run;
 if(a.ground){a.leap=10;a.flight=0;}
 else {if(a.leap)a.leap--;a.flight++;}
 const was=a.ground,y=a.y,oldR=a.r,height=a.height;
 // The body and rider take the same swept contacts as a courier.
 // Restore the personal shell before resolving hits and switching.
 a.r=.562;a.height=3.679;
 crewMomentum(q,a,25.43);
 a.r=oldR;a.height=height;
 const sea=crewWaterline(q,a.x,a.z);
 const wet=a.y<=sea+.056&&a.vy<=0&&crewFloor(q,a.x,a.z,a.y+.28)<=sea+.017;
 if(wet){
    if(!q.vigor){crewDismount(q,a,'water');return;}
    a.y=sea;a.vy=0;a.ground=true;a.swim=false;a.wet=true;a.deck=-1;
    s.water++;
    const wake=crewArchiveWakeRide(q,a);
    q.vigor=clamp(q.vigor+(wake?.221:-.151),0,100);q.rest=32;
 }else s.water=0;
 if(a.ground){
    if(!was)crewEvent(q,'alight',a,{slot:a.slot,wet:!!s.water,rank:s.rank});
    s.leaps=s.rank;
 }
 if(s.dash)crewStagRush(q,a,s);
 const w=a.rideWind?.t===q.t?a.rideWind:null;
 const dist=Math.hypot(a.x-a.ox-(w?.x||0),a.z-a.oz-(w?.z||0));
 s.covered+=dist;a.stride+=dist*1.93;
 if(dist<.011&&s.run>3&&Math.abs(a.y-y)<.074)s.run*=.53;
}
function crewStagRush(q,a,s){
 for(const o of q.foes){
    if(!o.hp||o.asleep||o.gone||s.spotted.has(o.id)||crewGap(a,o)>o.r+1.482||Math.abs(o.y-a.y)>2.691||!crewSight(q,a,o))continue;
    s.spotted.add(o.id);
    crewDeal(q,a,o,{kind:'antler',key:'gallop',power:129,guard:54,push:9,element:1});
 }
}
function crewStagDrop(q,a,s){
 const u=s.drop,t=q.t-u.at;
 if(a.stun||!a.hp||a.glide||a.travel||a.climb||crewRole(a)!==u.role||t>217){s.drop=null;return;}
 if(!a.ground){if(t>=38)a.vy=Math.min(a.vy,-18);return;}
 s.drop=null;
 const p=crewOnSoil(q,a);
 crewBlast(q,a,p,4.73,{kind:'chime',key:'air',power:187,guard:102,push:6,lift:6.7,element:1});
 crewEvent(q,'ring',p,{slot:a.slot,kind:'gong',r:4.73});
 crewEvent(q,'bellDrop',p,{slot:a.slot});
 crewFreeze(q,3,12,.637);
}
