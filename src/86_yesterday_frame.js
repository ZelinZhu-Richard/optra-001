/* Hands, tick and tock. No input cursor advances until the first step.
   We may redraw at 20 or 165 Hz without quantising the recording to it. */
function yesterdayChime(event,k=0){
 if(!AC||muted||AC.state!=='running')return;
 const child=[329.63,440,493.88,587.33,659.25,880,987.77,1174.66];
 const reed=(i,vol=.081,at=0,len=1.47)=>tine(child[i%8],vol,at,len);
 const leaf=(f=418,at=0)=>noise(.147,.138,'bandpass',f*4,f,.69,at);
 if(event==='open'){
    noise(1.18,.157,'lowpass',174,892,.71,.26);
    noise(1.1,.115,'lowpass',311,186,.61,1.17);
    [0,2,5,3,4].forEach((m,i)=>reed(m,.061,i*.276,2.13));
 }else if(event==='turn'){
    leaf(412);
    noise(.723,.226,'lowpass',331,2045,.61,.131);
    noise(.881,.197,'lowpass',1785,297,.79,.723);
    reed(2,.061,.37);reed(4,.061,.871);reed(5,.047,1.43);
 }else if(event==='page'||event==='copy'){
    leaf(977);leaf(421,.127);
    if(event==='copy'){
       tone(732,198,.299,.068,'sine',0,.53);reed(3+2*k,.092,.217,1.88);
    }
 }else if(event==='stamp'){
    reed(4,.08);reed(7,.073,.095);leaf(829);
 }else if(event==='key'){
    reed(1+k*2,.094);tone(142,75,.131,.063,'sine');leaf(261);
 }else if(event==='jump'){
    noise(.16,.056,'bandpass',315,1376,.64);
    tone(237,428,.139,.025,'sine',.013,.29);
 }else if(event==='fall'){
    tone(353,164,.434,.051,'sine',0,.43);noise(.48,.082,'lowpass',889,144);
 }else if(event==='end'){
    leaf(512);tone(164.81,164.81,3.12,.098,'sine',0,.56);
    const notes=k===8?[4,2,1,5,3,4,7]:[0,1,3,5,4];
    notes.forEach((m,i)=>reed(m,.073,i*.187,2.16));
 }
}
function yesterdaySong(d){
 if(!AC||muted||AC.state!=='running'||d.part!=='walk')return;
 const q=d.r.q,c=d.cues;
 const t=Math.floor(q.tick/60);
 const idle=d.wait||d.lock||d.turn||d.open<3.65||q.tick===YDAY_END;
 const rolling=q.floors.some(f=>f.progress>0&&f.progress<1);
 setLoop('wind',.043+(d.reversing?.171:0),d.reversing?737:324);
 setLoop('sea',.053,241);
 setLoop('portLeaf',rolling&&!idle?.074:0,419);
 setLoop('starLeaf',rolling&&!idle?.061:0,823);
 if(c&&!idle){
    if(t!==c.t){
       const high=t%2?1277:1875;
       noise(.037,.048,'bandpass',high,high*.766,4.15);
       tone(high,high-.07,.037,.012,'sine');
       if(!d.reversing&&t%4===2){
          const r=(t>>2)%5;
          tine([329.63,246.94,220,293.66,164.815][r],.029,0,1.881);
          if(q.keys)tine([493.88,440,587.33,659.25,440][r],.026,.25,1.86);
       }
    }
    if(!d.reversing){
       if(q.keys&~c.keys)yesterdayChime('key',clockIndex(q.keys&~c.keys));
       if(c.stamp<0&&q.stamp>0)yesterdayChime('stamp');
       if(c.jumps!==q.hero.jumps&&q.hero.jumps>0)yesterdayChime('jump');
       if(q.falls>c.falls)yesterdayChime('fall');
    }
 }
 d.cues={t,keys:q.keys,jumps:q.hero.jumps,falls:q.falls,stamp:q.stamp};
}
function yesterdayJumpTo(d,at,hold=true){
 const r=d.r;
 yesterdaySeek(r,at);d.dirty=true;d.carry=0;
 if(d.watch&&hold)d.lock=true;
 if(d.part==='walk')yesterdayDisplay(d);
}
function yesterdayRunFrame(d,dt){
 const r=d.r,q=r.q,h=yesterdayControl(d);
 if(d.turn){
    d.turn.t=Math.min(1,d.turn.t+dt/1.967);
    if(d.turn.t===1||h.x||h.z||h.hx||h.hz)yesterdaySkip(d);
    return;
 }
 if(d.open<3.65){
    d.open+=dt;
    if(h.x||h.z||h.hx||h.hz)d.open=4;
    if(d.open<3.65)return;
    yesterdaySkip(d);
    return;
 }
 if(!d.watch&&h.wind){
    if(!d.reversing){d.reversing=true;d.windTime=0;d.carry=0;d.until=0;}
    const a=d.windTime;
    d.windTime+=dt;
    const n=rewindTicks(d.windTime,.357,1.7,1.1,2.68)-rewindTicks(a,.357,1.7,1.1,2.68);
    if(n)yesterdaySeek(r,q.tick-n);
    d.jump=d.hop=false;d.wait=true;d.started=true;return;
 }
 if(d.reversing){
    d.reversing=false;d.carry=0;d.cues=null;
    yesterdayKeep(d);
    if(!h.x&&!h.z)yesterdayNotice(d,'Step to write a new path.',1.66);
 }
 if(d.watch){
    if(d.lock)return;
    d.carry+=dt*YDAY_HZ;
    const n=Math.floor(d.carry);d.carry-=n;
    if(n)yesterdaySeek(r,q.tick+n);
    if(q.tick>=r.end){d.lock=true;silenceWeather();}
    return;
 }
 if(q.tick===YDAY_END){d.jump=d.hop=false;return;}
 if(d.wait){
    if(!h.x&&!h.z&&!h.hx&&!h.hz&&!d.jump&&!d.hop&&!h.go)return;
    d.wait=false;d.started=true;d.until=0;d.carry=0;
 }
 d.carry+=dt*YDAY_HZ;
 const oldStamp=q.stamp,oldFalls=q.falls;
 while(d.carry+1e-8>=1){
    d.carry-=1;
    const a=yesterdayWord(h.x,h.z,d.jump);
    const b=q.duo?yesterdayWord(h.hx,h.hz,d.hop):0;
    d.jump=d.hop=false;
    if(!yesterdayWrite(r,a,b))break;
    if(q.done){yesterdayFinish(d);return;}
 }
 if(oldStamp<0&&q.stamp>0)yesterdayNotice(d,'Red stamp found. Reach the letter to keep it.',2.88);
 if(q.falls>oldFalls){
    if(q.hero.fell||q.friend?.fell)yesterdayNotice(d,'Hold rewind to catch the edge.',2.73);
    else yesterdayNotice(d,'A copy missed its footing. Try a different timing.',2.77);
 }
 d.save+=dt;
 if(d.save>=3.72||q.tick===YDAY_END)yesterdayKeep(d);
}
function yesterdayFrame(dt,force=false){
 const d=yesterdayDesk;
 if(!d||d.busy)return;
 const quiet=yesterdayMenu(d)||d.part==='study'||d.watch&&d.lock;
 if(quiet&&!d.dirty&&!force)return;
 if(quiet)dt=0;
 d.dirty=false;
 d.time+=dt;d.age+=dt;
 d.flash=Math.max(0,d.flash-dt*1.58);
 if(d.part==='walk'&&dt)yesterdayRunFrame(d,dt);
 else if(d.part==='closing'){
    d.final+=dt;
    const film=memoryFilm(d);
    if(film)memoryCue(d);
    if(d.final>=(film?memorySpan:2.74))yesterdayPart(d,'end');
 }
 if(dt)yesterdaySong(d);
 if(memoryFilm(d)&&d.final>=(CALM?4.052:memoryCut)&&pastThroughWatch())return;
 yesterdayCamera(d);draw(dt);
 if(d.part==='walk'||d.part==='study')yesterdayDisplay(d);
}

const memoryLines=[
 [.41,3.93,'You found one for me.'],
 [4.14,7.291,'Put the clock away now.'],
 [7.93,10.473,'We have time.'],
 [11.14,13.63,'Love, Mum']
];
const quayReeds=[
 [1.33,1,.072],[1.92,2,.066],[2.51,4,.072],[2.992,5,.053],[3.492,2,.061],
 [4.608,0,.083],[4.774,4,.059],[5.714,3,.053],[6.151,2,.053],[6.69,1,.067],
 [7.41,0,.074],[7.694,4,.07],[8.194,6,.081],[8.84,5,.069],[9.71,7,.06],
 [10.894,5,.054],[11.447,3,.053],[11.72,1,.044],[12.324,2,.046],[12.846,4,.03]
];
function memoryCue(d){
 const t=d.final,caption=$('dyVerse');
 const line=memoryLines.find(v=>t>=v[0]&&t<v[1]);
 setText('dyVerse',line?line[2]:'');
 caption.style.opacity=line?ss(0,.452,t-line[0])*ss(0,.419,line[1]-t):0;
 if(!AC||muted||AC.state!=='running')return;
 const key=[164.81,220,246.94,293.66,329.63,440,493.88,659.25];
 const ashore=ss(2.1,4.939,t)*(1-ss(11.967,13.621,t));
 setLoop('sea',ashore*.176,342);
 setLoop('wind',ashore*.052,207);
 for(let j=d.chord+1;j<quayReeds.length&&quayReeds[j][0]<=t;j++){
    d.chord=j;
    const [at,index,gain]=quayReeds[j],hz=key[index];
    if(t-at>.289)continue;
    tine(hz,gain,0,2.813);
    tone(hz*.5,hz*.5,2.361,gain*.68,'sine',.048,.643);
    if(j===2)noise(1.537,.126,'lowpass',2289,112,.584);
    if(j===6)tone(146,133.1,1.536,.078,'triangle',.021,.559);
    if(j===10||j===14)pipChirp(.64);
 }
}
