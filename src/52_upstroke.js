
/* The organ gives the letter a pair of bending wing bones. One beat
   per landing. The lift comes from beating downward after drawing up,
   so folding the page too soon really does cut the stroke short. */
const beatSpan=1.176;
const knowsBeat=()=>!!trip.noon||!passage&&tideOpen()&&ringing('rook');
const canBeat=()=>(knowsBeat()&&!trip.beaten||!!solarFeather())&&P.state==='glide'&&P.stam>6&&!P.tired&&
 P.fade<=0&&P.stun<=0&&P.burning<=0&&!P.carry&&!P.on;
function rookBeat(dt){
 if(!knowsBeat()&&!trip.road?.ride&&!trip.road?.fanned)return;
 if(P.state!=='glide')trip.beat=0;
 else if(trip.beat>0)trip.beat=Math.max(0,trip.beat-dt);
 if(trip.beaten){
    if(P.fade>0||isSailing()||P.state==='ground'&&P.ny>.61||P.state==='swim'){
       trip.roost+=dt;
       if(trip.roost>=.265||P.fade>0){trip.beaten=false;trip.roost=0;}
    }else trip.roost=0;
 }
 if(!IN.grab||IN.jump||IN.drop||IN.use||!canBeat())return;
 IN.grab=0;if(!solarBeat())trip.beaten=true;trip.beat=beatSpan;
 P.dive=0;P.vy=Math.max(4.33,P.vy);
 spend(5);
 if(trip.noon)trip.noon.stats.beats++;
 onGift('upstroke');
}
function beatLift(air,wake=false){
 if(!(trip.beat>0&&(wake||knowsBeat()||trip.road?.fanned)))return;
 const age=beatSpan-trip.beat;
 const k=ss(0,.264,age)*ss(0,.574,trip.beat);
 const lift=Math.max(0,k*28.92-air.y);
 air.y+=lift;air.lift+=lift;
 // Pulling up cuts sideways drift while leaving normal steering intact.
 air.x*=1-k*.69;air.z*=1-k*.69;
}
function beatPose(remaining=trip.beat){
 if(!remaining)return 0;
 const u=beatSpan-remaining;
 return ss(0,.195,u)-1.79*ss(.184,.487,u)+.91*ss(.5,.934,u)-.12*ss(.88,beatSpan,u);
}
