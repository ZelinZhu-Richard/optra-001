/* The red stamp lifts off the envelope as a tiny folded lantern.
   Its last pose is the one the player can reach in the world. */
function wishUnseal(){
 return mode==='delivery'&&waking?.id==='parcel'&&canUseGifts()&&!hasGift('seal')&&
    wishKnown(journal,STAT)&&!journal.wick.coast?.lit;
}
function wishArc(t,door){
 const u=ss(.036,1.614,t),ease=ss(2.061,3.591,t);
 const sway=ss(1.496,2.347,t);
 const span=ss(.469,1.579,camera.aspect);
 const tip=crewV((-.451+sway*.733)*span,.339+.238*Math.sin(5.793*t),-6.24-.433*(1-span))
    .applyQuaternion(camera.quaternion).add(camera.position);
 const a=crewV(waking.x+1.153,waking.y+2.081,waking.z+.284);
 a.lerp(tip,u);
 const rise=Math.sin(u*Math.PI);
 a.y+=rise*6.486;a.x+=rise*2.141;a.z+=rise*2.957;
 a.lerp(door,ease);a.y+=Math.sin(ease*Math.PI)*2.086;
 return a;
}
function wishMaker(v){
 if(CALM)return wishWait(v,1.153,1);
 const t=filmT-exchangeLength,r=v.crab.root;
 if(t<0){
    const stamp=handoffPage[MAIL.indexOf(waking)];
    const p=stamp.localToWorld(crewV(0,-.017,.081));
    const lift=ss(-.594,-.017,t);
    p.y+=.394*lift;p.x-=.283*lift;p.z+=.181*lift;
    r.position.copy(p);r.scale.setScalar(.147*lift);
    r.rotation.set(.121,.526,-.193*lift,'YXZ');
    wishClaws(v.crab,t+.607,lift,0);
    v.shine.dot(p.x,p.y,p.z,.182+lift*.943,0xffaf25,.784*lift);
    return;
 }
 if(t>3.606)return wishWait(v,clock,1);
 const home=wishHome(clock),land=ss(2.061,3.591,t),p=wishArc(t,home);
 const pop=Math.sin(Math.PI*ss(.211,1.643,t));
 const turn=Math.atan2(camera.position.x-p.x,camera.position.z-p.z);
 const yaw=turn+angDiff(Math.atan2(P.x-p.x,P.z-p.z),turn)*land;
 const wink=Math.sin(Math.PI*ss(1.517,2.624,t));
 const t0=clock+t-3.596;
 const size=lerp(.147,.747,ss(.036,1.083,t))+.106*pop;
 r.position.copy(p);
 r.scale.set(size,size*(1+.28*pop),size);
 r.rotation.set(.057-.297*pop+.108*wink,yaw+TAU*ss(.219,1.496,t),
    .047*Math.sin(2.91*t0)-.282*pop+.204*wink,'YXZ');
 wishClaws(v.crab,t0,.264+.293*Math.sin(t0*2.189)+.976*wink,0);
 // One claw answers the maker's wave just before the descent.
 v.crab.arms[0].arm.rotation.z-=wink*(.641+.331*Math.sin(t*16));
 v.shine.dot(p.x,p.y,p.z,8.964*size,0xff870b,.604+pop*.253);
 if(t>3.51)return;
 let a=p;
 for(let i=1;i<=21;i++){
    const f=i/21,k=(1-f)*ss(.02,.396,t)*ss(3.509,3.041,t);
    const b=wishArc(t-.027*i,home);
    wickStitch(v,a,b,.073*k,.041*k,0xff9d2f,.872*k);
    if(i%2){
       const d=i*2.39+4*t;
       v.lines.star(b.x+.443*Math.sin(d),b.y+.582*Math.cos(d),b.z,.057*k,.189*k,0xffffb3,k,d);
    }
    a=b;
 }
}
