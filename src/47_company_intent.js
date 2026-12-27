/* The intent buffer accepts a turn, a tag and a strike on the same
   display frame. Expiry uses the battle clock. Hit stop cannot eat an
   input. A held main attack repeats, a dodge or a skill never does. */
function crewHands(q,input){
 const c=q.controls;
 c.x=clamp(input.x||0,-1,1);c.y=clamp(input.y||0,-1,1);
 c.held=input.held|0;c.tap|=input.tap;
 if(Number.isFinite(input.yaw))c.yaw=input.yaw;
 if(Number.isFinite(input.pitch))c.pitch=clamp(input.pitch,-1.4,1.4);
 const stick=Math.hypot(c.x,c.y),f=1/Math.max(stick,1);
 const co=Math.cos(c.yaw),s=Math.sin(c.yaw);
 c.dx=(c.x*co-c.y*s)*f;c.dz=(-c.y*co-c.x*s)*f;
 c.dir=stick>.12?Math.atan2(-c.dx,-c.dz):c.yaw;
 c.amount=Math.min(1,stick);
}
function crewBuffer(q){
 const c=q.controls,Q=q.queue;
 const a=crewLead(q),u=a.action,k=CREW_KEY;
 for(let i=Q.length-1;i>=0;i--){
    const v=Q[i];
    if(v.expires<=q.t||v.after&&(u?.num!==v.after||a.stun))Q.splice(i,1);
 }
 if(!c.tap)return;
 const b=c.tap;
 // Let one follow-up wait for the end of a normal attack. Long
 // finishers can outlast the ordinary buffer. Remember the exact move
 // so a dodge, stagger or change of hands can't inherit its command.
 const special=k.skill|k.heavy|k.burst|k.chorus;
 const follow=b&special&&u&&!a.stun&&(CREW_NAMES.includes(u.key)||u.key==='air')&&
    !(b&(0xf00|k.next|k.prev|k.handoff|k.evade))&&!Q.some(v=>v.tag||v.key===k.handoff);
 const remain=follow?crewFormOf(a).open-u.age:0;
 if(remain>0)for(let i=Q.length-1;i>=0;i--)if(Q[i].after)Q.splice(i,1);
 for(let n=1;n<=CREW_KEY.keeper;n*=2)if(n&b){
    const tag=(n&0xf00)||n===CREW_KEY.next||n===CREW_KEY.prev||n===CREW_KEY.keeper;
    for(let i=Q.length-1;i>=0;i--)if(Q[i].key===n||tag&&Q[i].tag)Q.splice(i,1);
    const v={key:n,tag:!!tag,at:q.t,expires:q.t+(tag?28:n===k.evade?18:n===k.cut?24:29)};
    if(remain>0&&n&special){
       v.after=u.num;v.expires=q.t+remain+1;
    }
    Q.push(v);
 }
 c.tap=0;
}
function crewConsume(q,key){
 const i=q.queue.findIndex(b=>b.key===key&&(!b.after||b.after===crewLead(q).action?.num));
 if(i>=0)q.queue.splice(i,1);
 return i>=0;
}
function crewClear(q){
 if(q.watchTape)q.watchTape.clear=true;
 q.queue.length=0;
 Object.assign(q.controls,{x:0,y:0,dx:0,dz:0,amount:0,tap:0,held:0});
}
function crewFind(q,id){
 const o=id>0?q.foes.find(b=>b.id===id):null;
 return o&&o.hp>0&&!o.asleep&&!o.gone?o:null;
}
function crewCanAim(q,a,o){
 // A bow can loft over the crest of a living wing. Do not relax
 // line-of-sight for a sword or for a target below the bird.
 if(q.alba&&a.ground&&o.ground&&a.feather&&o.feather&&crewRanged(a))return true;
 return crewSight(q,a,o);
}
function crewChoose(q,a=crewLead(q),options={}){
 const {cycle=0,reach=29,ignore=0,free=false,forced=false}=options;
 const c=q.controls,turn=c.dir??c.yaw;
 const existing=crewFind(q,q.focus);
 if(!cycle&&!free&&existing&&crewGap(a,existing)<reach&&crewCanAim(q,a,existing))return existing;
 let best=null,score=Infinity;
 const last=cycle&&existing?crewYaw(a,existing):0;
 for(const o of q.foes){
    if(o.asleep||o.hp<=0||o.gone||o.id===ignore)continue;
    const d=crewGap(a,o)-o.r;
    if(d>reach||Math.abs(o.y-a.y)>reach*.86+1.8)continue;
    const yaw=crewYaw(a,o),view=angDiff(yaw,c.yaw);
    if(!cycle&&!q.thread&&d>6&&!forced&&Math.abs(view)>1.68&&c.amount<.14)continue;
    const steer=Math.abs(angDiff(yaw,turn));
    const f=(c.amount>.31?steer:Math.abs(view));
    // Prefer a close threat, without snapping off a held target every
    // time another enemy passes across the line of sight.
    let cost=d*.91+(1-Math.cos(f))*Math.min(6,d*1.31+1.05);
    if(o.id===q.soft)cost-=.74;
    if(o.phase==='wind'&&d<7)cost-=.72;
    if(cycle&&existing){
       if(o===existing)continue;
       cost=(angDiff(last,yaw)*cycle+TAU)%TAU+d*.014;
    }
    if(cost>=score||!crewCanAim(q,a,o))continue;
    best=o;score=cost;
 }
 return best;
}
function crewLock(q){
 const a=crewLead(q),b=crewFind(q,q.focus);
 if(q.focus&&(!b||crewGap(a,b)>34)){
    q.focus=crewChoose(q,a,{reach:23})?.id||0;
 }
 if(crewConsume(q,CREW_KEY.lock)){
    q.focus=q.focus?0:(crewChoose(q,a,{free:true,forced:true,reach:31})?.id||0);
    crewEvent(q,'focus',a,{target:q.focus});
 }
 if(crewConsume(q,CREW_KEY.aim)){
    q.focus=crewChoose(q,a,{cycle:1,forced:true})?.id||q.focus;
    crewEvent(q,'focus',a,{target:q.focus});
 }
 if(q.focus||!q.soft||q.t%7===1||!crewFind(q,q.soft))
    q.soft=crewChoose(q,a,{reach:crewRanged(a)?27:16})?.id||0;
}
function crewTarget(q,a,key){
 const ranged=crewRanged(a)||key==='skill'&&crewRole(a)===3;
 const r=ranged?29:key==='burst'||key==='chorus'?19:key==='skill'?11:7;
 const b=crewChoose(q,a,{reach:r});
 return b&&(b.bridle||Math.abs(b.y-a.y)<(ranged?16:5))?b:null;
}
function crewDeny(q,id,tip){
 if(q.real-q.lastHint<91)return;
 q.lastHint=q.real;
 crewEvent(q,'hint',crewLead(q),{who:id,text:tip});
}
function crewReadyTag(q){
 const k=q.queue.find(b=>b.tag);
 if(!k||k.key===CREW_KEY.keeper||q.ember&&k.key===CREW_KEY.tuck)return -1;
 let slot=CREW_TAGS.indexOf(k.key);
 if(slot===-1){
    const dir=k.key===CREW_KEY.next?1:-1;
    for(let j=1;j<=4;j++){
       const i=(q.front+j*dir+4)%4;
       if(q.heroes[i].hp>0&&(!q.thread||crewThreadSeat(q,i)===q.thread.side)){slot=i;break;}
    }
 }
 const h=q.heroes[slot];
 if(q.thread&&h&&crewThreadSeat(q,slot)!==q.thread.side){
    crewConsume(q,k.key);
    crewDeny(q,slot,'That colour belongs to your partner');
    return -1;
 }
 if(slot===q.front||!h||h.hp<=0){
    crewConsume(q,k.key);
    if(h?.hp<=0)crewDeny(q,slot,'At rest  ·  Return to a lantern');
    return -1;
 }
 if(q.tagCool||h.entry||h.stay||h.action)return -1;
 crewConsume(q,k.key);
 return slot;
}
