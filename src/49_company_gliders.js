/* A sail can answer one attack per take-off. After that the courier
   keeps their usual air combo. A shared recovery time prevents a tag
   or another jump from refreshing the canopy in the middle of a cast. */
function crewGliderCast(q,a){
 if(!crewGliderReady(q,a))return false;
 const i=q.book.pleat.wing;
 const e=q.glider={i,at:q.t,role:crewRole(a),slot:a.slot,span:[0,396,157,546,551][i],
    origin:{x:a.x,y:a.y,z:a.z,yaw:a.yaw,height:a.height},yaw:a.yaw,beat:0};
 q.gliderUsed=true;q.gliderStart=q.t;q.gliderNext=q.t+CREW_GLIDERS[i].cool;
 q.gliderHold=!!(q.controls.held&CREW_KEY.cut);
 a.safety=Math.max(a.safety,26);
 if(i===1){
    const d=crewPoint(a,0,.13,3.572),p=crewClearCast(q,a,d);
    Object.assign(e,p,{r:6.17,height:1.41});
    // The column begins at the letter even above a long drop.
    e.base=Math.max(e.y,a.y-.374);a.vy=Math.max(11.346,a.vy);
    q.vigor=Math.min(100,q.vigor+13);
 }else if(i===2){
    const target=crewFind(q,q.focus)||crewChoose(q,a,{forced:true,reach:29});
    const o=target&&crewGap(a,target)<31&&crewSight(q,a,target)?target:null;
    e.yaw=o?crewYaw(a,o):a.yaw;
    const p=o?{x:o.x,y:o.y+o.height*.519,z:o.z}:crewPoint(a,0,-.66,14.67);
    if(!o)p.y=Math.max(p.y,crewFloor(q,p.x,p.z,a.y+.621)+.81);
    e.aim=p;e.lock=o?.id||0;
    e.trace=crewGap(p,a);
    e.flight=clamp(Math.round(3*crewGap(a,p)+17),41,85);
    e.span=e.flight+49;
    e.blades=[-1,1].map(side=>{
       const point=crewPoint(e.origin,side*1.379,a.height*.997,.479);
       return {side,point,trail:[point],contacts:new Set(),stopped:false};
    });
 }else if(i===3){
    const soil=crewOnSoil(q,a);
    Object.assign(e,soil,{r:8.12,height:1.161,petals:4});
    e.delay=clamp(Math.round((a.y-soil.y)*5),20,141);
    e.span=e.delay+477;
 }else if(i===4){
    e.marks=[];e.left=3;
 }
 crewEvent(q,'sailCast',a,{i,slot:a.slot});
 return true;
}

function crewPetrelLift(q,a,e){
 const gap=crewGap(a,e);
 if(gap>e.r+1||a.y<e.y-.446||a.y>e.base+17||!crewSight(q,e,a))return 0;
 return ss(e.r+1,.47,gap)*ss(e.base+17,e.base+8,a.y)*ss(e.span,e.span-87,q.t-e.at)*13.4;
}
function crewPetrelBeat(q,e,owner,t){
 crewPull(q,e,.571*ss(e.span,e.span-117,t));
 if(t%93||t>333)return;
 crewBlast(q,owner,e,e.r,{kind:'gust',key:'sail',power:62,guard:21,element:!t,passive:true,
    lift:t?3.6:6.62,push:0});
 crewEvent(q,'sailPulse',e,{i:e.i,beat:e.beat++,slot:e.slot});
}

function crewScissors(q,e,owner,t){
 if(t>e.flight+21)return;
 const u=t/e.flight,back=1-u;
 const W=Math.min(4.76,1.447+e.trace*.33),target=e.aim;
 const timing=Math.sin(Math.PI*u);
 for(const b of e.blades){
    if(b.stopped)continue;
    const prev=b.point,from=b.trail[0];
    const center={x:lerp(from.x,target.x,u),z:lerp(from.z,target.z,u),
       y:lerp(from.y,target.y,sat(u))+.779*timing*back,yaw:e.yaw};
    const p=crewPoint(center,b.side*W*timing,.311*b.side*timing,0);
    const clip=q.field.clip?.(prev,p,.087)??1;
    if(clip<1){
       p.x=lerp(prev.x,p.x,clip);p.y=lerp(prev.y,p.y,clip);p.z=lerp(prev.z,p.z,clip);
       b.stopped=true;
    }
    b.point=p;b.trail.push(p);
    if(b.trail.length>e.flight+23)b.trail.splice(1,1);
    for(const enemy of q.foes){
       if(b.contacts.has(enemy.id)||!enemy.hp||enemy.asleep||enemy.gone||crewGap(p,enemy)>3.91+enemy.r)continue;
       const hit={};
       const d=crewCordDistance(prev.x,prev.y,prev.z,p.x,p.y,p.z,enemy.x,enemy.y+enemy.r,enemy.z,
          enemy.x,enemy.y+Math.max(enemy.r,enemy.height-enemy.r),enemy.z,hit);
       if(d>(enemy.r+1.393)**2||q.field.clip&&q.field.clip(p,hit,.042)<1)continue;
       const both=e.blades.some(v=>v.contacts.has(enemy.id));
       const damage=crewDeal(q,owner,enemy,{kind:'claw',key:'sail',power:both?244:152,guard:both?154:31,
          passive:true,strong:both,lift:both?5.593:0,element:both,contact:hit,bypass:both});
       if(damage)b.contacts.add(enemy.id);
       if(damage&&both)crewEvent(q,'sailCross',enemy,{slot:owner.slot,i:e.i});
    }
 }
}
function crewRainGarden(q,e,owner,t){
 if(t<e.delay||e.beat>=e.petals||(t-e.delay)%114)return;
 crewBlast(q,owner,e,e.r,{kind:'lily',key:'sail',power:74,guard:27,passive:true,
    element:!e.beat,stagger:37});
 const a=crewLead(q);
 const watered=crewGap(a,e)<e.r&&Math.abs(a.y-e.y)<12&&crewSight(q,e,a);
 if(watered)crewHealParty(q,43);
 crewEvent(q,'sailPulse',e,{i:e.i,beat:e.beat++,slot:e.slot,watered});
}

// Store damage, the attacking courier and the original point of
// contact. Echoes have no recursive hits and cannot cross a wall.
function crewMothWrite(q,a,o,h,n){
 const e=q.glider;
 if(!e.left||q.t-e.at>=469||!n||!o.hp||h.passive||h.reaction||h.kind==='echo')return;
 const start={x:o.x,y:o.y,z:o.z,height:o.height};
 e.marks.push({id:o.id,role:crewRole(a),slot:a.slot,start,at:q.t,power:clamp(Math.round(n*.57),52,176),hit:false});
 crewEvent(q,'sailWind',o,{i:4,slot:a.slot,beat:3-e.left});
 e.left--;
}
function crewMothEcho(q,e){
 for(const m of e.marks){
    if(m.hit||q.t-m.at<79)continue;
    m.hit=true;
    const o=crewFind(q,m.id);
    if(!o||crewGap(o,m.start)>14||!crewSight(q,m.start,o))continue;
    const a=crewLead(q),swap=crewRole(a)!==m.role;
    const n=crewDeal(q,a,o,{kind:'echo',key:'sail',passive:true,power:m.power*(swap?2:1),
       guard:swap?57:26,strong:swap,element:swap});
    if(n){
       m.swap=swap;m.end={x:o.x,y:o.y+o.height*.673,z:o.z};
       crewEvent(q,'sailEcho',o,{i:4,slot:a.slot,swap});
    }
 }
}
function crewGliderStep(q){
 const a=crewLead(q),e=q.glider;
 if(a.ground&&!a.swim)q.gliderUsed=false;
 if(!(q.controls.held&CREW_KEY.cut))q.gliderHold=false;
 if(!e)return;
 const t=q.t-e.at,owner=crewOwner(q,e);
 if(t>=e.span||!crewGliderAccess(q)){q.glider=null;return;}
 if(e.i===1)crewPetrelBeat(q,e,owner,t);
 if(e.i===2)crewScissors(q,e,owner,t);
 if(e.i===3)crewRainGarden(q,e,owner,t);
 if(e.i===4)crewMothEcho(q,e);
}
