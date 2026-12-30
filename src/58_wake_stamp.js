/* A movie is also a ticket to Three Cuts. This identifies one specific
   fixed-clock crossing. No movie frames, URLs or supplied code are opened. */
function wakeCutStamp(){
 const b=new Uint8Array(10+2*wakeReelHands.length);
 b.set([68,84,1,24,1,188]); // DT 1, 24 fps, 444 frames before flight
 const view=new DataView(b.buffer);
 view.setUint16(6,wakeReelEnd);
 view.setUint16(8,120);
 wakeReelHands.forEach((v,i)=>view.setInt16(10+i*2,v));
 return b;
}
function wakeCutRead(b){
 if(!(b instanceof Uint8Array)||b.length!==10+2*wakeReelHands.length)return false;
 return wakeCutStamp().every((v,i)=>v===b[i]);
}
