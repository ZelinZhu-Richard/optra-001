/* The island's punched-paper orchestra. Play the day on the way out.
   On the far side the reply reads those intervals backwards in a
   lower register. Every successful stamp adds a bright upper partial. */
function turnAudio(r,dt){
 if(!AC||muted||AC.state!=='running')return;
 const {q,part,watch}=r;
 const sea=turnWater(q.s);
 if(r.notes?.seed!==q.seed){
    const w=makeWeather('endless/'+q.seed);
    r.notes={seed:q.seed,pitch:scaleFor(w),line:tuneLine(w)};
 }
 const c=r.notes.pitch;
 if(part==='desk'||part==='end'){
    setLoop('wind',.056,415);setLoop('sea',.063,232);
    return;
 }
 if(part==='enter'||part==='return'){
    if(r.cue!==part){
       r.cue=part;
       if(part==='return'){
          r.chimes=0;
          if(q.both===6){
             // Strike the stamps from this very route as the paper opens.
             noise(2.1,.287,'lowpass',149,915,.4);
             tone(c(0)*.5,c(0)*.5,3.842,.106,'sine',0,.61);
          }else sfx('letter');
       }
       else sfx('spool');
    }
    if(part==='return'&&q.both===6){
       const beat=Math.floor((r.age-.34)/.423);
       if(beat>=r.chimes&&beat<12){
          r.chimes=beat+1;
          const seal=q.gates[beat];
          const step=4+Math.round(seal.dx/9)+Number(seal.dh>0)*2;
          const pitch=c(beat===11?10:step+(beat>=6?5:0));
          tine(pitch,.098,0,beat===11?2.2:1.67);
          if(beat===2){
             noise(1.439,.236,'lowpass',293,1782,.57);
             noise(.854,.076,'bandpass',3728,868,1.33,.114);
          }
          if(beat===6||beat===11)tone(c(0),c(5)*.5,2.91,.072,'sine',0,1);
       }
    }
    setLoop('sea',.046,234);setLoop('roar',0,181);
    setLoop('wind',.129,291+r.age*82);return;
 }
 if(part!=='fly'||r.lock)return;
 r.cue='';
 const gust=q.boost/rollSpan;
 setLoop('wind',(.172+.091*gust)*(1-.71*sea),287+377*gust+103*Math.abs(q.bank));
 setLoop('sea',.047+.251*sea,288+241*sea);
 setLoop('roar',.037+.083*gust+.039*sea,182+79*sea);
 if(!CALM&&r.boosted!==q.spent){
    r.boosted=q.spent;
    noise(.56,.169,'bandpass',282,2114,1.41);
    noise(.48,.247,'lowpass',571,119,.481,.16);
    tone(175,383,.31,.039,'sine',.003,.4);
 }
 if(r.bound!==q.next){
    r.bound=q.next;
    const m=q.marks[q.next-1];
    if(m){
       const pitch=5+((q.next+2)%5);
       if(m.value){
          sfx('fold');tine(c(pitch),.134,.014,1.42);
          if(m.value===2)tine(c(pitch+2),.076,.081,1.13);
          if(m.paired)tine(c(pitch+5),.06,.169,1.81);
       }else noise(.184,.064,'bandpass',355,91);
    }
 }
 // Advance through the existing set of island notes one at a time, so
 // pausing, seeking or playing at half speed leaves no queued phrase.
 const t=Math.floor(q.time/.327);
 if(r.beat===t)return;
 r.beat=t;
 const right=q.s>=TURN_SPAN,line=r.notes.line;
 const j=t%line.length;
 const n=line[right?line.length-1-j:j];
 const k=watch?.8:1;
 if(t%8===0)tone(c(t%16===0?0:2)/2,c(t%16===0?0:2)/2,2.61,.048*k,'sine',0,1);
 if(n!=null){
    const pitch=c(n+(right?0:5));
    tine(pitch,.044*k,0,1.76);
    if(q.streak>2&&t%4===0)tine(pitch*1.496,.027*k,.16,1.63);
 }
}
