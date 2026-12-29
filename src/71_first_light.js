/* Catch the Light uses the six house instruments. A stamp answers on its own
   instrument, then that part stays in the music until the ink takes hold. */
function sparkAccent(q,event,grade){
 hillVoices(()=>{
    const s=scaleFor(),side=q.x*.067;
    if(event==='wake'){
       noise(.123,.071,'bandpass',620,3350,.782);
       tine(s(10),.066,0,.941);tine(s(12),.048,.055,.67);
    }else if(event==='fall'){
       noise(1.76,.152,'bandpass',2100,361,.76);tone(144,46,.942,.176);
    }else if(event==='unfold'||event==='beat'){
       const open=event==='unfold';
       noise(.69,.242,'bandpass',1270,179,.627);
       noise(.15,.13,'highpass',250,2620,.91,.058);
       tone(open?169:115,47,.431,.176);
       paperVoice(5,open?8:5,.032,1.661,.066,side);
       if(open){
          paperVoice(0,5,.063,2.69,.09,-.41);
          // The pinched pages unzip, then the cords catch his weight.
          for(let i=0;i<4;i++)noise(.069,.061+i*.019,'bandpass',4060-i*453,974,.78,.042+.053*i);
          noise(.259,.327,'lowpass',1684,81,1.12,.337);
          noise(.089,.121,'bandpass',1875,3391,.84,.35);
       }
    }else if(event==='up'){
       tine(s(8),.052,0,.84);tine(s(11),.044,.074,.58);
    }else if(event==='thread'){
       const j=q.next-1,k=[3,5,6,8,9,12][j];
       tine(s(k),.074,0,1.94);paperVoice(j,k-3,.057,1.476,.067,-side);
       noise(.144,.102,'bandpass',820,2300,.81);
       if(grade===2)paperVoice(2,k+2,.111,1.16,.049,side);
    }else if(event==='turn'){
       noise(1.422,.126,'lowpass',646,227,.834);paperVoice(3,-2,0,3.71,.11,q.side*.364);
    }else if(event==='rescue'||event==='assist'){
       const win=event==='rescue';
       noise(.764,win?.31:.19,'bandpass',4380,196,.771);
       tone(189,37,.947,.287);
       for(let i=0;i<(win?6:3);i++)paperVoice(i,[-1,5,7,1,10,13][i],.08+i*.051,3.112,.067,(i%2?1:-1)*.419);
       if(grade===2)tine(s(12),.09,.349,2.824);
       if(!win)tine(s(9),.044,.937,1.388);
    }else if(event==='perch'){
       noise(.36,.12,'lowpass',878,121,.9);
       paperVoice(1,8,.02,2.333,.048,.216);paperVoice(3,0,.13,3.873,.068,-.22);
    }
 });
}
function sparkScore(q){
 firstFallSound(sparkFlight,q);
 replySound(sparkFlight,q);
 kindredSound(sparkFlight,q);
 eddaSalute(sparkFlight,q);
 const t=q.t;
 if(t<0)return;
 if(q.saveAge>=1.087&&!sparkFlight.bound){
    sparkFlight.bound=true;
    guardianVoice(0,.88);
 }
 if(!muted&&AC&&AC.state==='running'){
    const soft=1-ss(30.744,35.1,t),echo=sparkSlow(t);
    setLoop('wind',(.063+q.rush*.079+(!q.open?.061:0))*soft*(1-.766*echo),441+267*q.rush+92*Math.cos(t));
    setLoop('sea',.068*ss(18.482,24.22,t)*ss(38,36.1,t),484);
 }
 const step=Math.floor(t/.2875);
 if(step===q.sung)return;
 q.sung=step;
 hillVoices(()=>{
    const bar=step>>3,n=step%8;
    if(t>25.72&&t<sparkStrike+.36){
       if(n===0||n===4)tone(88,44,.297,.101);
       if(n===6)noise(.297,.067,'bandpass',340,1403,1.48);
       return;
    }
    if(t>35.11)return;
    const root=[-2,0,-1,1,-2,0,3,1,0,-1,-2,-3,0,1,3,0][bar%16];
    const tune=WX.tune,fray=+(t>21.22&&t<27.76);
    if(!n){
       paperVoice(3,root,0,2.836,.099,-.143);
       paperVoice(0,root+4,.173,2.114,.051,.236);
    }
    if((n%4===0||fray&&n%2===0)&&q.open)tone(87+fray*23,39,.252,.124);
    const i=(step+bar)%6;
    if(q.marks[i]||n===1||n===5||fray){
       const melody=root+4+Math.floor(tune[(step*3+1)%16]*4);
       paperVoice(q.marks[i]?i:4,melody+(n===5?3:0),0,.813,n===5?.046:.033,(i-2.5)*.231);
    }
    if(q.side&&n===6&&t<29)paperVoice(q.side>0?2:0,root+8,.075,1.19,.045,q.side*.441);
 });
}

/* Keep the island's own lamp phrase. Let the stamps answer it once,
   in the order they leave the bird's wing. A skip releases the bus. */
function summitAnswer(before,after,fall){
 const crosses=t=>before<t&&t<=after;
 if(crosses(1.383))hillVoices(()=>noise(.416,.099,'bandpass',850,2714,.617));
 if(crosses(4.351))hillVoices(()=>{
    tone(127,53,1.15,.106);
    noise(1.124,.143,'lowpass',283,1452,.72);
 });
 for(let i=0;i<fall.caught;i++)if(crosses(4.68+.123*i)){
    hillVoices(()=>{
       const pan=fall.side*(i-(fall.caught-1)*.5)*.214;
       paperVoice(i,[3,5,6,8,9,12][i],.012,1.96,i<fall.perfect?.057:.036,pan);
    });
 }
 if(fall.save===2&&crosses(5.524))hillVoices(()=>tine(scaleFor()(12),.046,0,1.7));
}

/* Sand, the glove closing, and a brass stud. A retry gets fresh cues.
   Do not play through a backlog on a seek or switch of coat. */
function plumeSound(f,t){
 const beat=t>=1.084?3:t>=.29?2:1;
 if(beat<=(f.pin||0))return;
 f.pin=beat;
 hillVoices(()=>{
    if(beat===1&&t<.128){
       tone(111,44,.142,.093);
       noise(.261,.096,'lowpass',1260,158,.541);
    }
    if(beat===2&&t<.421)noise(.122,.077,'bandpass',2554,754,1.371);
    if(beat===3&&t<1.218){
       const s=scaleFor();
       tone(1623,538,.052,.035,'triangle');
       tine(s(12),.067,.027,1.783);
       paperVoice(0,5,.071,1.776,.059,-.26);
    }
 });
}
