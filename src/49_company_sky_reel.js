/* Condense any watch into a trailer inside the live renderer. Sample
   time may change speed but always moves forward. Every displayed
   frame still has one address in the original performance. */
function crewSkyReel(b){
 if(!b?.scenes?.length||!b.closed)return null;
 const moments=[];
 const ending=b.scenes.find(s=>s.mode==='quiet'||s.mode==='lost');
 // Stop before the last input chain is committed. The borrowed
 // striker must still choose to attack, dodge or ring the seal.
 const stop=crewSkyPoint(b,b.end,288);
 if(stop<=b.start)return null;
 const add=(from,to,name,pace=1,speed=0,line=null)=>{
    const lo=Math.max(b.start,from,moments.at(-1)?.to??0);
    const hi=Math.min(to,stop);
    if(hi-lo<24)return;
    moments.push({from:lo,to:hi,name,weight:(hi-lo)/pace,speed,line});
 };
 const at=m=>b.scenes.find(s=>s.mode===m)?.t;
 const intro=at('arrive');
 if(intro!=null){
    // Give each line a complete shot. The wide establishes who Iro is
    // waiting for, a few seconds earlier than in the unabridged scene.
    const lines=CREW_ALBA_LINES.arrive;
    add(intro+89,intro+363,'Mount Quire',.898,0,lines[1]);
    add(intro+1078,intro+1411,'Iro',1.02,0,lines[2]);
    add(intro+1412,intro+1727,'The wager',1.176,0,lines[3]);
 }
 // Highest-value exchange per window. A perfectly placed strike can
 // be followed by a second mark within a fraction of a second.
 const score={conductor:13,perfect:12,chorus:10,seam:8,burst:6,tag:4,tell:3,fall:2};
 const exchange=(lo,hi,fallback)=>{
    if(hi-lo<81)return;
    let best=-Infinity,focus;
    for(const m of b.marks){
       if(!score[m.kind]||m.t<lo+57||m.t>=hi-51)continue;
       const cost=score[m.kind]-Math.abs((m.t-lo)/(hi-lo)-.55)*2;
       if(cost>best){best=cost;focus=m;}
    }
    const t=focus?.t??(lo+hi)*.5;
    const left=Math.min(hi-210,Math.max(lo,t-169));
    const from=Math.round(Math.max(lo,left));
    add(from,Math.min(hi,from+311),focus?.label||fallback,.923,focus?.kind==='perfect'?.69:.47);
 };
 const beats=(start,end,n)=>{
    const count=Math.min(n,Math.floor((end-start)/213));
    for(let i=0;i<count;i++)exchange(Math.round(lerp(start,end,i/count)),
       Math.round(lerp(start,end,(i+1)/count)),'Crossing blades');
 };
 const start=Math.max(b.start,at('duel')??b.start);
 const last=Math.max(start,stop-397);
 const turn=at('change');
 const split=turn!=null&&turn>=start&&turn+684<=last;
 if(split){
    beats(start,turn,3);
    add(turn,turn+423,'The wing turns',1.147,0,CREW_ALBA_LINES.change[0]);
    add(turn+424,turn+604,'Into the storm',.814,0,CREW_ALBA_LINES.change[1]);
 }
 const second=split?turn+684:start;
 const rescue=b.scenes.find(s=>s.mode==='lift'&&s.t>=second+258&&s.t<last-203);
 if(rescue){
    beats(second,rescue.t,split?1:2);
    add(rescue.t-12,rescue.t+153,'The flock',.682,.217);
    beats(rescue.t+153,last,split?1:2);
 }else beats(second,last,split?2:4);
 add(last,stop,ending?.mode==='lost'?'One more chance':'The last exchange',.831,.575);
 if(!moments.length)return null;
 const duration=Math.min(3600,Math.round(moments.reduce((n,m)=>n+m.weight,0)));
 const scale=duration/moments.reduce((n,m)=>n+m.weight,0);
 let elapsed=0;
 for(const m of moments){
    m.start=Math.round(elapsed);elapsed+=m.weight*scale;m.end=Math.round(elapsed);
 }
 return {moments,duration};
}
function crewSkyReelAt(reel,time){
 const list=reel.moments;
 let i=list.length-1;
 while(i>0&&time<list[i].start)i--;
 const m=list[i],t=sat((time-m.start)/(m.end-m.start));
 // Slow down around contact. The integral of the speed ramp still
 // covers the exact original in and out points.
 const u=t+m.speed*Math.sin(TAU*t)/TAU;
 return {i,tick:Math.round(lerp(m.from,m.to,u)),name:m.name,line:m.line};
}
