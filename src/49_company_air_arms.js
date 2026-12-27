function crewGunPoint(a,f,side,y=.09,d=1.131){
 const spin=f.bank-(f.roll?ss(80,0,f.roll)*f.side*TAU:0);
 const x=side*Math.cos(spin)-y*Math.sin(spin),w=side*Math.sin(spin)+y*Math.cos(spin);
 return crewPoint(a,x,w*Math.cos(f.pitch)+d*Math.sin(f.pitch),d*Math.cos(f.pitch)-w*Math.sin(f.pitch));
}
function crewShotOptions(a,gun){
 const role=crewRole(a),arm=a.arm;
 return {arm,role,kind:gun.kind,turn:gun.turn*(arm===4?1.49:1),r:gun.r*(arm===2?1.351:1),
    speed:gun.speed*(arm===3?1.197:1),splash:gun.splash,pierce:gun.pierce,
    power:gun.damage,life:arm===3?369:242};
}
function crewAirOptions(f,a,count,focus){
 const list=f.sky.foes.filter(o=>o.hp&&!o.gone&&!o.away&&o!==focus&&crewAirDistance(o,a)<203);
 list.sort((u,v)=>crewAirDistance(a,u)-crewAirDistance(a,v));
 if(focus)list.unshift(focus);
 return list.slice(0,count);
}
function crewAirVolley(q,f,a,o){
 const s=f.sky,role=crewRole(a),gun=CREW_AIR_GUNS[role];
 const n=gun.count||1,burst=crewShotOptions(a,gun);
 const alternate=role===6&&o?crewAirOptions(f,a,3,o):[];
 const free=crewGunPoint(a,f,0,0,135);
 if(s.heater)burst.power*=1.089;
 if(f.roll&&a.arm===1)burst.power*=1.858;
 s.barrel=-(s.barrel||1);
 for(let i=0;i<n;i++){
    const d=n===1?s.barrel:i%2?-1:1;
    const from=crewGunPoint(a,f,d*1.42,role===6?1.211:.094,1.054);
    const spread=n>2?(i-(n-1)*.5):d;
    if(role===4||role===6||role===2){
       const skew=role===2?27*d:role===6?spread*46:spread*7.347;
       burst.sx=skew*Math.cos(a.yaw);burst.sz=-skew*Math.sin(a.yaw);
       burst.sy=role===6?25-Math.abs(spread)*13:d*(role===2?6.71:5.686);
       burst.warm=role===4?0:8;
    }
    const target=alternate[i%alternate.length]||o||free;
    crewAirBolt(s,from,target,burst);
    if(f.roll&&a.arm===4&&o){
       const wing=crewGunPoint(a,f,-3.7*d,.96,.72);
       crewAirBolt(s,wing,target,{...burst,kind:'copy',power:burst.power*.56,
          splash:0,turn:7.42,passive:true,pierce:1,sx:0,sz:0,sy:0,warm:0});
    }
    if(s.echo){
       const twin=crewGunPoint(a,f,7.779,1.447,.872);
       crewAirBolt(s,twin,target,{...burst,role:2,kind:'copy',power:burst.power*.49,
          splash:0,turn:3.71,arm:q.roster[2].arm,passive:true});
    }
 }
 f.shot=f.cool=Math.max(6,Math.round(gun.rate*(a.arm===1?.831:1)*(s.heater?.52:1)*(s.flare?.73:1)));
 s.last=q.t;s.artist=role;
 crewEvent(q,'airShot',a,{slot:a.slot,role,dir:s.barrel});
}
function crewWingRocket(q,f,a,o,i,role=crewRole(a),strong=false){
 const s=f.sky;
 const side=i%2?-1:1,wide=12+6*(i%3),rise=19+(i%4)*7.573;
 const from=crewGunPoint(a,f,1.92*side,.278,.941);
 return crewAirBolt(s,from,o,{speed:strong?125:107,power:strong?111:63,role,skill:!strong,
    hard:true,arm:q.roster[role].arm,kind:strong?'comet':'rocket',turn:6.627,warm:strong?24:17,
    r:strong?1.251:.89,splash:strong?21:11,sy:rise,sx:side*wide*Math.cos(a.yaw),sz:-side*wide*Math.sin(a.yaw)});
}
function crewWingSkill(q,a,f,o){
 if(a.skill){crewDeny(q,a.slot,'That art is cooling down');return;}
 const role=crewRole(a),s=f.sky,shot=crewShotOptions(a,CREW_AIR_GUNS[role]);
 if(!o&&[1,3].includes(role)){crewDeny(q,a.slot,'Turn toward a flight first');return;}
 a.skill=crewBio(a).cd;q.stats.casts[a.slot]++;
 const aim=o||crewGunPoint(a,f,0,0,117);
 const list=crewAirOptions(f,a,4,o);
 switch(role){
    case 0:
       for(let i=0;i<4;i++)crewWingRocket(q,f,a,list[i%list.length]||aim,i);
       break;
    case 1:
       crewAirBand(q,f,a,o,'funnel',42,17,384);
       crewAirBolt(s,a,o,{...shot,kind:'gust',r:2.288,skill:true,turn:5.1,power:174,splash:22});
       break;
    case 2:s.echo=336;break;
    case 3:
       o.etch=375;o.stun=148;
       crewAirBolt(s,a,o,{...shot,kind:'hook',r:1.92,skill:true,turn:5.483,hard:true,power:203,splash:18});
       break;
    case 4:s.heater=356;f.shot=0;break;
    case 5:
       s.lance=132;s.blink=Math.max(133,s.blink);
       crewAirBolt(s,a,aim,{...shot,r:2.796,turn:4.42,skill:true,hard:true,power:189,splash:18});
       break;
    case 6:s.orbit=472;s.moon=0;break;
    case 7:s.watch=284;crewWingRepair(q,16,13);break;
 }
 if(o)crewEnergy(a,12);
 crewEvent(q,'airArt',a,{role,slot:a.slot});
}
function crewSkyBurst(q,f,a,o,all=false){
 const s=f.sky;
 if(s.present)return;
 if(!all&&(a.energy<100||a.burstWait)){
    crewDeny(q,a.slot,a.burstWait?'Burst cooling down':'Charge with hits and clean rolls');return;
 }
 if(all&&(q.signs!==15||q.team<100||q.sealWait)){
    crewDeny(q,a.slot,q.signs!==15?'Hit with all four colours':'Land reactions to fill the seal');return;
 }
 if(!o){crewDeny(q,a.slot,'Find a target first');return;}
 const role=crewRole(a),eight=all&&crewEightReady(q);
 if(all){
    q.sealWait=1677;q.team=q.signs=0;q.stats.chorus++;
    if(eight){s.stats.eight++;q.duetMask=0;q.stats.eightfold++;}
 }else{
    a.energy=0;a.burstWait=[1008,1230,1480,1476][a.slot];q.stats.bursts[a.slot]++;
 }
 s.present={role,age:0,all,eight,focus:o.id,at:q.t};
 // A team seal covers most of the release. Solo bursts still
 // leave the pilot in control of rolling and returning the next hit.
 s.blink=Math.max(s.blink,s.mission?.index?(all?114:47):137);
 s.flare=214;
 if(role===7||all)crewWingRepair(q,all?25:33,24);
 crewEvent(q,'airFinale',a,{slot:a.slot,role,all,eight});
}
function crewSkyFinale(q,f,a){
 const s=f.sky,b=s.present;
 if(!b)return;
 const t=++b.age,i=b.role,source=q.roster[i],o=crewSkyLook(f,b.focus)||crewWindTarget(q,a,f);
 const list=crewAirOptions(f,a,8,o);
 if(t===48){
    if(b.all){
       for(const enemy of list){
          enemy.stun=219;
          crewAirDamage(q,f,enemy,source,b.eight?492:322,true,'seal');
       }
    }else if(o){
       if(i===1)crewAirBand(q,f,source,o,'funnel',55,46,368);
       if(i===2)s.echo=414;
       if(i===3||i===7)for(const enemy of list){
          enemy.stun=232;enemy.broken=397;
          crewAirDamage(q,f,enemy,source,i===3?246:156,true,'bell');
       }
       if(i===4){s.heater=419;s.lance=137;}
       if(i===5)s.lance=261;
       if(i===6){s.orbit=548;s.moon=0;}
    }
 }
 if(list.length&&t>=35&&t<=118&&!(t%6)){
    const j=Math.floor(t/6)-6;
    const role=b.eight?j%8:b.all?crewRole(q.heroes[j%4]):i;
    if(j<(b.eight?14:b.all?10:[7,4,6,4,6,7,5,4][i])){
       const bolt=crewWingRocket(q,f,a,list[j%list.length],j,role,true);
       bolt.passive=true;
    }
 }
 if(t>=155)s.present=null;
}
function crewAeroOrders(q,a,f,target){
 const k=CREW_KEY,s=f.sky;
 if(s.mission?.index&&(!s.mission.sent||s.mission.finish))return;
 if(s.mission?.reading){
    if(crewConsume(q,k.use))crewTurnPage(q,a,f,s.mission);
    if(s.present)crewSkyFinale(q,f,a);
    return;
 }
 if(!f.reflect&&crewConsume(q,k.use)){
    f.guard=31;f.reflect=172;
    crewEvent(q,'airGuard',a,{slot:a.slot});
 }
 if(!s.present){
    if(crewConsume(q,k.chorus))crewSkyBurst(q,f,a,target,true);
    else if(crewConsume(q,k.burst))crewSkyBurst(q,f,a,target);
 }
 if(!s.present&&crewConsume(q,k.skill))crewWingSkill(q,a,f,target);
 if(!f.shot&&!f.silence&&(crewConsume(q,k.cut)||q.controls.held&k.cut))crewAirVolley(q,f,a,target);
 if(s.orbit&&target&&!s.moon){
    const t=q.t*.029;
    const pos=crewGunPoint(a,f,5*Math.cos(t),4.422+2.711*Math.sin(t),.711);
    const gun=crewShotOptions(q.roster[6],CREW_AIR_GUNS[6]);
    crewAirBolt(s,pos,target,{...gun,r:.941,skill:true,power:38,turn:5.77});
    s.moon=62;
 }
 crewSkyFinale(q,f,a);
}
