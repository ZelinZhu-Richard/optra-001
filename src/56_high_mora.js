/* A saved wave carries its own mark on the deck. A held blade input
   or a predicted arrow does not travel in the envelope. */
function moraCopy(v,log){
 const g=moraGame();
 if(!v||log.marks!==7||!['rise','battle','open','lens','shift','fall','won'].includes(v.state))return null;
 g.state=v.state;
 for(const [k,limit] of Object.entries({phase:1,age:86400*120,tick:86400*120,active:86400*120,cycle:99999,
    life:moraLife,hp:Math.max(...moraHP),poise:12,cut:57,cool:56,inv:121,hit:9999,flinch:49,
    burst:48,last:21,parries:99999,shots:999999,grace:11,replies:7})){
    if(!solarInt(v[k],0,limit))return null;
    g[k]=v[k];
 }
 for(const k of ['restart','struck','clean'])g[k]=v[k]===true;
 if(g.hp>moraHP[g.phase]||g.age>g.tick||g.active>g.tick||g.clean&&(g.restart||g.hit)||
    (g.life===0)!==(g.state==='fall')||(g.hp===0)!==['lens','shift','won'].includes(g.state)||
    g.phase&&!log.mora?.second&&!log.mora?.wins||g.struck&&g.state!=='open'||
    g.state==='won'&&(!g.phase||!log.mora?.wins)||g.state==='shift'&&g.phase)return null;
 const ok=(p,r)=>p&&validSpot([p.x,p.y,p.z])&&distanceTo(p,highPost)<r;
 if(v.bolt){
    const b=solarBoltCopy(v.bolt);
    if(!b||!ok(b,21)||!g.shots||b.target!==-1||b.used||b.hit||b.inside||
       b.span>1.58||b.age>1.89||!['battle','open','lens'].includes(g.state))return null;
    g.bolt=b;
 }
 if(!Array.isArray(v.marks)||v.marks.length>12)return null;
 if(g.state==='open'){
    if(!solarWithin(v.land?.x,-4.11,4.11)||!solarWithin(v.land?.v,-1.16,6.22))return null;
    g.land={x:v.land.x,v:v.land.v};
 }else if(v.land)return null;
 if(g.state!=='battle'){
    if(v.marks.length||v.returning||v.grace||v.replies)return null;
    return g;
 }
 if(g.age>1200)return null;
 if(v.returning){
    const r=v.returning;
    if(!ok(r,22)||!solarInt(r.tick,Math.max(0,g.tick-68),g.tick))return null;
    g.returning={x:r.x,y:r.y,z:r.z,tick:r.tick};
 }
 const move=moraFigure(g);
 if(move==='dive'){
    if(v.marks.length!==+(g.age>=65))return null;
    if(v.marks.length){
       const x=v.marks[0]?.x;
       if(!solarWithin(x,-10.24,10.24))return null;
       g.marks=[{x}];
    }
 }else if(move==='rain'||move==='starfall'){
    const period=move==='starfall'?82:94,cap=move==='starfall'?4:3;
    const r=move==='starfall'?2.616:2.848;
    const count=Math.max(0,Math.min(cap,1+Math.floor((g.age-48)/period)));
    const rows=Array(count).fill(0);
    for(const m of v.marks){
       if(!m||!solarWithin(m.x,highPost.x-16,highPost.x+16)||!solarWithin(m.z,highPost.z-16,highPost.z+16)||!ok(m.src,37)||
          !solarInt(m.at,48,g.age)||m.land!==m.at+(g.phase?128:154)||m.r!==r)return null;
       const i=(m.at-48)/period;
       if(!solarInt(i,0,count-1)||++rows[i]>(move==='starfall'?3:1))return null;
       g.marks.push({x:m.x,z:m.z,src:{x:m.src.x,y:m.src.y,z:m.src.z},at:m.at,land:m.land,r:m.r});
    }
    if(rows.some(n=>!n))return null;
 }else if(v.marks.length||g.replies>=1<<moraVerse[move].length)return null;
 return g;
}
