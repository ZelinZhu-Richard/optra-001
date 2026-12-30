/* A second line over Flyleaf. Try holding the dive now and after
   one reaction beat. All candidates see the same moving roof. The
   forecast has its own sky, carriage beds, wind and seal crossings. */
function transferAtlas(){
 return {now:lineBed(),last:lineBed(),prev:{},probe:{},here:{},sky:{},air:{},before:{},floor:{},routes:[]};
}
const transferSteps=[0,7,1,6,2];
function transferSweep(book,p,q,bearing,follow,input,when,thermal,diving){
 // One look ahead moves through five 120 Hz simulation ticks.
 const stride=5,dt=stride/120,angle=Math.PI/4;
 // Before the choice, only try forward and its two neighbours. While
 // diving, allow a stronger correction if the roof starts to slip away.
 const count=diving?5:6,paths=book.routes;
 const mag=Math.hypot(input.x,input.y)||1,ex=input.x/mag,ey=input.y/mag;
 const drift=shoulderTurn(ex,ey,p.speed,dt),aim=Math.atan2(ex,ey);
 for(let i=0;i<count;i++){
    const f=paths[i]||(paths[i]={lane:{prev:{}}});
    f.dir=transferSteps[diving?i:Math.floor(i/2)];
    f.dead=f.landed=false;
    f.delay=!diving&&(i&1)?18:0;
    f.x=p.x;f.y=p.y;f.z=p.z;f.vx=p.vx;f.vy=p.vy;f.vz=p.vz;
    f.state='glide';f.wet=p.wet;f.yaw=p.yaw;f.dive=p.dive;f.bearing=bearing;
    f.turn=shoulderTurn(Math.sin(f.dir*angle),Math.cos(f.dir*angle),p.speed,dt);
    Object.assign(f.lane,{gates:q.gates,hit:q.hit,bits:q.bits,next:q.next,tick:q.tick,off:q.off,flash:q.flash,since:q.since});
    Object.assign(f.lane.prev,q.prev);
 }
 const {sky,air,before,floor}=book;
 let live=count;
 lineDeck(book.now,lineDistance(when));
 for(let j=1;j<=82&&live;j++){
    const t=j*dt;
    const tmp=book.last;book.last=book.now;book.now=tmp;
    lineDeck(book.now,lineDistance(when+t));
    readWeather(when+t,sky);
    for(let i=0;i<count;i++){
       const f=paths[i];
       if(f.dead)continue;
       const x=f.x,y=f.y,z=f.z;
       airAt(x,y+1.4,z,air,sky);
       lineCurrent(book,f,air,dt);
       if(thermal>0)liftAtFlyleaf(f,air,thermal);
       const active=j>f.delay,head=(active?f.dir*angle:aim)-f.bearing;
       glideVelocity(f,air,dt,Math.sin(head),-Math.cos(head),1,0,active,0);
       if(follow)f.bearing+=active?f.turn:drift;
       f.x+=f.vx*dt;f.y+=f.vy*dt;f.z+=f.vz*dt;
       if(f.y>31){
          const foot=lineFloor(book.now,f.x,f.y,f.z,1.35,floor);
          if(foot&&f.y<=foot.y&&lineFloor(book.last,x,y,z,1.65,before)&&y>=before.y-.034){
             if(f.lane.hit>=2&&y-before.y-f.y+foot.y>dt*.02){
                f.landed=true;f.u=foot.u;f.v=foot.v;f.car=foot.car;f.t=t;
             }
          }else{
             const lane=f.lane;
             if(lane.next>=classCount)continue;
             lane.tick=q.tick+j*stride-1;
             const off=lane.off;
             if(classScore(lane,f,dt)!=='left'){
                lane.off=clamp(off+(lane.off-off)*stride,0,115);
                if(lane.off<=114)continue;
             }
          }
       }
       f.dead=true;live--;
    }
    thermal-=dt;
 }
 return paths;
}
function transferPlan(book,p,q,yaw,follow,hand,t,thermal,diving,prior,fixed=false){
 const paths=transferSweep(book,p,q,yaw,follow,hand,t,thermal,diving);
 const angle=Math.atan2(hand.x,hand.y);
 let best=null,cost=Infinity;
 for(let i=0;i<(diving?5:6);i+=diving?1:2){
    const a=paths[i],b=paths[diving?i:i+1];
    if(fixed&&a.dir!==prior)continue;
    if(!a.landed||!b.landed)continue;
    // Both the immediate and the 750 ms response must clear the
    // curved eaves and arrive within about one carriage of each other.
    const edge=Math.max(Math.abs(a.v),Math.abs(b.v));
    if(!diving&&(edge>3.57||a.t<.86||Math.abs(a.u-b.u)>19))continue;
    const step=Math.abs(angDiff(angle,a.dir*Math.PI/4));
    // A foot can catch the last fold and still slide off over the next
    // few steps. Prefer space to stand even when that means a turn.
    const rank=edge+step*1.85+(a.dir===prior?-3.82:0)+ss(3.66,4.96,edge)*6;
    if(rank<cost){best=a;cost=rank;}
 }
 return best;
}
/* The courier can ignore the ticket and finish the entire slalom.
   Take a route off the board if the wind or stick leaves no landing. */
function transferRead(s,p,q,yaw,follow,input,t,thermal){
 // At the fifth gate the seal timer freezes. A chosen dive can still
 // be above the carriage while the result is being shown.
 const now=q.tick+(q.end?Math.max(0,Math.round(q.end*120)-1):0);
 if(s.q!==q||now<s.read){
    Object.assign(s,{q,read:-1,born:-1,dir:-1,close:false,down:false,seen:-1,scan:-1,ease:false,brake:26});
 }
 const diving=!!input.sprint;
 s.read=now;
 if(s.close)return false;
 if(!diving&&(s.down||s.born>=0&&now-s.born>=137)){
    s.close=true;return false;
 }
 if(diving!==s.down){
    s.down=diving;s.scan=-1;
    if(s.born>=0)s.brake=clamp((now-s.born)*.42+11,22,54);
 }
 if(now>=s.scan){
    s.scan=now+(diving?9:12);
    const book=s.book||(s.book=transferAtlas());
    const a=transferPlan(book,p,q,yaw,follow,input,t,thermal,diving||s.born>=0,s.dir,!diving&&s.born>=0);
    if(a&&(diving||a.t>.53)){
       if(s.born<0)s.born=now;
       s.seen=now;s.dir=a.dir;s.u=a.u;s.v=a.v;s.until=now+a.t*120;
    }
 }
 if(s.born<0)return false;
 if(now-s.seen>(diving?18:13)){
    if(!diving)s.close=true;
    return false;
 }
 // Give a slower hand a little longer to let go of the stick. The
 // signal never applies a brake or changes the character's velocity.
 if(diving&&s.until-now<=s.brake)s.ease=true;
 return true;
}
function transferFoot(note,p,train,yaw){
 const f=train.rider,side=Math.abs(f.v);
 const look=lerp(10.6,4.3,ss(1.47,4.42,side));
 const near=lineSpot(train.now,Math.max(4,f.u-look),0,0,note.near||(note.near={}));
 const dx=near.x-p.x,dz=near.z-p.z;
 const aim=Math.atan2(dx-.2*p.vx,-dz+.2*p.vz)+yaw;
 const prev=note.heading;
 if(prev!=null&&Math.abs(angDiff(aim,prev*Math.PI/4))<lerp(.699,.435,ss(1.22,3.12,side)))return prev;
 return note.heading=(Math.round(aim*4/Math.PI)%8+8)%8;
}
