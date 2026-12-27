/* The mail boat, its oars and the bell. Four parts come forward
   when their courier is leading. Read from the audio clock so hit
   stop can bend the texture without introducing a gap in the meter. */
const crewScaleStep=n=>146.832384*2**(n/12);
function crewHull(m,t,high,level){
 const p=high?191:133;
 crewPitch(m,p,level*.147,.384,t,'sine',high?77:42,high?.24:-.16);
 crewPitch(m,high?366:215,level*.038,.19,t,'triangle',high?156:109,.16);
 crewHiss(m,high?1726:875,high?426:271,.161*level,.12,t,high?.27:-.41,.742);
}
function crewLyre(m,n,t,v,side){
 const p=crewScaleStep(n);
 crewPitch(m,p*1.001,v,.629,t,'triangle',p,side);
 crewPitch(m,p*2.011,v*.32,.421,t+.003,'sine',p*2.004,side);
 crewPitch(m,p*3.016,v*.12,.081,t,'sine',p*2.99,side);
}
function crewBar(m,q,t,s,boss,second){
 const bar=s>>4,u=s%16,k=bar%8,slot=q.front;
 const light=q.lab?.51:boss?1.18:1,energy=sat(q.combo/23);
 const gain=light*(q.threat||q.lab?.741+energy*.24:.581);
 const base=[0,-2,-5,-7,0,3,-2,-5][k];
 const high=[3,5,7,3,7,5,3,10][k];
 const lower=crewScaleStep(base-12);
 const hit=u===0||u===6||u===10||u===14&&k%2;
 if(hit)crewHull(m,t,u!==0&&u!==10,gain*(slot===3?1.26:.931));
 if(u===4||u===12||second&&u===9){
    crewHiss(m,2288,561,.096*gain,.219,t,.315,.627);
    crewPitch(m,226,.063*gain,.167,t,'triangle',134,.38);
 }
 if(second&&(u===3||u===11||u===15))crewHull(m,t,true,gain*.609);
 if(u%2===0||u%3===0&&energy>.501){
    const vol=(u%4===0?.054:.028)*gain;
    crewHiss(m,6347,4537,vol,.133,t,u%4===0?.44:-.391,.421);
 }
 if(u===0||u===6||u===11){
    const f=lower*(u===6?1.501:1);
    crewPitch(m,f,gain*.119,.964,t,'triangle',f*.997);
    crewPitch(m,f*2,gain*.051,.834,t,'sine',f*2.002,-.35,.047);
 }
 if(!u){
    for(const n of [base,base+7,high+12]){
       const f=crewScaleStep(n);
       const v=gain*(slot===2?.031:.017);
       crewPitch(m,f,v,2.33,t,'triangle',f*1.002,Math.sin(n)*.531,.47);
       crewPitch(m,f*.993,v*.56,2.53,t,'sine',f,Math.cos(n)*.387,.51);
    }
 }
 const index=[0,3,5,7,8,11,13,15].indexOf(u);
 if(index>=0&&(!q.lab||u%2===0)){
    const figure=bar%4===1?[0,12,19,15,12,7,15,19]:[0,7,12,19,15,12,7,14];
    const note=base+figure[index]+(second&&u>8?12:0);
    crewLyre(m,note,t,gain*(slot===0?.062:.037),Math.sin(s*.347)*.711);
 }
 if(bar%4===3||slot===1||second){
    const line=[0,5,10,13].indexOf(u);
    if(line>=0){
       const pitch=crewScaleStep((k%2?[12,19,17,10]:[15,12,7,10])[line]+(second?12:0));
       const v=gain*(slot===1?.05:.031);
       crewPitch(m,pitch*.986,v,.769,t,'sine',pitch*1.013,.349,.083);
       crewPitch(m,pitch*2,v*.26,.544,t,'sine',pitch*1.997,-.21,.061);
    }
 }
 if(boss&&u===0&&bar%2===0)crewPeal(m,lower*2,.061*gain,t,.432,2.344);
}
function crewAudioFrame(d,q){
 if(!AC||muted||AC.state!=='running'){
    if(d.audio)crewSilence(d);
    d.soundSerial=q.serial;
    return;
 }
 const m=d.audio||crewSoundGate(d),now=AC.currentTime;
 m.count=0;
 const h=crewLead(q);
 if(q.plane||m.engine)crewPropeller(m,q,now+.006);
 if(q.carbon&&!q.alba)crewPrintWarning(m,q,now+.006);
 if(q.archive)crewArchiveHear(m,d.view,q,now+.006);
 for(let i=q.events.length-1;i>=0;i--){
    const e=q.events[i];
    if(e.id<=(d.soundSerial||0)||q.real-e.at>18)break;
    crewCue(m,d.view,q,e);
 }
 d.soundSerial=q.serial;
 const speed=Math.hypot(h.vx,h.vz);
 const foot=Math.floor(h.stride/Math.PI);
 if(h.ground&&speed>2&&foot!==m.foot){
    crewHiss(m,h.wet?2100:1237,126,.158,.146,now,foot%2?-.21:.21,.713);
    crewPitch(m,138,.051,.184,now,'sine',61);
 }
 m.foot=foot;
 if(q.alba?.keeper){crewAlbaEar(m,q,now+.006);return;}
 const boss=q.carbon?q.carbon.boss:q.port?q.port.boss:q.foes.find(o=>o.boss&&o.hp>0),second=!!boss?.second;
 const step=q.pleat?15/(q.pleat.threat?139:q.pleat.active?.mode==='ribbon'?122:84):q.pod?10/(68+sat(q.plane.speed/46)*11):15/(second?145:boss?134:q.lab?98:116);
 if(m.tick<now-.14)m.tick=now+.022;
 while(m.tick<now+.112){
    if(q.pod)crewSoundBar(m,q,Math.max(now+.005,m.tick),m.bar++);
    else if(q.pleat)crewPleatBar(m,q,Math.max(now+.005,m.tick),m.bar++);
    else crewBar(m,q,Math.max(now+.005,m.tick),m.bar++,boss,second);
    m.tick+=step;
 }
}
