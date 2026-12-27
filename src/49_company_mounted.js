/* One count belongs to a release, not to every feather or rebound.
   A relay is earned on contact. Received volleys use the partner's own
   trajectory, and the duet needs another real contact to take effect. */
const CREW_MOUNTED=[
 {name:'Red sail',kind:'crescent',note:'A wide arc cracks two guards in a row.',wait:63,speed:33,r:.398,power:109,guard:31,pierce:2},
 {name:'Tailwind',kind:'feather',note:'Three feathers home in on the same mark.',wait:53,speed:31.77,r:.189,power:41,guard:14,sides:[-1,0,1],steer:4.13},
 {name:'Skipstone',kind:'skip',note:'An ink blade skips between three foes.',wait:53,speed:37,r:.231,power:82,guard:19},
 {name:'Grapnel',kind:'grapnel',note:'An anchor draws a group together.',wait:87,speed:27.74,r:.394,power:139,guard:73},
 {name:'Hot rivets',kind:'flare',note:'A close spread heats the pistons on contact.',wait:58,speed:26.31,r:.181,power:36,guard:12,sides:[-2,-1,0,1,2],steer:.191},
 {name:'Kestrel',kind:'lance',note:'Pierce a line. Fire from a leap to lift foes.',wait:72,speed:47.68,r:.282,power:132,guard:47,pierce:4,steer:.812},
 {name:'Pole star',kind:'orbit',note:'Three hits set a constellation around a foe.',wait:61,speed:22.75,r:.281,power:87,guard:17,steer:4.127},
 {name:'Vesper',kind:'vesper',note:'A struck gong grants a short shield and a note.',wait:93,speed:25.39,r:.478,power:103,guard:66}
];
function crewStagShot(q,a,relay=null,mark=null){
 const s=q.stag,foe=mark||crewChoose(q,a,{reach:26,forced:true});
 if(!foe){crewDeny(q,a.slot,'Face a target within 26 m');s.fire=s.loaded=31;return;}
 const i=a.slot,role=crewRole(a),m=CREW_MOUNTED[role],origin=crewPoint(a,.686,2.63,.376);
 s.fire=s.loaded=m.wait;s.cast=q.t;s.arm=role;s.head=crewYaw(a,foe);
 const high=role===5&&!a.ground;
 const cast={at:q.t,role,air:high,relay,landed:0,links:[]};
 for(const side of m.sides||[0]){
    const h={key:'quill',kind:m.kind,power:m.power,guard:m.guard,element:1,lift:high?6.76:0,cast};
    crewShot(q,a,foe,h,{origin,side,steer:m.steer||2.384,speed:m.speed,r:m.r,pierce:m.pierce,life:159});
 }
 crewEvent(q,'saddleShot',origin,{slot:i,role,relay:!!relay});
}
function crewStagSkip(q,a,o,b,cast){
 cast.links.push(o.id);
 if(cast.links.length>=3)return;
 let other=null,nearest=9.26;
 for(const e of q.foes){
    if(e.gone||e.asleep||!e.hp||cast.links.includes(e.id))continue;
    const gap=crewGap(o,e);
    if(gap>=nearest||Math.abs(e.y-o.y)>4.6||!crewSight(q,o,e))continue;
    other=e;nearest=gap;
 }
 if(!other)return;
 const origin={x:b.x,y:b.y,z:b.z};
 const blade=crewShot(q,a,other,{...b.hit,power:b.hit.power*.83,passive:true},
    {origin,steer:5.11,speed:31,r:b.r,life:51});
 for(const id of cast.links)blade.crossed.add(id);
}
function crewStagThrough(q,b,o){
 const heading=b.line??=b.yaw;
 b.pitch=clamp(b.pitch,0,.16);
 let next=null,distance=13;
 for(const e of q.foes){
    if(!e.hp||e.gone||e.asleep||b.crossed.has(e.id))continue;
    const dist=crewGap(o,e);
    if(dist<.04||dist>distance||Math.abs(angDiff(crewYaw(o,e),heading))>.198||
       Math.abs(o.y-e.y)>2.11||!crewSight(q,o,e))continue;
    next=e;distance=dist;
 }
 if(next){
    b.target=next.id;b.steer=5.653;
    b.yaw+=clamp(angDiff(crewYaw(b,next),b.yaw),-.17,.17);
 }
}
function crewStagImpact(q,a,o,b){
 const spell=b.hit.cast,s=q.stag;
 if(!s||!spell)return;
 const role=spell.role;
 // A plunging lance or crescent levels out at the first confirmed
 // contact. Each subsequent hit still needs an unobstructed flight.
 if((role===0||role===5)&&b.pierce>1)crewStagThrough(q,b,o);
 if(role===0)o.cracked=Math.max(o.cracked,61);
 if(role===2)crewStagSkip(q,a,o,b,spell);
 if(spell.landed++)return;
 if(spell.relay)crewDuet(q,a,o,spell.relay);
 else if(s.on&&a===crewLead(q)&&spell.at>=s.call){
    s.link={role,at:q.t,target:o.id};
 }
 if(role===3){
    const p={x:o.x,y:o.y,z:o.z,r:4.91};
    crewPull(q,p,14.7);
    crewEvent(q,'ring',p,{kind:'anchor',slot:3,r:p.r});
 }
 if(role===4||role===5&&spell.air||role===7)crewPips(q,a,1);
 if(role===6&&!q.stars&&o.hp){
    crewPips(q,a,1);
    if(a.pips===3)crewSetChart(q,a,o,o,4.9,424);
 }
 if(role===7)crewShield(q,a,61,125);
}
function crewStagLink(q,a){
 const s=q.stag,l=s?.link;
 return !!(s?.on&&l&&l.role===crewRole(a)&&q.t-l.at<=34&&q.t>=(s.reply||0));
}
function crewStagRelay(q,from,a){
 const s=q.stag;
 const last=crewStagLink(q,from)&&s.link;
 s.link=null;
 if(!last||from.slot!==a.slot)return;
 let foe=crewFind(q,last.target);
 if(!foe||crewGap(foe,a)>26||!crewSight(q,a,foe))foe=crewChoose(q,a,{reach:26,forced:true});
 if(!foe)return;
 s.reply=q.t+182;
 crewStagShot(q,a,{from:crewRole(from),spent:false},foe);
}
