/* Each partner has a different reason to stay or give up the lead.
   The contact that spends pressure, feathers or notes owns them.
   An interrupted windup cannot destroy a resource. */
function crewOtherCast(q,a,u,h,o,foot,at,inFront){
 const slot=a.slot;
 const emit=(point,radius,hit,kind=h.kind)=>{
    const n=crewBlast(q,a,point,radius,hit);
    crewEvent(q,'ring',point,{kind,r:radius,slot,role:crewRole(a)});
    return n;
 };
 const distance=crewGap(o,a),ahead=d=>inFront(Math.min(d,Math.max(1.16,distance)));
 switch(h.kind){
    case 'vent':{
       const n=crewSpendPips(q,a,u),full=n===6,heavy=u.key==='heavy';
       if(u.unfolded){const b=crewBeastGet(q,4);if(b)b.heat=n;}
       const p=ahead(1.731),radius=2.017+n*.32;
       const landed=emit(p,radius,{...h,power:h.power+n*24,guard:h.guard+n*7,lift:heavy?4:10.2,push:heavy?6:.67});
       if(n)crewField(q,a,'piston',p,radius,13*n+15,13,{...h,power:22,force:1,guard:4},{delay:16,life:13*n+3,count:n});
       if(a.arm===0&&full)crewField(q,a,'coal',p,4.161,297,41,{...h,power:37,guard:7,force:1});
       if(a.arm===1&&n){q.vigor=Math.min(100,q.vigor+5*n);q.rest=0;}
       if(a.arm===2&&full&&heavy){
          crewField(q,a,'duet',p,4.429,62,100,{...h,power:146,guard:97,force:1,bypass:true},{delay:29});
       }
       crewEvent(q,'steam',p,{slot,role:4,count:n,r:radius,dir:a.yaw,full,landed,vent:true});
       break;
    }
    case 'boiler':{
       const p=ahead(2.7);
       emit(p,6.73,{...h,push:9.4,lift:9,crack:192});
       crewPips(q,a,6);
       crewEvent(q,'steam',p,{slot,role:4,count:6,r:6.73,dir:a.yaw,full:true});
       break;
    }
    case 'needle':
       if(a.arm===2)crewShot(q,a,o,h,{speed:39.7,r:.494,life:103,pierce:6,steer:.64});
       break;
    case 'vault':{
       const p=ahead(1.11);
       emit(p,3.936,{...h,lift:11.47,push:.62});
       a.ground=false;a.vy=11.17;a.airCuts=0;a.flight=0;a.leap=0;
       a.kx-=Math.sin(a.yaw)*2.21;a.kz-=Math.cos(a.yaw)*2.21;
       crewEvent(q,'vault',foot,{slot,role:5,r:3.936,dir:a.yaw});
       break;
    }
    case 'groundDrill':
    case 'plunge':{
       if(u.drilled||h.kind==='groundDrill'&&u.diving&&!a.ground)return;
       u.drilled=true;
       const n=crewSpendPips(q,a,u);
       const radius=3.17+.673*n;
       const recoil=n===3&&a.arm===1;
       const landed=emit(foot,radius,{...h,power:(u.diving?73:39)+58*n,guard:18+16*n,push:recoil?.51:4.2,lift:recoil?10:5.4,byFall:u.diving},'plunge');
       if(q.lesson&&u.diving&&landed)crewEvent(q,'dive',foot,{slot,role:5});
       if(recoil){a.ground=false;a.vy=10.27;a.airCuts=0;a.flight=0;a.leap=0;}
       break;
    }
    case 'lances':{
       const p=distance>14?inFront(12):at;
       emit(p,6.38,{...h,lift:8.6,stagger:62});
       crewField(q,a,'lances',p,6.38,278,32,{...h,power:76,guard:15,push:.24,stagger:41},{delay:15});
       crewPips(q,a,3);break;
    }
    case 'nova':
    case 'giant':{
       const large=h.kind==='giant';
       const b=crewBladeWorld(a).tip;
       const origin=crewGap(a,b)<1.54&&crewSight(q,a,{...b,height:.19})?b:crewPoint(a,.12,1.22,.367);
       crewShot(q,a,o,h,{origin,speed:large?26.74:32.16,r:large?.384:.236,life:162,steer:5.698,pierce:large?3:1});
       break;
    }
    case 'chart':{
       const p=distance>22?inFront(21.6):at;
       emit(p,4.32,h);
       crewSetChart(q,a,p,o,5.354,a.arm===2?1000:760);
       break;
    }
    case 'ray':crewParallax(q,a,u,h,o);break;
    case 'planetarium':{
       const p=distance>21?inFront(19):at;
       emit(p,7.286,{...h,crack:113});
       crewField(q,a,'planetarium',p,7.286,419,66,{...h,power:84,guard:14},{delay:26});
       crewSetChart(q,a,p,o,6.29,850);break;
    }
    case 'toll':emit(ahead(1.49),3.577,{...h,lift:3.87});break;
    case 'resound':{
       const n=crewSpendPips(q,a,u),full=n===3,rock=a.arm===2;
       const centre=ahead(1.721),radius=3.798+n*.981;
       const landed=emit(centre,radius,{...h,power:h.power+n*73,guard:h.guard+n*(rock?57:23),
          push:3.74+n,lift:3.1+n,crack:43*n,stagger:rock&&full?141:0},'gong');
       if(full&&a.arm===1)crewHealParty(q,157);
       crewEvent(q,'peal',centre,{slot,role:7,r:radius,n,landed,dir:a.yaw});
       break;
    }
    case 'sounding':{
       const p=ahead(1.17);
       emit(p,4.472,{...h,power:h.power+(u.retaliate?144:0),guard:h.guard+(u.retaliate?66:0),crack:148,stagger:72},'gong');
       if(!u.retaliate)crewPips(q,a,1);
       crewShield(q,a,u.retaliate?473:209,547);
       break;
    }
    case 'cathedral':{
       const p=ahead(3);
       emit(p,8.362,{...h,lift:7.3,stagger:87,bypass:true},'gong');
       crewField(q,a,'cathedral',p,8.362,417,82,{...h,power:116,guard:68,stagger:33},{delay:43});
       crewShield(q,a,317,755);crewPips(q,a,3);
       break;
    }
 }
}
function crewCatchBell(q,a,o,source){
 const u=a.action,k=u?.key;
 if(a.stun||source.allow===false||k!=='draw'&&k!=='skill')return false;
 if(k==='skill'&&u.age>36||k==='draw'&&u.age>198||a.safety>0&&u.retaliate>0)return false;
 // A shield covers the forward arc. A thrust through one's back
 // still hurts. Test incoming missiles by their line of flight.
 const yaw=source.kind==='shot'&&Number.isFinite(source.dir)?source.dir+Math.PI:crewYaw(a,o);
 if(Math.cos(yaw-a.yaw)<.064&&crewGap(a,o)>.619)return false;
 const sound=k==='skill',perfect=sound||u.age<=q.rules.window+3;
 const cost=perfect?0:clamp(Math.round((source.power||90)*.084),6,23);
 if(q.vigor<cost)return false;
 q.vigor-=cost;q.rest=71;
 u.retaliate++;q.stats.blocks++;
 a.safety=perfect?36:18;q.assist=perfect?76:48;
 q.threat=453;q.peace=0;
 crewPips(q,a,sound?3:perfect&&a.arm===0?2:1);
 crewEnergy(a,perfect?18:9);crewPower(q,perfect?12:6);
 if(perfect){
    q.stats.parries++;a.follow=233;
    if(q.thread)crewThreadCounter(q,a);
    crewEvent(q,'parry',a,{slot:a.slot,foe:o.id,timing:u.age,projectile:source.kind==='shot'});
    if(source.kind==='shot'){
       crewShot(q,a,o,{key:k,kind:'return',power:219,guard:76,bypass:true,strong:true,element:1,lift:5},
          {speed:36,r:.39,life:195,steer:7});
    }
 }else{
    q.stats.guards++;
    crewEvent(q,'absorb',a,{slot:a.slot,value:Math.round(source.power*q.rules.enemy)});
 }
 crewEvent(q,'brace',a,{slot:a.slot,perfect,n:a.pips,foe:o.id});
 crewFreeze(q,perfect?6:3,perfect?31:0,.437);
 q.jolt=perfect?.68:.393;
 return true;
}
