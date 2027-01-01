/* Shape the existing filtered noise bed in live play. On a retry
   the sound comes straight from the water under the hull. */
const seaEar={};
function shoreSound(p,coast,out){
 const r=Math.hypot(p.x,p.z),shore=sat(1-Math.abs(coast-r)/40);
 out.gain=0;out.hz=520;
 if(shore>0){
    // Listen to the same run-up as the sand at the nearest bearing.
    const k=coast/Math.max(1,r);
    const wash=beachWash(p.x*k,p.z*k,clock,tideHeave(SKY.u,SKY.rain));
    const edge=ss(.009,.318,wash);
    out.gain=shore*(.042+.086*edge);
    out.hz=383+342*edge;
 }
 const hull=p.state==='sail',swim=p.state==='swim';
 if(!hull&&!swim&&(p.state!=='glide'||p.y>4.7))return;
 if(!saltWater(p.x,p.z))return;
 const h=seaLevel(p.x,p.z,out);
 // Rate of change of wave height along the actual course. A boat
 // running with the swell is quieter than one cutting across it.
 const lift=out.vy+out.dx*p.vx+out.dz*p.vz;
 const crest=ss(-.27,1.84,lift);
 const speed=ss(.17,swim?4.78:18,p.speed);
 const close=hull||swim?1:speed*ss(4.1,.19,p.y-h);
 const rush=hull?.055+.059*speed+.046*crest:
    swim?.061+.033*speed+.029*crest:.052+.057*crest;
 const spray=hull?447+341*speed+474*crest:swim?421+179*speed+207*crest:926+443*crest;
 out.gain=lerp(out.gain,Math.max(out.gain,rush),close);
 out.hz=lerp(out.hz,spray,close);
}
