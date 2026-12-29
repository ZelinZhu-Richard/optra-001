/* The bass call belongs to Edda in Hushlight. Only a stroke can
   bring the little whale's higher reply. Seeking is silent. */
function eddaSalute(f,q){
 const book=f.spout,m=f.spray;
 if(!book||!m||f.board||CALM)return;
 const last=book.heard;
 book.heard={stage:m.stage,tick:q.tick,grade:m.grade};
 if(!last||q.tick<=last.tick||q.tick-last.tick>24)return;
 const rise=Math.max(1.72,q.opened+.179-eddaOffset(q));
 const hail=last.stage<rise&&m.stage>=rise;
 const ring=last.stage<3.125&&m.ready===2;
 const answer=!last.grade&&m.grade;
 if(!hail&&!ring&&!answer)return;
 hillVoices(()=>{
    if(hail)libraryVoice(false,.674);
    if(ring)tine(scaleFor()(7),.057,0,.736);
    if(answer){
       libraryVoice(true,m.grade===2?.661:.412);
       noise(.731,.108,'bandpass',164,3426,.71,.081);
       if(m.grade===2)for(let i=0;i<5;i++){
          const x=.073*i;
          noise(.177,.046,'bandpass',743+361*i,2046,.802,x+.198);
       }
    }
 });
}
