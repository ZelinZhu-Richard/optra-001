/* Short folds of paper pass both ears, once on the approach and
   once as the two flights peel apart. A scrub makes no sound. */
function kindredSound(f,q){
 const last=f.heardWings;
 f.heardWings={tick:q.tick,t:q.t};
 if(CALM||!q.open||!last||last.tick>=q.tick||q.tick-last.tick>24)return;
 const pass=time=>last.t<time&&time<=q.t;
 const part=pass(6.142),roll=q.marks[1]===2&&pass(8.913);
 if(!(part||roll||pass(q.opened+1.271)))return;
 hillVoices(()=>{
    const out=OUT;
    try{
       for(const d of [-1,1]){
          if(roll&&q.side!==d)continue;
          if(AC.createStereoPanner){
             const ear=AC.createStereoPanner();
             ear.pan.setValueAtTime(d*(part?.18:.91),AC.currentTime);
             ear.pan.linearRampToValueAtTime(d*(part?.93:roll?-.17:.33),AC.currentTime+.562);
             ear.connect(out);OUT=ear;
          }
          // The downstroke moves more air. The return is a dry rustle.
          const beats=roll?2:3;
          for(let i=0;i<beats;i++){
             const at=i*(roll?.187:.146)+(d>0?.076:0);
             const gain=(roll?.127:part?.091:.12)*(1-.189*i);
             noise(.171,gain,'bandpass',d>0?2163:1761,347,.951,at);
             noise(.082,.483*gain,'highpass',1423,3720,.76,at+.073);
          }
       }
    }finally{OUT=out;}
 });
}
