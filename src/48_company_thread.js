/* Needle Point, the night of the flood. The two couriers raise two
   kites from the teaching reel, three from each windlass and two from
   each of the six eyes in the Tailorbird's wings. */
const crewThreadInfo=()=>({type:'thread',id:0,title:'The Red Thread',seed:4920178,forecast:[.783,.346,6.311],
   line:'Twenty people on a chimney. My brother tied the first loop. I had the rest of the night to get them home.',
   note:'Attack together. Stretch the red thread through a knot to break its guard.'});
function crewThreadStart(q,opt){
 q.field.loom=true;
 const other=opt.second??(q.front^1);
 const t=crewThreadJoin(q,other,opt.person);
 if(!t)throw Error('A thread needs two different ends');
 t.tutor=true;t.lifted=0;t.goal=20;t.bird=null;t.tails=[];t.wardens=[];
 t.mode='lesson';t.landed=0;t.frays=0;t.paired=0;t.lastKite=0;t.flights=[];
 t.stageAt=0;t.reserve=opt.reserve||0;t.hints=0;
 q.wave=0;
 for(const a of q.heroes)a.energy=62;
 for(const a of q.roster)a.atk=!t.person&&crewThreadSeat(q,a.slot)===1?.647:1;
 // An arm's length from the first lock. Even a newcomer can get
 // contact by holding the regular attack button from the start.
 const post=crewFoe(q,'stamp',0,3.02,{hp:295,aware:true,yaw:Math.PI});
 post.anchored=true;post.tutor=true;post.guard=null;post.spool=crewThreadSpool(post,1,2);
 t.wardens.push(post);
 return q;
}
function crewThreadSpool(o,n,seats){
 return {left:n,total:n,seats,strength:o.max/n,freedAt:-1,unbound:false,winch:0,unravel:0};
}
function crewThreadWindlasses(q){
 const t=q.thread;
 q.wave=1;t.mode='spindles';t.tutor=false;t.wardens.length=0;
 for(const side of [-1,1]){
    const h=[1448,2460,3690][q.level];
    const o=crewFoe(q,'stamp',side*7.611,-2.146,{hp:h,aware:true,wait:128+side*46,yaw:side<0?3.522:2.82});
    o.guard=null;o.spool=crewThreadSpool(o,1,3);o.level=.941;o.weight=9.7;
    t.wardens.push(o);
 }
 const adds=q.level===0?['hound']:q.level===1?['snip','quill']:['snip','quill','lance'];
 for(let i=0;i<adds.length;i++)
   crewFoe(q,adds[i],(i-.5)*8,-6-i*2.535,{aware:true,wait:145+i*61,scale:[1.266,2,2.226][q.level]});
 crewEvent(q,'windlass',crewLead(q));
}
function crewThreadTailor(q){
 const t=q.thread;
 q.wave=2;t.mode='bird';t.wardens.length=0;
 const hp=[14640,28380,39360][q.level];
 const o=crewFoe(q,'tailor',0,-13.638,{hp,aware:true,wait:110});
 t.bird=o;t.wardens.push(o);o.level=[1,1.16,1.39][q.level];
 o.spool=crewThreadSpool(o,6,2);
 t.stageAt=q.t;crewTailorFly(q,o,true);
 crewEvent(q,'tailor',o,{foe:o.id});
}
function crewThreadSnip(q,o,both){
 const s=o.spool;
 if(o.sail||o.safety||s.left<=0)return;
 // A thread crossing removes the mechanical catch. Normal blows
 // unwind the exposed spool. The amount already wound stays wound.
 if(!s.unbound){
    s.unbound=true;s.freedAt=q.t;
    s.lockSpan=s.winch=[649,491,415][q.level]+(both?120:0);
    o.fracture=o.poise;
    crewCrack(q,o,crewLead(q),1);
    o.open=o.stun=o.boss?[229,161,108][q.level]:159;
    o.root=0;o.plan=null;o.age=0;o.shield=0;
    o.vx=o.vz=0;
    crewEvent(q,'unbound',o,{foe:o.id,span:s.winch});
 }
}
function crewThreadWound(q,o,n){
 const s=o.spool,unit=s.strength;
 const floor=Math.round(unit*(s.left-1));
 if(s.unbound)return Math.max(0,Math.min(o.hp-floor,n));
 const limit=unit*(o.tutor?1:.555);
 return Math.max(0,Math.min(o.hp-floor-Math.floor(limit),Math.ceil(n*.161)));
}
function crewThreadUnwind(q,o){
 const t=q.thread,s=o.spool;
 if(!s.unbound||s.left<1||o.hp>Math.round(s.strength*(s.left-1)))return;
 s.unbound=false;s.winch=0;s.left--;s.unravel=q.t;
 const old=t.lifted;
 t.lifted+=s.seats;t.lastKite=q.t;
 for(let i=0;i<s.seats;i++){
    t.tails.push({index:old+i,at:q.t+i*32,x:o.x,y:o.y+o.height*.48,z:o.z});
 }
 crewEvent(q,'kites',o,{count:t.lifted,from:old,foe:o.id});
 q.climate.rain=.395*(1-t.lifted/20);
 for(const a of q.heroes){crewEnergy(a,11);crewMend(q,a,a.max*[.092,.049,.009][q.level],true);}
 if(!s.left)return;
 o.open=o.stun=o.root=o.flash=o.fracture=0;
 if(s.left===3){o.second=true;o.cycle=0;}
 crewTailorFly(q,o);
}
function crewThreadAdvance(q){
 const t=q.thread,b=t.bird;
 if(t.waves?.length)crewTailorStorm(q);
 for(const o of t.wardens){
    const s=o.spool;
    if(s.winch>0&&!--s.winch){
       s.unbound=false;crewEvent(q,'wound',o,{foe:o.id});
    }
 }
 const dawn=ss(0,20,t.lifted);
 q.climate.night=lerp(q.climate.night,.783-.706*dawn,.0073);
 q.climate.sun=.568+.28*dawn;
 if(t.lifted===t.goal){
    q.outcome='won';crewClear(q);crewClear(t.other);
    crewEvent(q,'win',crewLead(q));return;
 }
 if(b)return;
 if(!t.landed&&t.wardens.every(o=>o.hp<=0)){
    t.landed=q.t+171;
    for(const f of q.foes)if(f.hp>0){
       f.hp=0;f.fallen=0;f.plan=null;f.phase='down';
    }
    q.shots.length=0;
    t.pass=Math.min(35,t.pass);t.unpick=t.rung=0;t.spark.fill(0);
 }
 if(t.landed&&q.t>=t.landed){
    t.landed=0;t.stageAt=q.t;
    q.focus=q.soft=t.other.focus=t.other.soft=0;
    q.foes=q.foes.filter(o=>o.fallen<172);
    if(q.wave===0)crewThreadWindlasses(q);
    else crewThreadTailor(q);
 }
}

function crewThreadBook(raw){
 return {rows:crewArray(raw?.rows,2,row=>crewArray(row,3,crewEntry)),
    rescued:crewArray(raw?.rescued,2,x=>crewNat(x,20))};
}
function crewThreadWon(book){
 return !!book?.thread?.rows?.some(row=>row.some(s=>s.clears&&(s.flags&1)));
}
const crewThreadPar=level=>[74,107,134][level];
function crewThreadRecord(book,q,record){
 const t=q.thread;
 if(!t||t.goal!==20){record.won=false;return record;}
 const i=+t.person,m=book.thread,row=m.rows[i][q.level];
 m.rescued[i]=Math.max(m.rescued[i],Math.min(20,t.lifted));
 if(!record.won||t.lifted!==t.goal||!t.bird||t.bird.hp>0){
    record.won=false;return record;
 }
 record.relay=!crewThreadWon(book);
 const earned=1|(t.frays?0:2)|(q.real<120*crewThreadPar(q.level)?4:0);
 record.added=earned&~row.flags;record.earned=earned;
 row.flags|=earned;row.clears++;
 row.chain=Math.max(row.chain,q.stats.combo);
 row.damage=Math.max(row.damage,q.stats.damage);
 record.fast=!row.best||row.best>q.real;
 if(record.fast)row.best=q.real;
 record.best=row.best;
 return record;
}
