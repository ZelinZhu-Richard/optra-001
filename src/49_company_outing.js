/* Side by Side. A view borrows the three resting seats on Mount Quire.
   Never put these bodies in the roster. The leader still owns every
   footstep, collision, item and attack in the combat simulation.

   Only a live view requests footprints. Copy the leader's position at
   40 Hz, independent of the display rate, and do the terrain queries
   between draws, outside the simulation and the capture of a print. */
const crewOutings=new WeakMap();
function crewOutingFoot(q){
 const h=crewLead(q);
 const busy=!!(q.outcome||q.carbon.threat||q.carbon.dialog||q.plane||q.stag?.on||q.foldTrial||
    q.alba||h.hp<=0||h.climb||h.travel||h.swim||h.aim||h.stun||h.action&&!h.glide);
 const guests=q.heroes.map(o=>({slot:o.slot,role:crewRole(o),arm:o.arm,
    clear:o.hp>0&&!o.stay&&!o.fade&&crewRole(o)!==8}));
 return {t:q.t,x:h.x,y:h.y,z:h.z,yaw:h.yaw,vx:h.vx,vz:h.vz,vy:h.vy,guests,
    ground:h.ground,glide:!!h.glide,front:q.front,busy};
}
function crewOutingStamp(q){
 const a=crewOutings.get(q);
 if(!a||q.t%3&&q.front===(a.next.at(-1)||a.last)?.front)return;
 // Waking a parked stage must not play a long trail through the camera.
 if(a.next.length>=24)a.next.length=0;
 a.next.push(crewOutingFoot(q));
}
function crewOutingStart(q){
 const first=crewOutingFoot(q);
 const a={heading:first.yaw,front:q.front,last:null,next:[first],past:[],mates:[],quiet:0,air:0};
 let seat=0;
 for(let i=0;i<4;i++){
    a.mates.push({seat:i===q.front?-1:seat++,person:null,wait:0});
 }
 crewOutings.set(q,a);
 return a;
}
// Match the four-person shot to the first playable frame. At Vesper’s
// post Tuck is looking across the shore, away from First impression.
function crewOutingWelcome(q,eye){
 const h=crewLead(q),post=crewCarbonAim(q);
 if(post?.id===0&&crewGap(h,post)>6&&crewGap(h,post)<26&&
    q.field.paper.clip({x:h.x,y:h.y+1.31,z:h.z},{x:post.x,y:post.y+1.31,z:post.z},.187)>=1){
    eye.yaw=q.controls.yaw=q.controls.dir=h.yaw=h.oyaw=crewYaw(h,post);
 }
 const a=crewOutingStart(q);
 a.quiet=4;crewOutingUpdate(q);
 for(const m of a.mates)if(m.person)m.person.fade=1;
}
function crewOutingSafe(f,p,x,z,high){
 // This is a foothold test, including the face of a bridge when
 // there are two or three viable floors in the same column.
 const s=f.paper;
 if(x*x+z*z>(f.radius-.5)**2)return;
 const y=s.floor(x,z,high);
 if(!Number.isFinite(y)||y<s.water(x,z)-.158||y>high+.021)return;
 if(s.slope(x,z)<.741&&y<s.bed(x,z)+.164)return;
 if(s.blocks(x,y+.566,z,p.r*.833)||s.blocks(x,y+p.height-.285,z,p.r*.844))return;
 if(s.roof(x,y+.178,z,p.height)<p.height-.218)return;
 return y;
}
const crewOutingLanes=[[-1.451,.924],[1.328,1.184],[2.467,2.428]];
const crewOutingSky=[[-2.419,7.264,1.619],[3.129,7.231,1.521],[.686,12.748,3.392]];
function crewOutingRoom(a,h,p,x,z){
 if(Math.hypot(h.x-x,h.z-z)<.969)return false;
 for(const m of a.mates){
    const u=m.person;
    if(!u||p===u||u.fade<.123||m.seat<0)continue;
    if(Math.hypot(u.x-x,u.z-z)<1.076)return false;
 }
 return true;
}
function crewOutingClearStep(a,h,p,x,z){
 const farther=(o,min)=>{
    const d=Math.hypot(o.x-x,o.z-z);
    return d>=min||d>crewGap(o,p)+.003;
 };
 if(!farther(h,.988))return false;
 for(const m of a.mates)if(m.person&&m.person!==p&&!m.person.glide&&
    !farther(m.person,1.066))return false;
 return true;
}
function crewOutingWay(a,h,index){
 let left=1.362+1.321*index,near=h;
 for(const old of a.past){
    const span=crewGap(near,old);
    if(span>left&&old.ground){
       const k=left/span;
       return {x:lerp(near.x,old.x,k),y:lerp(near.y,old.y,k),z:lerp(near.z,old.z,k)};
    }
    left-=span;near=old;
    if(left<0)break;
 }
}
function crewOutingGoal(a,h,m){
 const [side,along]=crewOutingLanes[m.seat];
 const base={x:h.x,y:h.y,z:h.z,yaw:a.heading};
 return crewPoint(base,side,0,along);
}
function crewOutingPlace(a,h,m,f,guest){
 const slot=guest.slot;
 const p=crewActor(slot,h,null,1,crewRole(guest));
 p.arm=guest.arm;
 const target=crewOutingGoal(a,h,m);
 const base={x:h.x,y:h.y,z:h.z,yaw:a.heading};
 const side=Math.sign(crewOutingLanes[m.seat][0]);
 for(const goal of [target,crewOutingWay(a,h,m.seat),crewPoint(base,side*1.445,0,-1.876),
    crewPoint(base,-side*1.548,0,1.371),crewPoint(base,side*2.77,0,-1.142)]){
    if(!goal||!crewOutingRoom(a,h,p,goal.x,goal.z))continue;
    // Walk the entire chord before showing a newly arrived companion.
    const n=Math.ceil(crewGap(h,goal)/.255);
    let y=h.y;
    for(let j=1;j<=n;j++){
       const x=lerp(h.x,goal.x,j/n),z=lerp(h.z,goal.z,j/n);
       const next=crewQuireNav(f,p,x,z,y,.255);
       if(next==null||Math.abs(next-y)>.412){y=null;break;}
       y=next;
    }
    if(y==null||crewOutingSafe(f,p,goal.x,goal.z,y+.095)==null)continue;
    Object.assign(p,{x:goal.x,y,z:goal.z,yaw:a.heading,fade:0,stride:slot*1.53,flight:0});
    m.person=p;m.wait=m.block=0;
    return p;
 }
 m.wait=12+slot;
}
function crewOutingFade(m,speed=1/8){
 const p=m.person;
 if(!p)return;
 // Fold the actual sail as soon as the corridor closes. A stationary
 // spread wing would sweep through the others during a reversal.
 if(p.glide)p.sail=Math.max(0,Math.min(13,p.sail-4));
 p.fade=Math.max(0,p.fade-(p.glide?1/6:speed));
 if(p.fade===0)m.person=null;
}
// Try the wanted stride first. At a door or tree, slide around it
// toward the latest footprint known to be on the same side.
function crewOutingWalk(a,h,m,f){
 const p=m.person;
 const way=crewOutingWay(a,h,m.seat);
 const aim=crewOutingGoal(a,h,m);
 let goal=aim;
 if(way){
    const y=crewOutingSafe(f,p,aim.x,aim.z,h.y+.651);
    if(m.block>0||y==null||Math.abs(y-h.y)>1.097)goal=way;
 }
 let dx=goal.x-p.x,dz=goal.z-p.z;
 // Separation takes priority over returning to the exact line.
 const avoid=(o,span)=>{
    const gap=crewGap(p,o);
    if(gap>.001&&gap<span){
       const k=(span-gap)*4.261/gap;
       dx+=(p.x-o.x)*k;dz+=(p.z-o.z)*k;
    }
 };
 avoid(h,1.394);
 // Step out of the way before the leader reaches a blind corner.
 if(crewGap(p,h)<2.054)avoid({x:h.x+h.vx*.117,z:h.z+h.vz*.117},1.087);
 for(const other of a.mates)if(other!==m&&other.person?.fade>.07)avoid(other.person,1.248);
 const len=Math.hypot(dx,dz);
 const pace=Math.min(12.4,Math.hypot(h.vx,h.vz)+Math.max(0,len-.13)*4.812);
 const distance=Math.min(pace/40,len*.313);
 const before={x:p.x,y:p.y,z:p.z};
 const bias=m.seat===1?-1:1;
 let stepped=distance<.0012;
 if(!stepped){
    const yaw=Math.atan2(-dx,-dz);
    for(const turn of [0,.633,-.633,1.207,-1.207,1.912,-1.912]){
       const x=p.x-Math.sin(yaw+turn*bias)*distance,z=p.z-Math.cos(yaw+turn*bias)*distance;
       if(!crewOutingClearStep(a,h,p,x,z))continue;
       const y=crewQuireNav(f,p,x,z,p.y,distance);
       if(y==null||Math.abs(p.y-y)>.218+distance*.825||crewOutingSafe(f,p,x,z,y+.057)==null)continue;
       p.x=x;p.y=y;p.z=z;stepped=true;break;
    }
 }
 m.block=stepped?Math.max(0,m.block-1):m.block+3;
 p.vx=lerp(p.vx,(p.x-before.x)*40,.419);p.vz=lerp(p.vz,(p.z-before.z)*40,.419);
 p.stride+=crewGap(before,p)*2.17;
 const moving=Math.hypot(p.vx,p.vz)>.626;
 const look=moving?Math.atan2(-p.vx,-p.vz):a.heading+angDiff(crewYaw(p,h),a.heading)*.278;
 crewFace(p,look,moving?.337:.128);
 // If the last free step would cross the leader, fold back into the letter.
 p.fade=Math.min(1,p.fade+.082,ss(.781,1.091,crewGap(p,h)));
}

function crewOutingSoar(a,h,m,f,guest){
 const s=f.paper;
 const [side,fwd,lift]=crewOutingSky[m.seat];
 const point=crewPoint({x:h.x,y:h.y,z:h.z,yaw:a.heading},side,lift,fwd);
 point.yaw=a.heading;
 const blocks=at=>s.floor(at.x,at.z,at.y+1.631)>at.y-.583||
    s.water(at.x,at.z)>at.y-.347||s.blocks(at.x,at.y+1.043,at.z,.537);
 const cut=(from,goal)=>s.clip({x:from.x,y:from.y+1.344,z:from.z},
    {x:goal.x,y:goal.y+1.344,z:goal.z},.293)<.999;
 const left=crewPoint(point,-2.49,.564,0),right=crewPoint(point,2.49,.564,0);
 let p=m.person;
 // A short hop never brings out three full wings. Open above an
 // empty corridor and close again before a bridge or a cliff face.
 if(a.air<9||p&&!p.glide||blocks(point)||cut(h,point)||cut(left,right)||
    p&&(crewGap(p,point)>.977||cut(p,point))){
    crewOutingFade(m);return;
 }
 if(!p){
    p=m.person=crewActor(guest.slot,point,null,1,crewRole(guest));
    Object.assign(p,{arm:guest.arm,ground:false,glide:true,sail:0,flight:23,vx:h.vx,vy:h.vy,vz:h.vz});
    m.block=0;
 }else{
    p.vx=(point.x-p.x)*40;p.vz=(point.z-p.z)*40;p.vy=(point.y-p.y)*40;
    p.x=point.x;p.z=point.z;p.y=point.y;crewFace(p,a.heading,.317);
 }
 p.sail=Math.min(30,p.sail+2);p.flight+=3;
 p.fade=Math.min(1,p.fade+.089);
}
function crewOutingStep(a,q,h){
 if(h.front!==a.front){
    const next=a.mates[h.front],prev=a.mates[a.front];
    prev.seat=next.seat;next.seat=-1;next.person=prev.person=null;
    prev.wait=7;a.front=h.front;
 }
 const gap=a.last?crewGap(h,a.last):0;
 if(a.last&&(h.t-a.last.t>12||h.t<a.last.t||gap>2.46||Math.abs(h.y-a.last.y)>2.41)){
    for(const m of a.mates){m.person=null;m.wait=0;}
    a.heading=h.yaw;a.past=[];a.quiet=0;
 }
 const speed=Math.hypot(h.vx,h.vz);
 if(speed>1.136||h.glide){
    // All four sails drift together. A gust changes the ground track
    // without changing the pilot's heading or the view down the wing.
    const face=h.glide?h.yaw:Math.atan2(-h.vx,-h.vz);
    const turn=clamp(angDiff(face,a.heading),-.844,.844);
    // Turn the whole flight around the leader. Chasing three separate
    // chords cuts the inside of a hairpin and tangles the wings.
    a.heading+=h.glide?clamp(turn*.141,-.037,.037):turn*.113;
 }
 const jumped=a.last?.ground&&!h.ground&&h.vy>6&&!h.glide&&!h.busy;
 a.last=h;
 if(h.ground&&(!a.past.length||crewGap(h,a.past[0])>.219)){
    a.past.unshift(h);
    if(a.past.length>37)a.past.pop();
 }
 a.air=h.glide?a.air+1:0;
 a.quiet=h.busy?0:a.quiet+1;
 for(let i=0;i<4;i++){
    const m=a.mates[i],p=m.person,guest=h.guests[i];
    // Keep only the last complete stride for displays faster than 40 Hz.
    m.before=p?{id:p,x:p.x,y:p.y,z:p.z,yaw:p.yaw,stride:p.stride}:null;
    if(i===h.front||!guest.clear||p&&(p.role!==guest.role||p.arm!==guest.arm)){m.person=null;continue;}
    if(a.quiet<5||m.wait>0){
       if(m.wait>0)m.wait--;
       crewOutingFade(m);continue;
    }
    if(h.glide){crewOutingSoar(a,h,m,q.field,guest);continue;}
    if(p&&(p.glide||crewGap(p,h)>6.7||Math.abs(h.y-p.y)>4.6||m.block>24)){
       crewOutingFade(m);
       if(!m.person)m.wait=3;
       continue;
    }
    if(!p){
       if(!h.ground)continue;
       if(!crewOutingPlace(a,h,m,q.field,guest))continue;
    }
    crewOutingWalk(a,h,m,q.field);
    if(jumped&&p)p.liftoff=h.t-h.t%3+3+m.seat*6;
    if(p?.liftoff&&p.liftoff<=h.t){
       if(h.t===p.liftoff){p.launch=p.y;p.kick=8.729-.199*m.seat;}
       // The walker still solves the terrain under the arc. Land on
       // the new step, even if it is higher than the launch point.
       if(h.t>p.liftoff&&!crewOutingLeap(p,q.field,h.t))p.liftoff=null;
    }
 }
}
function crewOutingLeap(p,f,t){
 if(!p.liftoff||t<=p.liftoff||t-p.liftoff>123)return;
 const age=t-p.liftoff,seconds=age*CREW_DT;
 const y=p.launch+seconds*(p.kick-12.45*(age+1)*CREW_DT);
 if(!(y>p.y))return;
 const rise=y-p.y;
 if(f.paper.roof(p.x,p.y+.149,p.z,p.height+rise)<p.height+rise-.149||
    f.paper.blocks(p.x,y+p.height-.247,p.z,p.r*.819))return;
 return {y,vy:p.kick-24.9*seconds,flight:Math.min(age,(y-p.y)*32),ground:false};
}
function crewOutingUpdate(q){
 const a=crewOutings.get(q)||crewOutingStart(q);
 for(const h of a.next)crewOutingStep(a,q,h);
 a.next.length=0;
 return a;
}
