/* Follow a sequence of safe footprints rather than cutting straight
   through the quay. If the party takes a wire or a glider beyond the
   route, fold up and come back on the next open patch of ground. */
function crewStagBeside(q,s,a){
 const o=s.o;
 for(const side of [1,-1,.52,-.52]){
    const p=crewPoint(a,side*3.216,0,-.72);
    if(Math.hypot(p.x,p.z)>q.field.radius-1)continue;
    p.y=crewFloor(q,p.x,p.z,a.y+.761);
    if(!Number.isFinite(p.y)||Math.abs(p.y-a.y)>.826||p.y<crewWaterline(q,p.x,p.z)+.1)continue;
    p.height=a.height;
    if(!crewMountClear(q,p)||!crewSight(q,a,p,.324))continue;
    Object.assign(o,{x:p.x,y:p.y,z:p.z,yaw:a.yaw,vx:0,vy:0,vz:0,deck:crewArchiveHere(q,a)?a.deck:-1,ground:true,swim:false,wet:false,track:null});
    crewRemember(o);crewHartGround(q,o,CREW_STAG_SCALE);
    s.history.length=0;s.fresh=false;s.stuck=0;s.still=0;
    return true;
 }
 return false;
}
function crewStagFollow(q,s,a){
 const o=s.o,route=s.history,dist=crewGap(a,o);
 const battle=(q.carbon||q.port).threat;
 const hide=battle||q.book.hart.stay||!a.hp||a.swim||a.travel||a.climb||a.glide||dist>26||s.stuck>207;
 if(hide||s.fresh){
    s.show=Math.max(0,s.show-.053);
    if(!s.show)s.fresh=true;
    if(s.fresh&&!battle&&!q.book.hart.stay&&a.hp&&a.ground&&!a.swim&&!a.travel&&!a.climb&&
       (q.t===1||!(q.t%42)))crewStagBeside(q,s,a);
    return;
 }
 if(a.ground&&!a.wet&&(!route.length||crewGap(route.at(-1),a)>1.113)){
    route.push({x:a.x,y:a.y,z:a.z,height:a.height,deck:a.deck});
    if(route.length>22)route.shift();
 }
 crewRemember(o);
 if(q.t-s.call<38&&s.call>=0){
    // Yield the landing space while the rider is stepping down.
    s.show=Math.max(0,s.show-.034);
    o.vx=o.vz=0;
    if(!s.show)s.fresh=true;
    return;
 }
 s.show=Math.min(1,s.show+.033);
 while(route.length>1&&crewGap(route[0],o)<1.461)route.shift();
 const visible=dist<4.8||q.t%6?!!s.clear:(s.clear=crewSight(q,o,a,.23));
 const goal=!visible&&route.length&&dist>4.8?route[0]:a;
 const yaw=crewYaw(o,goal);
 const desperate=dist>8,leeway=dist<1.823;
 const moving=Math.hypot(a.vx,a.vz)>1.731;
 let speed=dist>4.862||moving&&dist>3.437?clamp((dist-2.313)*1.932,1.913,desperate?13.3:8.62):0;
 if(leeway)speed=-3.839;
 if(speed&&!leeway||s.still>147||leeway)crewFace(o,yaw,.047);
 const direction=leeway?yaw:o.yaw;
 o.vx=lerp(o.vx,-Math.sin(direction)*speed,.079);
 o.vz=lerp(o.vz,-Math.cos(direction)*speed,.079);
 if(o.ground&&speed>0&&(s.stuck===26||goal.y>o.y+.724&&crewGap(o,goal)<4.25)){
    o.vy=10.13;o.ground=false;o.deck=-1;
 }
 crewMomentum(q,o);
 if(o.y<crewWaterline(q,o.x,o.z)){o.y=crewWaterline(q,o.x,o.z);o.vy=0;o.ground=true;}
 const moved=crewGap(o,{x:o.ox,z:o.oz});
 if(moved<.004&&speed)s.stuck++;else s.stuck=Math.max(0,s.stuck-1);
 if(!speed)s.still++;else s.still=0;
 if(o.ground)o.stride+=moved*2.23;
 o.look=lerp(o.look,clamp(angDiff(crewYaw(o,a),o.yaw),-.547,.547),.063);
 o.bank=lerp(o.bank||0,0,.173);
 o.kneel=ss(1273,1516,s.still)*ss(2.337,4.138,dist)*.928;
 if(dist<1.77)s.show*=.938;
 crewHartMotion(q,o,CREW_STAG_SCALE);
}
function crewStagAfter(q){
 const a=crewLead(q),s=q.stag,o=s.o;
 for(const k of ['fire','dash','rest','wait'])if(s[k])s[k]--;
 if(s.drop)crewStagDrop(q,a,s);
 const open=!s.on?0:!a.ground||s.dash?1:.43*ss(7.8,17.72,s.run);
 s.wings=lerp(s.wings||0,open,(s.wings||0)<open?.109:.054);
 for(;s.traces.length&&q.t-s.traces[0].t>164;)s.traces.shift();
 if(!s.on){crewStagFollow(q,s,a);return;}
 crewRemember(o);
 const d=crewGap(o,a),prior=o.track?.beats;
 if(a.ground)o.stride+=d*1.867;
 else o.stride+=.084;
 s.show=Math.min(1,s.show+.042);
 s.lift=Math.min(1,s.lift+.033);
 s.stance=lerp(s.stance,s.dash?1:0,.134);
 for(const k of ['x','y','z','yaw','ground','vx','vy','vz','deck','wet'])o[k]=a[k];
 o.look=lerp(o.look,s.turn*.233,.049);
 o.kneel=(1-s.lift)*.491;
 o.bank=.167*s.turn*sat(s.run/12);
 const track=crewHartMotion(q,o,CREW_STAG_SCALE);
 if(a.ground&&d>.021&&(prior!==track.beats||s.dash&&!(q.t%4))){
    s.traces.push({x:a.x,y:a.y,z:a.z,t:q.t,side:track.pair,yaw:a.yaw,wet:!!s.water,dash:!!s.dash,slot:a.slot});
    if(s.traces.length>32)s.traces.shift();
 }
}
/* The path, hooves and previous gait samples live on the same tiles
   as Aster. A stationary stag should never trot just because the
   sorting floor is turning, and empty tack must also ride the deck. */
function crewStagCarry(q){
 const s=q.stag,w=q.archive,o=s.o,m=o.track;
 for(const h of s.history)if(h.deck===w.roof.id)crewArchiveMove(w,h);
 if(!crewArchiveHere(q,o))return;
 crewArchiveMove(w,o);
 const c=Math.cos(w.turn),u=Math.sin(w.turn);
 const turn=(b,k,z)=>{
    const x=b[k],y=b[z];
    b[k]=c*x+u*y;b[z]=c*y-u*x;
 };
 turn(o,'vx','vz');
 if(!m)return;
 crewArchiveMove(w,m);
 turn(m,'vx','vz');turn(m,'wx','wz');
 const p={};
 for(const b of m.legs){
    crewArchiveMove(w,b);
    p.x=b.lx;p.y=b.ly;p.z=b.lz;
    crewArchiveMove(w,p);
    b.lx=p.x;b.ly=p.y;b.lz=p.z;
    p.x=b.sx;p.y=b.sy;p.z=b.sz;
    crewArchiveMove(w,p);
    b.sx=p.x;b.sy=p.y;b.sz=p.z;
    turn(b,'dx','dz');
 }
}
