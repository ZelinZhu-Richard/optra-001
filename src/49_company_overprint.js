/* Overprint. A ring of immutable poses at 60 Hz, an adjoining list
   of contacts on the 120 Hz combat clock. Casting takes a shallow
   slice. A second cast never mutates the first, even on a switch.
   The ghosts have no physical feet or combat input of their own. */
function crewTraceDesk(){
 return {poses:Array(181),at:0,blows:[],enemy:null,ally:null,pulses:[],
    recorded:0,blocked:0,returned:0,best:0};
}
function crewTracePose(a,t){
 const u=a.action;
 return {t,slot:a.slot,role:crewRole(a),pips:a.pips,arm:a.arm,x:a.x,y:a.y,z:a.z,yaw:a.yaw,vx:a.vx,vy:a.vy,vz:a.vz,r:a.r,height:a.height,
    stride:a.stride,flight:a.flight,ground:a.ground,glide:a.glide,swim:a.swim,
    hp:1,fade:1,flash:0,fallen:0,blaze:a.blaze,haste:a.haste,aim:a.aim,sail:a.sail,
    climb:a.climb?{...a.climb}:null,travel:a.travel?{...a.travel}:null,
    action:u?{key:u.key,spent:u.spent,age:u.age,num:u.num,prior:u.prior,heading:u.heading,dx:u.dx,dz:u.dz,
       aim:u.aim&&{...u.aim},force:u.force,perfect:u.perfect,readyBow:u.readyBow,retaliate:u.retaliate}:null};
}
function crewTraceContact(q,e){
 const c=q.carbon,d=c.trace,p=c.ledger;
 const defence=e.type==='perfect'||e.type==='parry'||e.type==='cross';
 if(p.won&&defence)c.ink=Math.min(100,c.ink+29+(crewBit(p.won,1)?25:0));
 if(e.type==='mix'&&p.won)c.ink=Math.min(100,c.ink+17);
 if((e.type!=='strike'&&e.type!=='block')||e.passive||e.reaction||e.kind==='overprint')return;
 if(p.won)c.ink=Math.min(100,c.ink+(e.hard?13:e.element?10:7));
 const y=Number.isFinite(e.foot)?e.foot:q.field.floor(e.x,e.z,e.y);
 // A multi-arrow volley or both edges of one pair of knives may
 // touch the same body together. They leave one stronger impression.
 for(let i=d.blows.length-1;i>=0;i--){
    const k=d.blows[i];if(e.t-k.t>5)break;
    if(e.slot!==k.slot||e.role!==k.role||e.foe!==k.foe||crewGap(e,k)>.625)continue;
    k.value+=e.value;k.hard||=e.hard;k.element||=e.element;return;
 }
 d.blows.push({t:e.t,x:e.x,y,z:e.z,value:e.value,role:e.role,slot:e.slot,foe:e.foe,dir:e.dir||0,element:e.element,hard:e.hard});
 d.recorded++;
 if(d.blows.length>48)d.blows.shift();
}
function crewTraceRecord(q){
 const c=q.carbon,d=c.trace;
 if(q.t===1||!(q.t%2)){
    d.poses[d.at]=crewTracePose(crewLead(q),q.t);
    d.at=(d.at+1)%d.poses.length;
 }
 while(d.blows.length&&d.blows[0].t<=q.t-360)d.blows.shift();
 if(c.serial!==q.serial){
    let i=q.events.length;
    while(i>0&&q.events[i-1].id>c.serial)i--;
    for(;i<q.events.length;i++)crewTraceContact(q,q.events[i]);
    c.serial=q.serial;
 }
}
function crewTraceCast(q,source=null){
 const c=q.carbon,d=c.trace,h=crewLead(q),bad=!!source;
 if(!d.blows.length||d[bad?'enemy':'ally'])return false;
 if(!bad&&(!c.ledger.won||c.ink<100||!q.foes.some(o=>o.hp&&!o.home&&!o.asleep&&crewGap(h,o)<38)))return false;
 const raw=bad?d.blows.filter(k=>crewGap(h,k)<=31):d.blows;
 if(!raw.length)return false;
 const first=raw[0],from=Math.max(1,q.t-359,first.t-(bad?66:36));
 const poses=[];
 for(let i=0;i<d.poses.length;i++){
    const p=d.poses[(d.at+i)%d.poses.length];
    if(p&&p.t>=from-1)poses.push(p);
 }
 if(!poses.length)return false;
 const x=bad?h.x-first.x:0,z=bad?h.z-first.z:0;
 const offset=bad?Math.max(-8,Math.min(8,h.y-first.y)):0;
 const start=q.t+(bad?99:2)-(first.t-from);
 const strikes=raw.map(k=>{
    const px=k.x+x,pz=k.z+z;
    const y=bad?Math.max(q.field.floor(px,pz,k.y+offset+1.215),crewWaterline(q,px,pz)):k.y;
    return {...k,x:px,z:pz,y,at:start+k.t-from,r:bad?k.hard?2.54:1.958:k.hard?3.12:2.44};
 });
 const sheet={start,from,poses,strikes,x,z,y:offset,at:0,good:!bad,turned:false,played:0,
    hit:0,source:source?.id||0,post:source?.nest??-1,first:q.t,
    last:Math.max(start+q.t-from,strikes.at(-1).at)+44,id:++q.next};
 if(bad){
    d.enemy=sheet;c.warning=q.t+99;
    crewCarbonAnnounce(q,'steal',source.nest);
 }else{
    d.ally=sheet;c.ink=0;c.ledger.strokes++;c.save=true;
    if(crewBit(c.ledger.won,4)){
       q.rest=0;q.vigor=100;
       for(const a of q.heroes)a.rushWait=0;
    }
    crewCarbonAnnounce(q,'play',strikes.length);
 }
 return sheet;
}
function crewTraceBody(q,b){
 if(!b)return null;
 const m=q.t-b.start,t=b.from+Math.max(0,m),poses=b.poses;
 while(b.at+1<poses.length&&poses[b.at+1].t<=t)b.at++;
 const pose=poses[b.at];
 const fade=ss(b.first-10,b.first+19,q.t)*ss(b.last,b.last-34,q.t);
 return {...pose,x:pose.x+b.x,y:pose.y+b.y,z:pose.z+b.z,fade,flash:0};
}
function crewTraceTurn(q,b,source){
 const c=q.carbon,p=c.ledger,h=crewLead(q);
 b.good=b.turned=true;b.turnedAt=q.t;c.warning=0;
 c.ink=100;p.returns++;c.save=true;
 c.trace.returned++;
 crewEmbossBreak(q,source,h);
 if(crewBit(p.won,6))for(const a of q.heroes)crewEnergy(a,40);
 source.shield=Math.max(0,source.shield-Math.round(source.max*.12));
 source.cracked=Math.max(source.cracked,197);
 crewCrack(q,source,h,source.poise*.63);
 crewCarbonAnnounce(q,'turn',b.post);
}
function crewTraceStrike(q,b,k){
 const c=q.carbon,p=c.ledger,h=crewLead(q);
 const owner=crewFind(q,b.source);
 let centre=k,hit=0;
 if(!b.good){
    if(!owner)return;
    if(crewGap(k,h)<k.r+h.r&&Math.abs(h.y-k.y)<2.918&&crewSight(q,{...k,height:1.57},h)){
       const had=q.stats.parries+q.stats.perfect;
       const power=(k.hard?164:113)*(owner.boss?1.2:1);
       crewHurt(q,h,owner,{kind:'negative',power,dir:k.dir,stun:17,push:6,chain:true});
       if(q.stats.parries+q.stats.perfect>had)crewTraceTurn(q,b,owner);
       else c.trace.blocked++;
    }
 }
 if(b.good){
    const a=crewOwner(q,k),sun=crewBit(p.won,5);
    if(b.turned&&owner)centre=owner;
    else if(crewBit(p.won,2)||b.turned){
       let dist=5.863;
       for(const o of q.foes){
          if(!o.hp||o.gone||o.asleep||Math.abs(o.y-k.y)>3.26)continue;
          const gap=crewGap(k,o);
          if(gap<dist&&crewSight(q,{...k,height:1.71},o)){
             centre=o;dist=gap;
             if(o.id===k.foe)break;
          }
       }
    }
    const force=b.turned?1.468:.778;
    const power=Math.min(588,55+.791*k.value)*force;
    for(const o of q.foes){
       if(!o.hp||o.gone||o.asleep||o.printUntil>=q.t)continue;
       if(crewGap(centre,o)>k.r+o.r||Math.abs(centre.y-o.y)>3.51)continue;
       if(centre!==o&&!crewSight(q,{...centre,height:1.47},o))continue;
       const n=crewDeal(q,a,o,{kind:'overprint',passive:true,element:k.element,
          power:power*(o===centre||o.id===k.foe?1:.672),guard:(sun?2:1)*(k.hard?59:33),
          bypass:sun||b.turned,yaw:k.dir});
       if(n){o.printUntil=q.t+4;hit+=n;}
    }
    if(hit&&!b.hit&&crewBit(p.won,3)){
       for(const a of q.heroes)crewMend(q,a,Math.round(a.max*.16));
    }
    b.hit+=hit;
    c.trace.best=Math.max(c.trace.best,b.hit);
 }
 c.trace.pulses.push({t:q.t,x:centre.x,y:centre.y,z:centre.z,r:k.r,slot:k.slot,
    fromX:k.x,fromY:k.y,fromZ:k.z,good:b.good,turned:b.turned,yaw:k.dir});
 crewEvent(q,'carbon',centre,{slot:k.slot,returned:b.turned,hostile:!b.good,value:hit});
}
function crewTracePlay(q,key){
 const d=q.carbon.trace,b=d[key];
 if(!b)return;
 if(!b.good){
    const source=crewFind(q,b.source);
    if(!source||source.home||crewGap(source,crewLead(q))>39){
       d[key]=null;q.carbon.warning=0;return;
    }
 }
 while(!q.outcome&&b.played<b.strikes.length&&b.strikes[b.played].at<=q.t){
    crewTraceStrike(q,b,b.strikes[b.played++]);
 }
 if(q.t>b.last)d[key]=null;
}
function crewTraceTick(q,source){
 const c=q.carbon,d=c.trace;
 crewTraceRecord(q);
 while(d.pulses.length&&q.t-d.pulses[0].t>78)d.pulses.shift();
 if(crewConsume(q,CREW_KEY.copy)&&!crewTraceCast(q)){
    const msg=!c.ledger.won?'Clear a patrol to learn Overprint':
       d.ally?'Your print is still moving':c.ink<100?'Fill the ink gauge with hits and counters':'Land a hit within three seconds';
    crewDeny(q,q.front,msg);
 }
 if(source&&!d.enemy&&d.blows.length&&c.copyAt<=q.t){
    const g=q.field.nests[source.nest];
    if(g&&!source.open&&!source.stun&&!source.angry&&g.opened&&q.t-g.opened>=(source.boss?246:181)&&
       crewTraceCast(q,source)){
       c.copyAt=q.t+(source.boss?source.second?599:824:1061)-q.level*51;
    }
 }
 crewTracePlay(q,'ally');
 if(!q.outcome)crewTracePlay(q,'enemy');
}
