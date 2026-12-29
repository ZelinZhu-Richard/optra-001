/* The first note is a call from outside the frame. Chase the reply
   from the approaching animal into the centre of the stereo image. */
function replySound(f,q){
 const duet=f.reply,v=f.pair;
 if(!duet)return;
 const last=duet.heard;
 duet.heard={t:q.t,age:v?.age??-1,tick:q.tick};
 if(!v||!last||last.tick>=q.tick||q.tick-last.tick>24)return;
 const t=q.t;
 const invite=last.t<replyAsk&&t>=replyAsk;
 const silver=last.t<replySilver-.394&&v.window===2;
 const answer=last.age<0&&v.age>=0;
 const sky=v.paired&&last.t<19.368&&t>=19.368;
 if(!(invite||silver||answer||sky))return;
 hillVoices(()=>{
    const out=OUT;
    try{
       if(AC.createStereoPanner){
          const pan=AC.createStereoPanner();
          pan.pan.setValueAtTime(-q.side*(sky?.26:.663),AC.currentTime);
          pan.pan.linearRampToValueAtTime(answer?q.side*.43:0,AC.currentTime+(sky?.246:.58));
          pan.connect(out);OUT=pan;
       }
       if(answer){
          noise(.658,.173,'bandpass',378,2571,.74,.031);
          noise(.484,.276,'lowpass',2107,126,1.08,.427);
          tone(142,45,.496,.13,'sine',.383,.16);
          if(v.gold){
             tone(2261,718,.081,.062,'triangle',.02);
             tine(scaleFor()(11),.046,.062,.835);
          }
       }else if(silver){
          noise(.155,.096,'highpass',514,3683,1);
          tine(scaleFor()(9),.049,.014,.649);
       }else replyCallVoice(v.blue,sky);
    }finally{OUT=out;}
 });
}
function replyCallVoice(blue,sky){
 if(blue){
    // A hollow call through the reeds.
    tone(346,686,.311,sky?.044:.086,'sine',0,.72);
    tone(692,478,.429,sky?.03:.042,'sine',.205,.57);
    noise(.537,.061,'bandpass',446,1844,3.8);
 }else{
    // Three bubbles under Marble's gills.
    for(let i=0;i<3;i++){
       const at=i*.089;
       tone(383+i*122,1026+i*257,.094,sky?.046:.081,'sine',at,.48);
       noise(.09,.056,'bandpass',2183,942,1.48,at);
    }
 }
}
function wingmateSound(w,what){
 hillVoices(()=>{
    if(what==='call'){replyCallVoice(w.side<0,false);return;}
    const star=w.paired;
    if(star===3||star===5){
       noise(.417,.084,'bandpass',1728,421,1.41);
       replyCallVoice(w.side<0,true);
    }
    tine(scaleFor()(7+w.q.hit),star===5?.061:.031,.111,.584);
 });
}
