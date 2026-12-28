function orielBridge(b,a,c){
 b.position.set(a.x,a.y,a.z);
 V3.set(c.x-a.x,c.y-a.y,c.z-a.z);
 b.scale.y=Math.max(.012,V3.length());
 b.quaternion.setFromUnitVectors(UPV,V3.normalize());
}
function orielStride(j,n,b){
 const t=b.t,spin=.457*Math.sin(t*.618)+.269*b.curl;
 const base={...b,yaw:b.yaw+spin,roll:b.roll*.26,pitch:-.083+.11*Math.sin(t*1.681)-b.lean*.219};
 j.body.position.set(b.x,b.y,b.z);j.body.rotation.set(base.pitch,base.yaw,base.roll,'YXZ');
 for(let i=0;i<4;i++){
    const d=i%2?1:-1,fore=i<2;
    const h=noonJoint(base,(fore?2.85:2.456)*d,-3.432,fore?-3.119:-12.498);
    const step=Math.sin(t*1.827+.592+d*1.65);
    let e,f;
    if(fore){
       f=noonFoot(n,b,d);
       const muscle=noonJoint(b,5.37*d,-6.21+step*1.251+f.up*3.156,-3.53);
       // The elbow unfolds as the paw reaches all the way to the print.
       const reach=sat((distanceTo(h,f)-8.131)/6.434);
       e={x:lerp(muscle.x,(h.x+f.x)*.5,.75*reach),
          y:lerp(muscle.y,(h.y+f.y)*.5,.17*reach),
          z:lerp(muscle.z,(h.z+f.z)*.5,.924*reach)};
    }else{
       e=noonJoint(base,3.471*d,-5.691+step,-14.696-1.657*step);
       f=noonJoint(base,3.403*d,-8.531-.627*step,-12.184+step*2.24);
       f.y+=Math.max(0,noonCoast(f.x,f.z)+.694-f.y)*ss(.38,.81,b.rise)*ss(.52,.13,b.fall);
       e.y=Math.max(e.y,f.y+.815);
    }
    const ankle={x:f.x-.83*Math.sin(b.yaw),y:f.y+.72,z:f.z-.83*Math.cos(b.yaw)};
    orielBridge(j['upper'+i],h,e);orielBridge(j['wrist'+i],e,ankle);
    const foot=j['paw'+i];
    foot.scale.setScalar(fore?1.073:.81);
    foot.position.set(f.x,f.y,f.z);
    foot.rotation.set(fore?.274+.13*step-.91*f.up-.212*f.hit:.096-.22*step,
       (fore?b.yaw:base.yaw)+.127*d,.189*d*(fore?1-f.hit:.59),'YXZ');
 }
}
