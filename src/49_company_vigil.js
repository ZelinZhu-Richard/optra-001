/* Borrowed Thunder. A training match on the Press clock. Equipment
   is on loan, records are separate for the two parasols and all
   three difficulties. The parked expedition is never a participant. */
const CREW_VIGIL_FLAGS=['Reverse the hand','Trap three on the wire','Use all four colours','Keep everyone standing'];
function crewVigilBook(raw){
 return crewArray(raw,6,x=>{
    const clears=crewNat(x?.clears);
    return {clears,best:clears?crewNat(x?.best):0,flags:clears?crewNat(x?.flags,15):0,damage:clears?crewNat(x?.damage):0};
 });
}
function crewVigilBegin(book,level=book.level,glass=0){
 const b=crewReadRecord(book);
 // Everyone borrows the same kit in the time trial. Archives, living
 // folds, poisons, potions and souvenirs stay with the travelling crew.
 const sheet=crewReadRecord({level,hand:b.hand});
 sheet.crane.clear=true;
 const q=crewNew({book:sheet,level,stage:'vigil',field:crewCourt(17.48),pos:{x:0,z:6,yaw:0},
    seed:11233,climate:{night:.849,sun:.37,rain:.04,windX:1.4}});
 q.playlist={type:'vigil',title:'Borrowed Thunder'};
 q.vigil={round:0,next:0,clock:-2.337,pace:TAU/(766-78*level),turn:0,back:0,hit:new Set(),
    contact:false,crown:null,eyes:0,glass:glass===1?1:0,elapsed:0,damage:0,wire:new Set(),inks:0,serial:0};
 const a=crewKeeper(q);
 a.arm=q.vigil.glass;
 q.heroes[0].fade=0;
 crewKeeperSeat(q,true);a.fade=1;crewGround(q,a);
 for(const h of q.heroes)h.energy=100;
 q.field.after=crewVigilTick;
 crewVigilWave(q);
 return q;
}
function crewVigilWave(q){
 const m=q.vigil,lead=crewLead(q);
 const rows=[
    [['lance',0,1,2162,38],['quill',-5.67,-2,1172,111]],
    [['hound',-6.33,-4.81,1275,38],['hound',6.33,-4.81,1275,79],['wall',0,-8.28,2846,73],['kite',-6.61,4.67,975,185]],
    [['harrow',0,-4.66,12836,73]]
 ][m.round];
 for(const [kind,x,z,hp,wait] of rows){
    const collide=Math.hypot(x-lead.x,z-lead.z)<4.69;
    const pos=collide?[x<0?5:-5,z>0?-7:7]:[x,z];
    const o=crewFoe(q,kind,...pos,{hp,scale:[.628,1,1.493][q.level],aware:true,wait});
    o.yaw=o.oyaw=crewYaw(o,lead);
    if(o.boss){
       o.name='Harrow';
       m.crown={boss:o,locks:q.level+1,initial:q.level+1,teeth:0,open:0,at:q.t+418,
          peals:[],second:false,volley:0,reset:0};
    }
 }
 if(m.round){
    for(const a of q.heroes){
       crewEnergy(a,44);a.burstWait=Math.min(a.burstWait,194);
    }
    q.keeper.skill=0;crewHealParty(q,126);
    crewEvent(q,'bellRound',lead,{slot:lead.slot,round:m.round});
 }
 m.contact=false;m.back=0;m.next=0;
 m.clock=Math.atan2(lead.x,lead.z)-2.337;
 q.focus=0;
}
function crewVigilOverlap(a,angle){
 const x=Math.sin(angle),z=Math.cos(angle),d=a.x*x+a.z*z;
 if(d<.68||d>17.52||a.y>1.19)return false;
 return Math.abs(a.x*z-a.z*x)<.448+a.r;
}
function crewVigilTime(q){
 const a=crewLead(q),m=q.vigil;
 if(!m||m.next||m.back||Math.hypot(a.x,a.z)<.68)return Infinity;
 const d=Math.atan2(a.x,a.z)-m.clock;
 const pad=Math.asin(sat((a.r+.448)/Math.max(.68,Math.hypot(a.x,a.z))));
 return Math.max(0,((d%TAU+TAU)%TAU-pad)/m.pace);
}
function crewVigilTurn(q,m,o){
 const h=crewLead(q);
 // The clock and the warning read the same signed angle. A crossing
 // may hit once, even if the player runs with the hand.
 if(m.back){
    m.clock-=m.pace*2.41;
    for(const b of q.foes){
       if(!b.hp||b.gone||m.hit.has(b.id)||!crewVigilOverlap(b,m.clock))continue;
       m.hit.add(b.id);m.eyes++;
       const n=crewDeal(q,q.keeper,b,{kind:'clock',key:'heavy',bypass:true,passive:true,element:1,
          power:357,guard:163,lift:4.1,strong:true,crack:131});
       m.damage+=n;
    }
    if(!--m.back)m.contact=crewVigilOverlap(h,m.clock);
    return;
 }
 m.clock+=m.pace;
 const touch=crewVigilOverlap(h,m.clock);
 if(touch&&!m.contact&&h.hp>0){
    const u=h.action,was=u?.retaliate;
    crewHurt(q,h,o,{kind:'minuteHand',power:164,dir:Math.atan2(-Math.cos(m.clock),Math.sin(m.clock)),push:4.31,lift:3.18});
    if(h===q.keeper&&u?.key==='draw'&&!was&&u.retaliate){
       m.back=Math.round(TAU/(m.pace*2.41));m.turn++;m.hit.clear();
       crewEvent(q,'turnBack',h,{slot:0});
    }
 }
 m.contact=touch;
}
function crewVigilTick(q){
 const m=q.vigil;
 if(q.outcome)return;
 m.elapsed=q.real;
 const target=q.foes.find(o=>o.hp&&!o.gone);
 if(target)crewVigilTurn(q,m,target);
 if(m.crown&&m.crown.boss.hp>0&&!q.outcome)crewVigilCrown(q,m.crown);
 if(q.outcome)return;
 for(let i=q.events.length-1;i>=0;i--){
    const e=q.events[i];if(e.id<=m.serial)break;
    if(e.type==='strike'&&e.value){
       if(e.kind==='wire'&&e.role===8)m.wire.add(e.foe);
       m.inks|=1<<e.slot;
    }
 }
 m.serial=q.serial;
 if(!target){
    if(m.round===2){
       q.outcome='won';crewClear(q);crewEvent(q,'win',crewLead(q));return;
    }
    if(!m.next)m.next=q.t+153;
    if(q.t>=m.next){m.round++;crewVigilWave(q);}
 }
}
function crewVigilFlags(q){
 const m=q.vigil;
 return +(m.turn>0)+2*+(m.wire.size>=3)+4*+(m.inks===15)+8*+(!q.stats.falls);
}
function crewVigilCredit(book,q){
 const m=q?.vigil;
 if(!m||m.practice||m.credited||q.outcome!=='won'||m.round!==2||q.foes.some(o=>o.hp&&!o.gone))return false;
 const row=book.vigil[q.level*2+m.glass];
 m.best=!row.best||row.best>m.elapsed;
 if(m.best)row.best=m.elapsed;
 row.clears++;row.flags|=crewVigilFlags(q);
 row.damage=Math.max(row.damage,m.damage);
 m.credited=true;return true;
}

// Each weight steals a little of every hit. The player may simply
// wear the armour down, or use the clock against its keeper to strip
// the entire lock. Combos are an alternative for every party.
function crewVigilOpen(q,r){
 if(!r.locks)return;
 r.locks--;r.teeth=0;r.open=q.t;
 const boss=r.boss;
 boss.cracked=Math.max(141,boss.cracked);
 boss.shield=0;
 crewPower(q,14);crewEnergy(crewLead(q),19);
 crewEvent(q,'gearFall',boss,{slot:0,left:r.locks,foe:boss.id});
}
function crewVigilWound(q,o,h,n){
 const r=q.vigil.crown;
 if(!r||r.boss!==o)return n;
 if(h.kind==='clock'){
    crewVigilOpen(q,r);
    return n+Math.ceil(o.max*.046);
 }
 if(h.reaction&&q.t>=r.reset){
    r.reset=q.t+19;
    if(++r.teeth===2)crewVigilOpen(q,r);
 }
 return Math.max(1,Math.round(n*(1-r.locks*.143)));
}
function crewVigilCrown(q,r){
 const o=r.boss,h=crewLead(q),t=q.t;
 if(!r.second&&o.second){
    r.second=true;r.at=t+221;
    q.vigil.pace*=1.18;
    crewEvent(q,'vigilChange',o,{foe:o.id});
 }
 if(t>=r.at){
    const n=r.second?3:1;
    for(let i=0;i<n;i++){
       r.peals.push({lock:t+18+i*41,hit:t+118+i*52-10*q.level,p:null,age:0,r:1.841+.18*q.level,
          sign:(r.volley+i)%2?1:-1});
    }
    r.at=t+(r.second?523:473)-q.level*37;
    r.volley++;
 }
 for(let i=r.peals.length-1;i>=0;i--){
    const b=r.peals[i];
    if(t<b.lock)continue;
    if(!b.p){
       b.p={x:h.x+h.vx*.184,y:0,z:h.z+h.vz*.184};
       crewEvent(q,'vigilAim',b.p,{slot:0});
    }
    b.age=t-b.lock;
    if(t<b.hit)continue;
    if(t===b.hit){
       const p=b.p;
       crewEvent(q,'vigilPeal',p,{slot:0,r:b.r});
       if(crewGap(h,p)>b.r+h.r||h.y>1.439)continue;
       const u=h.action,prior=u?.retaliate;
       crewHurt(q,h,o,{power:201,kind:'clockPeal',dir:crewYaw(p,h),push:7.143,lift:4.21});
       if(h===q.keeper&&u?.key==='draw'&&!prior&&u.retaliate)crewVigilOpen(q,r);
       if(q.outcome)return;
    }
    if(t>=b.hit+53)r.peals.splice(i,1);
 }
}
