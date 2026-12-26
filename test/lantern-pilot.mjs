// Cross the actual junctions with the ordinary control surface.
export function flyTheLine(w,expert=0,s=null,style={},show=null){
 const {P,IN,caravan:r}=w;
 w.resetRun();w.freshJournal();
 if(expert)Object.assign(w.journal.line,{wins:1,best:[5666,0],lights:7});
 if(!w.callLine(true,true))throw Error('No whistle');
 if(s!==null){
    r.offset=s+74;
    const q=w.lineSpot(w.lineDeck(r.now,s),w.lineLiftSeat);
    Object.assign(P,{x:q.x,y:q.y,z:q.z,yaw:q.yaw});r.cam=IN.cam=q.yaw;
 }
 if(!w.nightShift(expert))throw Error('No shift');
 let d=r.duty,jumped=false,swung=false;
 const events=[];
 w.onLantern((what)=>{
    if(what==='draw'){jumped=swung=false;}
    if(show&&!['fan','left','land','now','moth','cast','run','heart'].includes(what)){
       const log=[d.tick,d.stage,d.move,what,...[d.u,d.v,d.height,d.at].map(n=>n.toFixed(1)),d.assist];
       show(log);
    }
    events.push(what);
 });
 for(let i=0;i<12500&&r.duty&&r.duty.phase!=='finish';i++){
    // Reload before sampling held buttons. A save contains no device state.
    if(style.hand)style.hand(r.duty,i,w);
    d=r.duty;
    const eta=w.lineReadyTime(d);
    IN.y=1;IN.x=0;IN.sprint=!!style.run;
    const sweep=d.move==='wing'||d.move==='split';
    const v=sweep&&eta>-.16&&eta<2.44?(d.lane>=0?-3.09:3.09):0;
    if(d.phase==='charge'||d.phase==='cast'||d.phase==='quiet')IN.y=d.u>=w.lineLimit(d)-.9?0:1;
    if(Math.abs(d.v-v)>.22)IN.x=v>d.v?1:-1;
    if(!jumped&&d.move==='thread'&&eta<=(style.spring||.403)&&r.rider){IN.jump=1;jumped=true;}
    if(!swung&&d.move==='spark'&&eta<=(style.fan||.22)){IN.use=1;swung=true;}
    w.step();
 }
 return {won:r.duty?.phase==='finish',last:d.phase,hp:d.health,time:d.time,damage:d.damage,rescues:d.rescues,perfect:d.perfect,events};
}
