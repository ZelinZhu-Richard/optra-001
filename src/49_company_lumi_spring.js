/* A spring can open a route into the ropes for any of the eight.
   The gold interval is measured in simulation beats, so impact stops,
   dodges and the chosen display rate don't consume it. */
function crewLumiPoint(line,h){
 const nodes=line.nodes;
 let j=CREW_CORD-2;
 while(j>0&&nodes[j].y<h)j--;
 const a=nodes[j],b=nodes[j+1],u=sat((a.y-h)/(a.y-b.y||1));
 return {x:lerp(a.x,b.x,u),y:lerp(a.y,b.y,u),z:lerp(a.z,b.z,u),cell:j};
}
function crewLumiAim(q,o,h){
 const line=q.pleat.active.lines[o.bridle-1];
 const p=crewLumiPoint(line,h);
 return {x:p.x,y:p.y,z:p.z,id:o.id,height:0};
}
function crewLumiMark(q,a){
 return crewFind(q,q.focus)||crewChoose(q,a,{free:true,forced:true,reach:39})||q.foes.find(b=>b.hp>0);
}
function crewLumiKey(q,m){
 const a=crewLead(q),s=m.spring;
 if(m.mode!=='play'||a.stun||a.action?.key==='draw'||a.travel||a.climb||crewBusy(a)||m.interval)return null;
 if(s){
    const t=q.t-s.at;
    if(!s.dash&&t>=23&&t<=148&&a.slot===s.slot&&crewFind(q,s.foe)){
       const gold=crewLumiGold(q,m);
       return {key:'sever',label:gold?'Golden cut':'Cut cable',gold,progress:sat(t/148)};
    }
    return null;
 }
 if(!a.ground||q.t<m.again||!crewLumiMark(q,a))return null;
 return {key:'lift',label:'Springfold'};
}
function crewLumiGold(q,m){
 const t=q.t-m.spring.at;
 return t>=64&&t<=[124,112,104][q.level];
}
function crewLumiAimY(q,m,a){
 if(m.spring.dash)return m.spring.dash.height;
 const launch=ss(0,23,q.t-m.spring.at);
 const h=clamp(a.y+1.058,CREW_PLEAT.y+4.588,CREW_PLEAT.y+8.662);
 return lerp(CREW_PLEAT.y+1.937,h,launch);
}
function crewLumiUse(q,m,key){
 const a=crewLead(q);
 if(key==='lift'){
    const o=crewLumiMark(q,a);
    if(!o)return;
    const p=crewLumiAim(q,o,a.y+7.428);
    const yaw=crewYaw(a,p);
    m.spring={at:q.t,slot:a.slot,foe:o.id,i:o.bridle-1,from:{x:a.x,y:a.y,z:a.z},trail:[],yaw};
    m.again=q.t+[419,473,514][q.level];
    q.focus=o.id;a.action=null;a.aim=false;
    a.kx=a.kz=a.vx=a.vz=a.leap=0;a.ground=a.swim=a.glide=false;
    a.vy=18.541;a.yaw=yaw;a.safety=Math.max(47,a.safety);a.airCuts=0;
    crewEvent(q,'lightWing',a,{slot:a.slot,i:o.bridle-1});
 }else if(key==='sever'){
    const s=m.spring;
    if(!s||s.dash)return;
    const gold=crewLumiGold(q,m);
    const height=crewLumiAimY(q,m,a);
    const dest=crewLumiAim(q,crewFind(q,s.foe),height);
    const d=crewGap(a,dest),yaw=d>.87?crewYaw(a,dest):s.yaw;
    s.dash={at:q.t,gold,height,yaw,span:clamp(Math.ceil(16+d*1.097),19,49),
       x:a.x,y:a.y,z:a.z,contact:null};
    a.action=null;a.aim=false;a.sail=0;a.glide=false;
    a.safety=Math.max(a.safety,s.dash.span+32);
    crewClear(q);
    crewEvent(q,'castShears',a,{slot:a.slot,gold,i:s.i});
 }
}
function crewLumiRise(q,m,a){
 const s=m.spring;
 if(!s||s.dash||s.slot!==a.slot||a.ground||a.stun||a.glide)return;
 const o=crewFind(q,s.foe);
 if(!o||a.action&&a.action.key!=='air')return;
 const t=q.t-s.at;
 const p=crewLumiPoint(m.lines[s.i],CREW_PLEAT.y+Math.max(a.y-CREW_PLEAT.y+1,7.7-t*.004));
 const yaw=crewYaw(a,p),norm=crewGap(a,p);
 const speed=clamp((norm-1.177)*120/Math.max(11,68-t),-3.1,39);
 const w=ss(0,14,t+4)*(1-ss(92,144,t));
 a.vx=lerp(a.vx,-Math.sin(yaw)*speed,w);
 a.vz=lerp(a.vz,-Math.cos(yaw)*speed,w);
 if(!a.action&&norm>.75)crewFace(a,yaw,.228);
}
function crewLumiDash(q,m,a){
 const s=m.spring,d=s.dash;
 const t=sat((q.t-d.at+1)/d.span),v=ss(0,1,t);
 const line=m.lines[s.i],p=crewLumiPoint(line,d.height);
 const x=-Math.sin(d.yaw),z=-Math.cos(d.yaw);
 const u=ss(.59,1,t)*2.286;
 a.x=lerp(d.x,p.x,v)+u*x;
 a.z=lerp(d.z,p.z,v)+u*z;
 a.y=lerp(d.y,p.y-1.05,v)+Math.sin(t*Math.PI)*.463;
 a.yaw=d.yaw+TAU*v;a.flight++;a.ground=false;
 a.kx=a.kz=a.vx=a.vy=a.vz=0;
 const o=crewFind(q,s.foe);
 if(!d.contact&&o){
    const before={x:a.ox,y:a.oy+1.05,z:a.oz},after={x:a.x,y:a.y+1.05,z:a.z};
    const hit=crewCordSweep(line,before,before,after,after,.873);
    if(hit){
       d.contact=hit.contact;
       const power=d.gold?472:286;
       crewDeal(q,a,o,crewCordBlow({power,guard:d.gold?89:49,element:1,kind:'sever',key:'air',yaw:d.yaw},hit));
       if(d.gold){m.gold++;m.again-=76;crewFreeze(q,4,29,.54);}
       q.assist=83;
       crewEvent(q,'steelWing',hit.contact,{gold:d.gold,slot:a.slot,i:s.i});
    }
 }
 if(t===1){
    a.vx=x*6.48;a.vz=z*6.48;a.vy=1.17;a.yaw=d.yaw+Math.PI;
    a.airDodge=false;a.airCuts=0;
    m.wake={at:q.t,trail:s.trail,gold:d.gold};
    m.spring=null;
 }
}
function crewLumiTrack(q,m){
 const a=crewLead(q),s=m.spring;
 if(!s)return;
 if(!s.dash&&(!crewFind(q,s.foe)||a.ground||a.stun||a.slot!==s.slot||a.glide||
    a.travel||a.climb||a.action&&a.action.key!=='air'||q.t-s.at>175)){
    m.spring=null;return;
 }
 if(!s.dash&&q.t-s.at===64)crewEvent(q,'wingGold',a,{slot:a.slot});
 s.trail.push({x:a.x,y:a.y+.83,z:a.z});
 if(s.trail.length>37)s.trail.shift();
}
