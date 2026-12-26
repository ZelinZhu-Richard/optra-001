/* The house beyond the wheel. Both halves of its roof are traversable
   slopes. The island and the gallery share a mark in gilt wire. Keep
   the centre line from the landing to the door open for the player. */
function crewFerrymansHouse(f){
 const r=CREW_RECEIVER,g=CREW_READER;
 const home=f.address={
    house:{x:r.x,y:r.y,z:r.z-12.77},
    box:{x:r.x+1.589,y:r.y+.061,z:r.z-1.713},
    pigeon:{x:g.x+1.363,y:g.y,z:g.z-.971}
 };
 const {house:h,box,pigeon}=home;
 f.zone=7;
 const kind='address';
 const part=(x,top,z,w,d,base=0,slopeX=0)=>{
    return crewBlock(f,h.x+x,h.y+top,h.z+z,w,d,{kind,base:h.y+base,slopeX});
 };
 part(0,4.179,0,10.381,8.391);
 // The decorative verge overhangs the footprint by 54 cm.
 for(const dir of [-1,1]){
    part(dir*2.865,6.395,0,5.73,9.32,3.965,-dir*4.43/5.73);
 }
 part(2.874,9.58,-1.06,1.316,1.189,5.163);
 part(0,.596,5.07,7.62,2.33);
 part(0,.294,6.466,3.478,.57);
 crewBlock(f,box.x,box.y+1.718,box.z,1.207,.921,{kind,base:box.y,bevel:.091});
 crewBlock(f,pigeon.x,pigeon.y+2.202,pigeon.z,1.946,.952,{kind,base:pigeon.y,bevel:.092});
}

/* Twilight lingers for an unhurried walk back from the last address,
   then blends into the live sky. Nothing skips the tide or a tray. */
function crewLanternEvening(c,elapsed){
 if(elapsed<0||elapsed>12480)return;
 const halo=1-ss(9060,12480,elapsed);
 c.sun*=1-halo;c.rain*=1-halo;
 c.night=lerp(c.night,.976,halo);
}
