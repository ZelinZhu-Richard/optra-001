/* Attack plans lock at the last beat of the windup. Geometry is
   evaluated by both the ground ink and the hurt test. No invisible
   second cone can hit a player outside the printed warning. */
const CREW_PLANS={
 chop:{name:'Clip',form:'fan',wind:72,late:30,hit:12,rest:92,reach:2.93,half:1.06,power:114},
 cross:{name:'Shear',form:'fan',wind:53,late:27,hit:15,rest:96,reach:3.32,half:1.57,power:137},
 bite:{name:'Snap',form:'fan',wind:51,late:29,hit:11,rest:86,reach:2.55,half:1.04,power:96},
 pounce:{name:'Leap',form:'line',wind:92,late:37,hit:36,rest:121,reach:9.41,width:1.04,power:149,dash:7.8,jump:1.22},
 lance:{name:'Skewer',form:'line',wind:93,late:27,hit:15,rest:119,reach:5.95,width:.69,power:175},
 sweep:{name:'Scythe',form:'fan',wind:102,late:44,hit:28,rest:105,reach:4.46,half:2.36,power:169,low:true},
 bolt:{name:'Red quill',form:'arrows',wind:104,late:33,hit:1,rest:137,reach:24,width:.25,power:109,shots:1,speed:14.3},
 fan:{name:'Fletching',form:'arrows',wind:113,late:40,hit:1,rest:159,reach:23,width:.267,power:92,shots:3,angle:.29,speed:13.17},
 darts:{name:'Ink spots',form:'arrows',wind:93,late:26,hit:1,rest:114,reach:22,width:.255,power:98,shots:2,angle:.17,speed:11,steer:.41},
 soar:{name:'Gannet',form:'line',wind:88,late:41,hit:39,rest:126,reach:11,width:1.22,power:155,dash:9.81},
 crash:{name:'Postage due',form:'disc',wind:139,late:57,hit:19,rest:176,reach:4.48,power:231,lift:6.17},
 knock:{name:'Shove',form:'fan',wind:74,late:22,hit:18,rest:104,reach:3.43,half:1.26,power:115,push:18},
 gong:{name:'Toll',form:'wave',wind:121,late:48,hit:146,rest:148,reach:19.1,width:.71,power:168,low:true},
 flood:{name:'Blot',form:'pool',wind:108,late:67,hit:17,rest:139,reach:3.91,range:20,power:168},
 repair:{name:'Stitch',form:'support',wind:156,late:89,hit:12,rest:117,reach:9.31,power:0},
 // Harrow. The second phase adds a delayed backhand and crossing fire.
 broad:{name:'Port side',form:'fan',wind:115,late:54,hit:26,rest:111,reach:6.41,half:2.22,power:202},
 hammer:{name:'Nail home',form:'line',wind:87,late:44,hit:35,rest:123,reach:15.54,width:1.82,power:234,dash:11.21},
 recoil:{name:'Starboard',form:'fan',wind:69,late:29,hit:16,rest:112,reach:6.97,half:2.53,power:172},
 salvo:{name:'Broadside',form:'arrows',wind:104,late:42,hit:1,rest:103,reach:29,width:.321,power:146,shots:7,angle:.244,speed:14.34},
 stamp:{name:'The seal',form:'disc',wind:152,late:89,hit:21,rest:149,reach:7.53,power:319,lift:8.41},
 breaker:{name:'Breaker',form:'wave',wind:91,late:61,hit:194,rest:126,reach:24,width:.79,power:190,low:true},
 fall:{name:'Chain shot',form:'pool',wind:135,late:77,hit:19,rest:157,reach:4.91,power:242,range:25,extra:2},
 turning:{name:'Wheelhouse',form:'spokes',wind:133,late:63,hit:114,rest:155,reach:16,width:.64,power:155,rays:4,turn:1.57,low:true}
};
const CREW_FOES={
 dummy:{name:'Training post',hp:12000,r:.56,h:2.11,mass:4,pace:0,poise:0,pattern:[],statue:true},
 snip:{name:'Paper cutter',hp:428,r:.421,h:1.52,mass:1,pace:4.2,poise:93,pattern:['chop','cross','chop']},
 hound:{name:'Blot hound',hp:339,r:.52,h:1.19,mass:.81,pace:5.75,poise:76,pattern:['pounce','bite','bite']},
 lance:{name:'Needle knight',hp:683,r:.485,h:2.05,mass:1.42,pace:3.42,poise:131,pattern:['lance','sweep','lance']},
 quill:{name:'Red feather',hp:383,r:.409,h:1.66,mass:.94,pace:3.68,poise:82,range:11,pattern:['bolt','bolt','fan']},
 kite:{name:'Ink kite',hp:433,r:.49,h:1.27,mass:.9,pace:4.57,poise:82,range:7.5,flying:1.53,pattern:['darts','soar','darts']},
 wall:{name:'Brass guard',hp:972,r:.689,h:2.47,mass:2.22,pace:3.09,poise:185,guard:'front',pattern:['knock','crash','sweep']},
 binder:{name:'Bookbinder',hp:544,r:.456,h:1.94,mass:1.04,pace:3.6,poise:103,range:9.2,pattern:['flood','repair','fan']},
 stamp:{name:'Stamp mill',hp:1428,r:.848,h:2.86,mass:3.56,pace:2.68,poise:232,guard:'shell',pattern:['gong','crash','knock','crash']},
 iro:{name:'Iro',title:'Keeper of the rain',hp:7130,r:.49,h:2.047,mass:3.32,pace:5.59,poise:371,boss:1,
    pattern:['lance','sweep','fan','gong'],second:['broad','hammer','fall','turning']},
 harrow:{name:'Harrow',title:'Marshal of the fleet',hp:8860,r:1.125,h:4.18,mass:7,pace:4.41,poise:482,boss:1,
    pattern:['broad','hammer','salvo','stamp','breaker','broad','fall'],
    second:['hammer','recoil','fall','turning','salvo','broad','recoil','stamp','breaker']}
};
function crewFoe(q,kind,x,z,opts={}){
 const spec=CREW_FOES[kind];if(!spec)throw Error('Unbound actor '+kind);
 const y=Math.max(crewWaterline(q,x,z),crewFloor(q,x,z,opts.ceiling));
 const a=crewBody(++q.next,x,y+(spec.flying||0),z,opts.yaw??Math.PI,spec.r,spec.h,spec.mass);
 const k=opts.scale??1,elite=!!opts.elite,hp=Math.round((opts.hp||spec.hp)*k*(elite?1.56:1));
 Object.assign(a,{kind,hp,max:hp,foe:true,boss:spec.boss||0,statue:!!spec.statue,anchored:!!spec.statue,
    from:{x,y,z},nest:opts.nest??-1,order:opts.order??0,level:k,elite,
    phase:'rest',age:0,wait:opts.wait??Math.floor(26+crewRandom(q)*35),cycle:opts.cycle||0,
    agro:0,aware:opts.aware??false,asleep:!!opts.asleep,plan:null,blocked:0,guard:spec.guard||null,
    tint:0,coat:-1,sealed:0,cracked:0,etched:0,root:0,resolve:0,shield:opts.shield??(elite?153:0),
    open:0,fracture:0,restore:0,poise:spec.poise*(elite?1.25:1),flying:spec.flying||0,
    owner:-1,dying:false,gone:false,pull:null,direction:crewRandom(q)>.5?1:-1,
    last:-1e4,lastYaw:0,second:false,angry:0,steer:0,trapped:0,home:0,camp:opts.camp??0});
 a.initialShield=a.shield;
 q.foes.push(a);return a;
}
function crewPlan(q,a,key){
 const m=CREW_PLANS[key],hero=q.thread?crewThreadMark(q,a):crewLead(q),rage=a.second?.895:1,fast=q.rules.speed;
 const dir=a.yaw;
 const wind=Math.round(m.wind*rage/fast);
 const hold=Math.min(wind-1,Math.round(m.late*rage/fast));
 const p={...m,key,serial:++q.next,id:a.id,wind,hold,age:0,dir,x:a.x,y:a.y,z:a.z,
    mark:{x:hero.x,y:hero.y,z:hero.z},locked:false,spent:false,played:false,
    power:Math.round(m.power*(a.elite?1.22:1)*(a.second?1.13:1)*Math.sqrt(a.level)),
    rest:Math.round(m.rest*rage*q.rules.rest),pitch:0,sign:a.direction};
 if(p.form==='print')p.prints=[];
 a.age=0;a.plan=p;a.phase='wind';a.yaw=dir;
 crewAimFoe(q,a,p);
 crewEvent(q,'tell',a,{foe:a.id,kind:key,span:wind,lean:p.slant?p.sign:0});
 return p;
}
function crewAimFoe(q,a,p){
 const h=q.thread?crewThreadMark(q,a):crewLead(q);
 if(p.prints)crewInkFootprint(p,h);
 if(p.locked)return;
 if(p.form==='staple'&&q.thread)crewNeedlePoints(q,p);
 const rate=a.guard==='front'?.018:a.boss?.037:p.form==='arrows'?.09:.066;
 crewFace(a,a.yaw+clamp(angDiff(crewYaw(a,h),a.yaw),-rate,rate));
 // Side sweeps commit the same angular offset for floor ink and contact.
 p.dir=a.yaw+(p.slant?p.slant*p.sign:0);p.x=a.x;p.z=a.z;p.y=a.y;
 if(p.form==='arrows'){
    const target=crewPoint(a,0,0,Math.max(crewGap(a,h),a.r+1));
    p.mark.x=target.x;p.mark.z=target.z;
 }else{p.mark.x=h.x;p.mark.z=h.z;}
 p.mark.y=Math.max(crewWaterline(q,h.x,h.z),crewFloor(q,h.x,h.z,h.y+.28));
 p.aimY=h.y+h.height*.55;
 if(p.age>=p.wind-p.hold){
    p.locked=true;crewEvent(q,'lock',a,{foe:a.id,kind:p.key,span:p.hold});
 }
}
function crewGate(p,h,relative=p.age-p.wind,margin=h.r){
 const dx=h.x-p.x,dz=h.z-p.z,r=margin;
 const s=Math.sin(p.dir),c=Math.cos(p.dir);
 const side=c*dx-s*dz,fwd=-s*dx-c*dz;
 const d=Math.hypot(dx,dz);
 if(p.form==='rake'||p.form==='shutter'){
    return fwd>-r-.673&&fwd<p.reach+r&&crewRails(p,relative).some(x=>Math.abs(side-x)<p.width+r);
 }
 if(p.form==='beak')return crewJawHits(p,side,fwd,r,relative);
 if(p.form==='staple')return (p.pins||[p.mark]).some(m=>crewGap(h,m)<p.reach+r);
 if(p.form==='shell')return d<p.reach+r&&d>p.safe-r;
 if(p.form==='print'){
    return p.prints.some((x,i)=>{
       const t=crewPrintedStep(p,i,relative);
       return t>=0&&t<p.length&&Math.abs(h.y-x.y)<3.87&&crewGap(h,x)<p.reach+r;
    });
 }
 if(p.form==='disc')return d<p.reach+r;
 if(p.form==='fan'){
    if(d>p.reach+r)return false;
    if(d<r)return true;
    return Math.abs(Math.atan2(side,fwd))<p.half+Math.asin(clamp(r/d,0,1));
 }
 if(p.form==='line'){
    const t=p.dash?ss(0,p.hit-1,relative)*p.dash:0;
    return Math.abs(side)<p.width+r&&fwd>=t-r-.5&&fwd<=t+p.reach-(p.dash||0)+r;
 }
 if(p.form==='pool'){
    const mx=h.x-p.mark.x,mz=h.z-p.mark.z;
    if(Math.hypot(mx,mz)<p.reach+r)return true;
    return p.extra&&Math.hypot(Math.abs(c*mx-s*mz)-p.reach*2.36,-s*mx-c*mz)<p.reach+r;
 }
 if(p.form==='wave')return Math.abs(d-crewRingAt(p,relative))<r+p.width;
 if(p.form==='spokes'){
    const n=TAU/p.rays;
    const turn=crewSpokeAt(p,relative);
    const delta=angDiff(Math.atan2(-dx,-dz),turn);
    return d<p.reach+r&&Math.abs(Math.sin(delta-n*Math.round(delta/n)))*d<r+p.width;
 }
 return false;
}
const crewRingAt=(p,t=p.age-p.wind)=>p.reach*(p.inward?1-sat(t/p.hit):sat(t/p.hit));
const crewSpokeAt=(p,t=p.age-p.wind)=>p.dir+p.sign*p.turn*sat(t/p.hit);
