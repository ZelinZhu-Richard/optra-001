/* One soft snap as a loose cord goes taut. Keep clear of the
   much brighter stamp when the letter actually crosses the ring. */
function pilotNote(side){
 hillVoices(()=>{
    const out=OUT;
    try{
       if(AC.createStereoPanner){
          const ear=AC.createStereoPanner();
          ear.pan.setValueAtTime(side*.51,AC.currentTime);
          ear.pan.linearRampToValueAtTime(0,AC.currentTime+.159);
          ear.connect(out);OUT=ear;
       }
       noise(.061,.093,'bandpass',1080,3312,1.16);
       noise(.118,.052,'highpass',3742,2645,.841,.038);
       tone(468,856,.104,.033,'sine',.015);
    }finally{OUT=out;}
 });
}
