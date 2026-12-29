/* The Dragon Stair. Distance along the scales in metres. The ribbon
   starts at the shrine, passes under the Lantern Line, rises above the
   breakwater, then doubles back above the cliffs to the brass lamp. */
const stairTail={x:-38.5,z:-134.148};
const stairHead=335;
const stairCurve={launch:[0,stairTail.x,5.936,stairTail.z,.73,.43,-.52]};
const stairSpine=[
 [26,-21,22,-146,.86,.55,-.226],
 [61,8,34,-146,.881,.36,.319],
 [86,24,44,-128,.133,.68,1],
 [110,12,62,-108,-.923,.568,.438],
 [139,-16,73,-109,-.974,.286,-.359],
 [179,-54,88,-124,-.993,.389,-.136],
 [209,-82,99,-112,-.594,.38,.838],
 [240,-81,107,-83,.636,.167,.711],
 [267,-56,118,-75,.93,.593,-.281],
 [293,-31,133,-86,1.107,.526,-.178],
 [313,-11,138,-79,.682,-.288,.913],
 [stairHead,-7.26,122.96,-57,-.018,-.33,.91]
];
// starRoute uses seconds. One second on this curve is a metre of
// forward travel, independent of how quickly the courier is running.
for(const k of stairSpine)k[0]/=STEP;
function stairAxis(s,t){
 const p=starRoute(stairCurve,s/STEP,stairSpine);
 const room=ss(0,21,s)*ss(stairHead,stairHead-18,s);
 const phase=1.48*t-s*.181;
 const sway=room*.836*Math.sin(phase*.83);
 const x=Math.cos(p.yaw),z=-Math.sin(p.yaw);
 return {x:p.x+x*sway,y:p.y+room*.71*Math.sin(phase),z:p.z+z*sway,
    dx:x,dz:z,yaw:p.yaw,pitch:p.pitch,camber:room*.08*Math.sin(phase+.91)};
}
function stairFoot(p,lane,y=0){
 return {x:p.x+lane*p.dx,y:p.y+p.camber*lane-.023*lane*lane+y,z:p.z+lane*p.dz,yaw:p.yaw};
}
