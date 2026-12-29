/* The post boat's run between South Bell and Flyleaf. The turn at each
   end is under water. Use island seconds so a photo holds both the spray
   and the fish, and the same sea greets Tuck after a trip to the desk. */
let wakeSwimmer=null;
function wakeCoast(t,viewer,calm){
 const u=TAU*t/48,s=Math.sin(u),c=Math.cos(u),leg=Math.abs(c);
 const x=97*s,z=252-17.6*c;
 const lift=ss(.805,.998,leg),dive=ss(.691,.403,leg);
 const shy=ss(23,9,Math.hypot(viewer.x-x,viewer.z-z));
 const depth=Math.max(shy,dive);
 const y=.31+lift*(calm?5.726:11.143)+Math.sin(12*u)*.77-26*depth;
 const heading=Math.atan2(97*c,17.6*s);
 const wave=.135*Math.cos(u*8+.119),leap=-s*c*ss(.718,.907,leg)*(calm?1.17:1.724);
 return {x,y,z,heading,lift,depth,pitch:.131+wave+leap,roll:.237*Math.sin(7*u)};
}
function wakeSwim(live){
 const b=journal.wick?.wake;
 if(wakeSwimmer)wakeSwimmer.root.visible=false;
 if(!live||!b?.show||P.z<22||Math.abs(P.x)>324||P.z>451||
    isHeronZone()||wingGlass.active||passage||airborneShoal)return;
 const t=clock,p=wakeCoast(t,P,CALM);
 if(p.depth>.856)return;
 if(!wakeSwimmer){
    const root=branch(scene),fin=finRig(true);root.add(fin.mesh);
    wakeSwimmer={root,fin,sea:root,lines:chaseInk(root,31,624),shine:chaseGlows(root,33,32)};
 }
 const v=wakeSwimmer,r=v.fin,m=r.mesh;
 v.root.visible=true;
 m.position.set(p.x,p.y+waveAt(p.x,p.z,t,SKY.u,SKY.rain,8),p.z);
 m.scale.setScalar(1.49);
 m.rotation.set(-p.pitch,p.heading,p.roll,'YXZ');
 finBend(r,t,.118+.069*Math.cos(t*1.314),.471+.529*p.lift,
    .354*Math.cos(t*.92),.874+.35*p.lift);
 m.updateMatrixWorld(true);
 v.lines.clear();v.shine.clear();
 finBreakers(v,r,t,{island:true,surge:CALM?.097:.194+.542*p.lift});
 v.lines.finish();v.shine.finish();
}
// In the letter, Sea glass remembers the unbound night boat. She can fly
// at last. Leave the other two rays in formation on their original line.
function wakeInTheSky(a,f,t,salute){
 const r=a.fin,m=r.mesh;
 sparkFloat(m,f);
 m.scale.setScalar(f.size*(1.081+.116*salute));
 m.rotation.set(-f.pitch+.107*Math.sin(f.beat),Math.PI+f.yaw,-f.bank,'YXZ');
 finBend(r,t,.112+.123*salute,.892,.497*Math.sin(1.419*t)+a.d*.259,.062+.334*salute);
}
