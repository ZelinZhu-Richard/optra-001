/* Guild stamps. Any counter with the same trade has the same mark.
   Two may be worn in Bellwater. One clock per stamp, even when stored
   in the atlas. A reload or a change of courier never pays twice. */
const CREW_STAMPS=[
 {type:'bread',name:'Last Crust',shop:'Baker',time:36,hue:0xffae55,
    line:'When a hit leaves a courier below half health, heal 24% of their maximum.'},
 {type:'fruit',name:'Seville',shop:'Greengrocer',time:9,hue:0xff692d,
    line:'A perfect dodge gives every living courier 18 burst energy.'},
 {type:'flowers',name:'Sea Pink',shop:'Florist',time:5,hue:0xeb71c2,
    line:'An elemental reaction heals 6% of each living courier’s maximum health.'},
 {type:'books',name:'Third Edition',shop:'Bookseller',time:24,hue:0xb599fc,
    line:'Use three different couriers’ skills within 12 seconds to reset all skill cooldowns.'},
 {type:'maps',name:'North Star',shop:'Chart maker',time:6,hue:0x59d3fa,
    line:'A timed switch sends two homing stars after a nearby enemy.'},
 {type:'iron',name:'Rivet',shop:'Ironmonger',time:8,hue:0xffd679,
    line:'Parry or deflect with a switch to raise a shield worth 440 health for 6 seconds.'},
 {type:'kites',name:'Crosswind',shop:'Kite maker',time:6,hue:0x61ffd4,
    line:'Landing an aerial hit sends a gust through nearby enemies, lifting light targets.'},
 {type:'fish',name:'Silver Shoal',shop:'Fishmonger',time:7,hue:0x68a2ff,
    line:'A perfectly charged heavy attack calls three darting fish to batter enemy guards.'}
];
function crewStampRead(raw){
 const album=crewNat(raw?.album,255);
 let worn=crewNat(raw?.worn,255)&album;
 while(crewCountBits(worn)>2)worn&=worn-1;
 const cooling=crewArray(raw?.cooling,8,(n,i)=>crewBit(album,i)?crewNat(n,CREW_STAMPS[i].time*120):0);
 return {album,worn,cooling};
}
function crewStampDesk(){
 return {serial:0,edition:0,deadline:0,strikes:[],last:0};
}
function crewWearStamp(q,i){
 const c=q.port||q.carbon,p=c.log,bit=1<<i;
 if(!CREW_STAMPS[i]||!(p.album&bit)||q.outcome||c.threat||c.reward)return false;
 if(p.worn&bit)p.worn&=~bit;
 else if(crewCountBits(p.worn)<2)p.worn|=bit;
 else return false;
 c.presses.edition=0;c.presses.deadline=0;
 c.save=true;
 return true;
}
function crewCollectStamp(q,s){
 const p=q.port.log,i=s.stamp,bit=1<<i;
 q.port.counter=s.id;
 if(!(p.album&bit)){
    p.album|=bit;
    if(crewCountBits(p.worn)<2)p.worn|=bit;
 }
 if(p.path===i+9)p.path=crewNextJob(p);
 crewPortTalk(q,'stamp',i);
}
function crewNearestShop(q,i){
 let best=Infinity,found=null;
 const h=crewLead(q);
 for(const s of q.field.stalls){
    if(s.stamp!==i)continue;
    const d=crewGap(s.desk,h)+Math.abs(s.y-h.y)*.467;
    if(d<best){found=s;best=d;}
 }
 return found;
}
function crewCounterAt(f,a){
 if(!a.ground||a.swim)return null;
 for(const s of f.stalls){
    if(Math.abs(s.y-a.y)>1.67||crewGap(s.desk,a)>3.568)continue;
    const dx=a.x-s.x,dz=a.z-s.z;
    const r=dx*Math.cos(s.yaw)-dz*Math.sin(s.yaw);
    const d=dx*Math.sin(s.yaw)+dz*Math.cos(s.yaw);
    if(Math.abs(r)<s.w*.5+.21&&d>=1.62&&d<5.384)return s;
 }
 return null;
}
function crewStampTarget(q,a){
 const b=crewTarget(q,a,'tag');
 if(b&&crewGap(b,a)<24&&crewSight(q,a,b))return b;
 let nearest=23.9,o=null;
 for(const g of q.foes){
    if(g.gone||g.asleep||!g.hp)continue;
    const d=crewGap(g,a);
    if(d<nearest&&crewSight(q,a,g)){o=g;nearest=d;}
 }
 return o;
}
function crewStampShots(q,a,i){
 const target=crewStampTarget(q,a);
 if(!target)return false;
 const fish=i===7;
 const p={...a,yaw:crewYaw(a,target)};
 for(const side of fish?[-1,0,1]:[-1,1]){
    const at=crewPoint(p,side*.584,side?a.height*.949:a.height*1.287,.273);
    crewShot(q,a,target,{kind:fish?'shoal':'star',power:fish?61:93,guard:fish?73:23,passive:true},
       {speed:fish?19.3:26.3,r:fish?.208:.253,origin:at,life:231,steer:8.981,side,offset:side*.22});
 }
 return true;
}
function crewStampAction(q,i,e){
 const a=q.heroes[e.slot],c=(q.port||q.carbon).presses;
 if(!a?.hp)return false;
 if(i===0){
    if(e.type!=='hurt'||a.hp>=a.max*.5)return false;
    crewMend(q,a,Math.round(a.max*.24));
 }else if(i===1){
    if(e.type!=='perfect')return false;
    for(const h of q.heroes)crewEnergy(h,18);
 }else if(i===2){
    if(e.type!=='mix')return false;
    let amount=0;
    for(const h of q.heroes)amount+=crewMend(q,h,h.max*.06,true);
    if(!amount)return false;
    crewEvent(q,'mend',crewLead(q),{slot:a.slot,value:amount,all:true});
 }else if(i===3){
    if(e.type!=='skill')return false;
    if(!c.edition||q.t>c.deadline){c.edition=0;c.deadline=q.t+1440;}
    c.edition|=1<<a.slot;
    if(crewCountBits(c.edition)<3)return false;
    for(const h of q.heroes)h.skill=0;
    c.edition=0;
 }else if(i===4){
    if(e.type!=='tag'||!e.timed||e.rescue||!crewStampShots(q,a,i))return false;
 }else if(i===5){
    if(e.type!=='parry'&&e.type!=='cross')return false;
    crewShield(q,a,440,720);
 }else if(i===6){
    if((e.type!=='strike'&&e.type!=='block')||!e.airborne||e.passive)return false;
    crewBlast(q,a,e,4.38,{kind:'whorl',power:117,guard:65,lift:8,push:3,passive:true});
 }else if(i===7){
    if(e.type!=='swing'||e.key!=='heavy'||e.power<=1.45||!crewStampShots(q,a,i))return false;
 }else return false;
 const bit=CREW_STAMPS[i];
 (q.port||q.carbon).log.cooling[i]=bit.time*120;
 const origin=i===6?e:a;
 crewEvent(q,'postmark',origin,{slot:a.slot,index:i});
 c.strikes.push({x:origin.x,y:origin.y,z:origin.z,t:q.t,i,slot:a.slot});
 return true;
}
function crewStampsTick(q){
 const camp=q.port||q.carbon,p=camp.log,c=camp.presses;
 for(let i=0;i<8;i++)if(p.cooling[i]>0)p.cooling[i]--;
 while(c.strikes.length&&q.t-c.strikes[0].t>132)c.strikes.shift();
 if(q.outcome||!p.worn){c.serial=q.serial;return;}
 if(c.edition&&q.t>c.deadline)c.edition=0;
 if(c.serial===q.serial)return;
 // A stamp may itself create damage and stagger events. Handle only
 // the original batch, in order, even across a clipped event buffer.
 const fresh=[];
 for(let j=q.events.length-1;j>=0&&q.events[j].id>c.serial;j--)fresh.push(q.events[j]);
 for(let j=fresh.length-1;j>=0;j--){
    const e=fresh[j];
    for(let i=0;i<8;i++)if((p.worn&1<<i)&&!p.cooling[i])crewStampAction(q,i,e);
 }
 c.serial=q.serial;
}
