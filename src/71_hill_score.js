/* Six households, six voices of the island's punched-paper tune.
   A short, disposable bus lets us skip any part of the prologue without
   scheduling the rest of it into play. The climbing phrase is instead
   conducted by height. A slow departure or a crosswind can change it. */
const hillSong={bus:null,next:0,score:null,ascend:-1,rest:0};
function hillPhrase(weather){
 const daily=tuneLine(weather).map((d,i)=>d??(i+2)%5);
 const motif=daily.map(d=>d%5);
 const list=[];
 const sound=(time,v,d,len,gain,side)=>list.push({time,v,d,len,gain,side});
 sound(.018,3,0,3.8,.105,-.13);
 sound(.321,0,3,2.94,.045,.18);
 for(let i=0;i<6;i++){
    const degree=i===3?0:(i<3?3:5)+motif[i];
    sound(.636+i*.223,i,degree,1.61+i*.182,i===3?.093:.047,
       (i%2?1:-1)*(.81-.047*i));
 }
 sound(1.99,4,3,2.06,.061,-.31);
 sound(2.479,2,5+motif[6],1.51,.031,.64);
 sound(2.869,3,-2,3.753,.117,.16);
 sound(2.999,0,3,3.18,.071,-.61);
 sound(3.516,4,6,2.87,.051,.59);
 sound(3.824,5,5+motif[7],1.776,.033,.36);
 sound(4.308,1,5+motif[8],1.98,.047,-.45);
 sound(4.908,0,3+motif[9],2.31,.069,.18);
 sound(5.704,3,-1,3.417,.094,-.017);
 sound(5.851,4,4,2.43,.046,-.527);
 sound(6.327,2,5+motif[11],1.5,.046,.51);
 sound(6.685,1,10,2.229,.059,-.054);
 sound(7.27,0,5,2.417,.055,.051);
 sound(7.699,3,0,2.484,.065,.13);
 sound(8.061,4,3,2.117,.041,-.19);
 return list;
}
function hillQuiet(){
 const b=hillSong.bus;
 if(!b)return;
 const t=b.ctx.currentTime;
 for(const p of [b.dry,b.wet])p.gain.setTargetAtTime(.00001,t,.045);
 hillSong.bus=null;
}
function hillVoices(batch){
 if(muted||!AC||AC.state!=='running')return;
 const out=OUT,wet=WET;
 if(hillSong.bus?.ctx!==AC){
    const b=hillSong.bus={ctx:AC,dry:AC.createGain(),wet:AC.createGain()};
    b.dry.connect(out);b.wet.connect(wet);
 }
 try{OUT=hillSong.bus.dry;WET=hillSong.bus.wet;batch();}
 finally{OUT=out;WET=wet;}
}
function beginHillScore(){
 hillQuiet();
 hillSong.score=hillPhrase(WX);
 hillSong.next=0;
}
function hillDownbeat(t){
 const h=hillSong;
 if(!h.score)return;
 if(!muted&&AC&&AC.state==='running'){
    const atSea=ss(5.519,6.497,t);
    setLoop('wind',.029+.094*ss(1.27,2.957,t)*(1-atSea),365+236*Math.sin(1.37*t));
    setLoop('sea',atSea*.099,477);
 }
 while(h.next<h.score.length&&h.score[h.next].time<=t+.027){
    const n=h.score[h.next++];
    if(t-n.time>.126)continue;
    hillVoices(()=>paperVoice(n.v,n.d,Math.max(0,n.time-t),n.len,n.gain,n.side));
 }
}
const liftBars=[1.94,7.4,14.7,24,31.74,37.816,42.74,48.31,51.91,55.07];
function hillAscent(dt){
 const h=hillSong;
 h.rest=Math.max(0,h.rest-dt);
 if(P.state!=='glide'||trip.thermal<=0||!classIsland()||trip.trial>=0){
    if(P.state==='ground')h.ascend=-1;
    return;
 }
 const y=P.y-GRATE.y;
 let i=h.ascend;
 while(i+1<liftBars.length&&y>=liftBars[i+1])i++;
 if(i===h.ascend)return;
 h.ascend=i;
 if(h.rest>0||muted||P.vy<.53)return;
 h.rest=.161;
 tuneT=Math.max(3.75,tuneT);
 const hand=i%2?-1:1,step=tuneLine()[i];
 hillVoices(()=>{
    if(i===0||i===4||i===8)paperVoice(3,i===4?-2:0,0,2.849,.086,-.18*hand);
    paperVoice([4,1,2,0][i%4],(step??i)%5+Math.floor(i/5)*5,.033,1.97,.051,.49*hand);
    paperVoice(4,i<4?3:i<8?5:8,.078,1.482,.029,-.57*hand);
 });
}
function classChime(q){
 if(!AC||muted||AC.state!=='running')return;
 const g=q.gates[q.next-1],d=(P.x-g.x)*g.nz-(P.z-g.z)*g.nx;
 const pan=clamp(-d/g.r,-.77,.77);
 const i=q.hit-1,s=scaleFor();
 tuneT=Math.max(tuneT,i===4?4.86:2.81);
 hillVoices(()=>{
    noise(.17,.063,'bandpass',961,2787,.81);
    const ring=s(7+i);
    tone(ring,ring*2.04,.104,.064,'sine',.02,.36);
    paperVoice(5,6+i,.012,1.857,.061,pan);
    paperVoice(i%2?0:4,1+i,.07,1.516,.048,-pan);
    if(i===2)paperVoice(3,-2,.033,3.06,.091,.17);
    if(i===4){
       sfx('open');
       for(let j=0;j<6;j++)paperVoice(j,[3,10,8,0,5,0][j],.032+j*.096,3.919,j===3?.143:.055,j%2?-.37:.37);
    }
 });
}
