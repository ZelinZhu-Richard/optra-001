/* A familiar lives in the same fixed-step clock as its owner.
   Only a committed skill can unfold one. A landed heavy can gather
   several, even across a relay, but a secondary hit never calls one.
   Last known destinations are locked on death, so an attack keeps its
   momentum without jumping to a fresh group. */
function crewBeastCall(q,a,u){
 if(a.arm!==4||u.key!=='skill'||u.unfolded)return;
 u.unfolded=true;
 const role=crewRole(a),slot=a.slot,p=crewPoint(a,(slot%2?.44:-.44),1.2,.23);
 const flock=q.beasts??=[];
 const prev=flock.findIndex(b=>b.role===role);
 if(prev>=0)flock.splice(prev,1);
 const b={...p,role,slot,yaw:a.yaw,height:0,age:0,id:++q.next,target:u.target,
    heat:0,caught:0,echoes:0,landed:0,wait:0,glow:0,dive:null,ribbon:[],cursor:0};
 flock.push(b);
 if(role===7)crewShield(q,a,164,CREW_BEAST_TIME);
 crewEvent(q,'foldCall',b,{slot,beast:b.id});
}
function crewBeastGet(q,role){
 return q.beasts?.find(b=>b.role===role&&!b.dive);
}
function crewBeastAnchor(q,b){
 return q.thread?crewThreadPlayer(q,crewThreadSeat(q,b.slot)):crewLead(q);
}
function crewBeastAbsorb(q,n){
 const b=crewBeastGet(q,7);
 if(b){b.caught=Math.min(240,b.caught+n);b.glow=29;}
}
function crewBeastCatch(q,a,shot){
 const b=crewBeastGet(q,6);
 if(!b||b.caught||a.hp<=0||shot.hit.allow===false||crewProtected(a)||crewGap(a,b)>6)return false;
 b.caught=1;b.glow=45;
 crewEvent(q,'catchStar',shot,{role:6,slot:2});
 crewEnergy(q.roster[6],8);
 return true;
}
function crewBeastWatch(q,a,o,h){
 if(h.passive||h.reaction||h.cast)return;
 const heavy=h.key==='heavy',light=CREW_NAMES.includes(h.key);
 const flock=[];
 for(const b of q.beasts){
    if(b.dive||crewGap(crewBeastAnchor(q,b),o)>33)continue;
    b.target=o.id;
    if(heavy){if(crewSight(q,crewBeastAnchor(q,b),o))flock.push(b);continue;}
    if(o.hp<=0||b.wait)continue;
    if(b.role===0&&light&&b.echoes<2||b.role===5&&h.key==='air'&&b.echoes<3||
       b.role===3&&(!q.foldTrial||light)&&!b.echoes){
       b.wait=11;b.echoes++;b.prey=o.id;
    }
 }
 if(!flock.length)return;
 if(q.foldTrial)crewFoldPromise(q,flock,a,o,h);
 // Call in entry order. Indexing by hero would make an identical
 // elemental chain every time, irrespective of the player's route.
 const count=flock.length,yaw=h.yaw??crewYaw(a,o);
 for(const [i,b] of flock.entries()){
    b.wait=0;
    b.dive={id:o.id,count,index:i,age:0,at:27+i*17,yaw,
       x:o.x,y:o.y,z:o.z,height:o.height,origin:{x:b.x,y:b.y,z:b.z}};
 }
 if(count>=3)crewNinthCall(q,a,o,count,yaw);
 if(count>=3&&!q.thread)crewFreeze(q,3,76,.558);
 q.bestParade=Math.max(q.bestParade||0,count);
 crewEvent(q,'parade',o,{count,hero:crewRole(a),mask:flock.reduce((n,b)=>n|1<<b.role,0)});
}
function crewBeastHit(power,guard,extra={}){
 return {kind:'paper',key:'skill',passive:true,element:1,power,guard,...extra};
}
function crewBeastArrow(q,b,o,side=0,volley=false){
 const a=q.roster[b.role],origin={x:b.x,y:b.y,z:b.z};
 if(!o||crewGap(b,o)>30||!crewSight(q,b,o,.08))return;
 crewShot(q,a,o,crewBeastHit(volley?56:42,13,{kind:'feather',paper:true,deliver:volley?b.id:0}),
    {origin,speed:29,r:.22,side,life:169,steer:9});
 b.glow=26;
}
function crewBeastEcho(q,b){
 const o=crewFind(q,b.prey),a=q.roster[b.role];
 if(!o||crewGap(b,o)>30||!crewSight(q,b,o,.03))return;
 const h=b.role===0?crewBeastHit(43,8):b.role===3?crewBeastHit(37,41,{bypass:true}):
    crewBeastHit(47,11,{lift:5.2,push:.35});
 if(!crewDeal(q,a,o,{...h,yaw:crewYaw(b,o)}))return;
 b.landed++;
 if(b.role===3)o.cracked=Math.max(o.cracked,272);
 b.glow=26;
 crewEvent(q,'foldEcho',b,{slot:b.slot,tx:o.x,ty:o.y+o.height*.51,tz:o.z});
}
function crewBeastRecall(q,b,o,t){
 const d=b.dive,a=q.roster[b.role],k=b.role;
 const at={x:d.x,y:d.y,z:d.z,yaw:d.yaw};
 const blast=(r,power,guard,extra={})=>{
    const n=crewBlast(q,a,at,r,crewBeastHit(power,guard,{yaw:d.yaw,...extra}));
    if(n&&q.foldTrial)crewFoldLand(q,b);
    crewEvent(q,'foldStrike',at,{role:k,slot:b.slot,count:d.count,r,n});
    if(n&&d.count>1&&d.index===d.count-1&&!t){
       crewFreeze(q,4,23,.62);q.jolt=Math.max(q.jolt,.51);
    }
    b.glow=23;
    return n;
 };
 switch(k){
    case 0: if(!t||t===21)blast(2.69,83,18,{bypass:!!t});break;
    case 1: if(!t||t===8||t===16)crewBeastArrow(q,b,o,t===8?-1:t?1:0,true);break;
    case 2:
       if((!t||t===25)&&blast(3.29,57,13))crewHealParty(q,45);
       break;
    case 3: if(!t)blast(2.84,134,105,{crack:331,bypass:true,push:4});break;
    case 4: if(!t){
       const r=2.82+b.heat*.36;
       blast(r,128+b.heat*14,35,{lift:4.6});
       if(b.heat>=3)crewField(q,a,'coal',at,r,151,60,crewBeastHit(36,5),{delay:35});
    }break;
    case 5: if(!t)blast(3.4,123,29,{lift:9.81,push:.42});break;
    case 6: if(!t)blast(3.73,b.caught?276:138,47,{etch:154});break;
    case 7: if(!t)blast(4.16,105+Math.round(b.caught*.67),48+b.caught*.19,{stagger:53});break;
 }
}

// All flight paths are sampled in world space here. Pausing, replay,
// camera motion and local split-screen cannot change a wing's course.
function crewBeastMove(b,point,yaw){
 if(crewGap(b,point)>.004)crewFace(b,crewYaw(b,point),.23);
 else crewFace(b,yaw,.09);
 b.pitch=lerp(b.pitch||0,Math.atan2(point.y-b.y,.064+crewGap(b,point)),.17);
 b.x=point.x;b.y=point.y;b.z=point.z;
}
function crewBeastFlight(q,b){
 const d=b.dive,k=b.role;
 const o=crewFind(q,d.id),t=++d.age-d.at;
 if(o&&t<=0&&crewGap(d,o)<2.75){
    d.x=o.x;d.z=o.z;d.y=o.y;d.height=o.height;
 }
 const u=sat(d.age/d.at),v=sat((d.age-14*d.index)/(d.at-14*d.index));
 const circle=k===2,archer=k===1;
 const angle=t*Math.PI/(circle?25:21);
 const side=(d.index%2?1:-1);
 const arc=Math.sin(Math.PI*u);
 const aim=crewPoint(d,circle?2.1*Math.sin(angle):archer?.97*side:0,
    archer?d.height+2.85:Math.min(d.height*.52,1.81)+.08+Math.max(0,t-22)*.035,
    circle?1.32*Math.sin(angle*2):archer?-1.32:k===0?2.9*Math.sin(angle):sat(t/21)*1.46);
 const ratio=v*v*(3-2*v);
 const p={x:lerp(d.origin.x,aim.x,ratio),y:lerp(d.origin.y,aim.y,ratio)+arc*(k===3?.64:2.21),z:lerp(d.origin.z,aim.z,ratio),
    yaw:d.yaw};
 crewBeastMove(b,crewPoint(p,side*arc*(1.13+.54*d.index),0,0),d.yaw);
 if(t>=0&&t<=25)crewBeastRecall(q,b,o,t);
 return t>=51;
}
function crewBeastStep(q,b){
 b.age++;
 if(b.age%3===1){
    const next=b.ribbon[b.cursor]??={};
    next.x=b.x;next.y=b.y;next.z=b.z;
    b.cursor=(b.cursor+1)%12;
 }
 if(b.glow)b.glow--;
 if(b.dive)return crewBeastFlight(q,b);
 if(b.age>=CREW_BEAST_TIME)return true;
 const a=crewBeastAnchor(q,b),k=b.role;
 if(!a||a.hp<=0)return true;
 const phase=b.age*.0167+k*.81;
 const near=k===0||k===3||k===7;
 const x=(k%2?1:-1)*(near?1.1:1.39)+Math.sin(phase)*(k===2?.88:.38);
 const z=(near?.38:-.41)+Math.cos(phase)*(k===1||k===2?1.06:.51)-(k>=4?.66:0);
 const p=crewPoint(a,x,0,z);
 // Hug the terrain on open ground, float beside the courier on a
 // ledge, at sea or in flight. Never climb onto a roof overhead.
 const ground=near?clamp(Math.max(crewWaterline(q,p.x,p.z),crewFloor(q,p.x,p.z,a.y+.43)),a.y-.44,a.y+.74):a.y;
 p.y=ground+(near?.51:k===2?1.3:k===1?2.45:2.08)+Math.sin(phase*1.8)*(near?.069:.23);
 const f=crewGap(b,p)>9?1:.111;
 const dest={x:lerp(b.x,p.x,f),y:lerp(b.y,p.y,f),z:lerp(b.z,p.z,f)};
 crewBeastMove(b,dest,a.yaw);
 if(k===1&&(b.age===111||b.age===356)){
    const o=crewFind(q,b.target)||crewChoose(q,a,{reach:24});
    crewBeastArrow(q,b,o);
 }
 if(k===2&&(b.age===190||b.age===443)){
    crewHealParty(q,27);b.glow=29;
 }
 if(b.wait&&!--b.wait)crewBeastEcho(q,b);
 return false;
}
function crewBeastTick(q){
 const flock=q.beasts;
 for(let i=0;i<flock.length;){
    const b=flock[i],remove=q.thread?crewThreadSide(q,crewThreadSeat(q,b.slot),crewBeastStep,b):crewBeastStep(q,b);
    if(remove)flock.splice(i,1);else i++;
 }
}
