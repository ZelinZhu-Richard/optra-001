/* Mara's gift. A clean dodge takes the last live strike out of the
   post. A partner switch can mail it back to the attacker once.
   It never spends an ability, writes another copy, or follows a
   courier out of a fight. Only the unlock crosses the sea. */
function crewSpareWrite(q,a,o,h,n){
 if(h.passive||h.fromEcho||h.reaction||h.key==='chorus'||q.stag?.on||o.archiveSeal||
    !(q.port||q.carbon)?.log?.archive?.clears)return;
 const clock=q.spare||(q.spare={last:null,offer:null,live:null,count:0});
 const u=a.action;
 const role=crewRole(a);
 let key=h.key;
 let form=crewFormOf(a,{key});
 if(!form?.strikes?.length){
    key='one';form=crewFormOf(a,{key});
 }
 const at=u?.key===key?u.age:form.strikes[0].at;
 const power=Math.min(372,Math.round(.67*Math.min(h.power*1.65,n)));
 if(clock.last?.time===q.t&&clock.last.power>=power)return;
 clock.last={time:q.t,power:Math.max(34,power),role,slot:a.slot,arm:a.arm,key,at,
    element:!!h.element,guard:Math.min(71,Math.round(.579*(h.guard||0))),pips:a.pips,spent:u?.spent||0};
}
function crewSpareSave(q,a,o){
 const s=q.spare;
 if(!s?.last||q.t-s.last.time>720||q.stag?.on||!o.hp||o.gone||o.archiveSeal)return;
 s.offer={time:q.t,until:q.t+65,foe:o.id,role:crewRole(a),hit:s.last};
 crewEvent(q,'borrow',a,{slot:a.slot});
}
function crewSpareAnswer(q,former,handoff){
 const s=q.spare,o=s.offer;
 if(!o)return;
 s.offer=null;
 if(!handoff||crewRole(former)!==o.role||q.t>=o.until||q.stag?.on)return;
 const foe=crewFind(q,o.foe);
 if(!foe||crewGap(foe,former)>35)return;
 const age=q.t-o.time;
 // On a moving floor, face the same tile through the windup.
 const yaw=crewYaw(former,foe)+(o.hit.slot%2?1:-1)*1.797;
 const rel=foe.archiveGuard?yaw-q.archive.pose.yaw:yaw;
 s.live={hit:o.hit,time:q.t,foe:o.foe,delay:25,life:67,rel,age:0,landed:false,pos:null,place:null};
 crewEvent(q,'borrowed',foe,{slot:o.hit.slot,role:o.hit.role,elapsed:age});
}
function crewSpareTick(q){
 const s=q.spare;
 if(s.offer&&q.t>=s.offer.until)s.offer=null;
 if(s.last&&q.t-s.last.time>720)s.last=null;
 const u=s.live;
 if(!u)return;
 const t=u.age=q.t-u.time;
 if(t>=u.life||q.outcome){s.live=null;return;}
 const o=crewFind(q,u.foe);
 if(!o||o.home||crewGap(crewLead(q),o)>38){
    if(!u.landed)s.live=null;
    return;
 }
 const yaw=u.rel+(o.archiveGuard?q.archive.pose.yaw:0);
 const range=o.r+(u.hit.role===1||u.hit.role===6?3.166:1.079)+.82*ss(23,0,t);
 const x=o.x+Math.sin(yaw)*range,z=o.z+Math.cos(yaw)*range;
 const floor=q.field.floor(x,z,o.y+.87),y=clamp(floor,o.y-.29,o.y+.36);
 u.pos={x,y,z,yaw};u.place={x:o.x,y:o.y+o.height*.562,z:o.z};
 if(t<u.delay||u.landed)return;
 u.landed=true;
 const a=q.roster[u.hit.role];
 const n=crewDeal(q,a,o,{kind:'echo',key:'spare',fromEcho:true,passive:true,element:+u.hit.element,
    yaw,guard:u.hit.guard,power:u.hit.power,contact:u.place});
 if(n>0){s.count++;crewFreeze(q,2);}
}
