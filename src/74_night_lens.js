/* Hold the runner low enough to see the next two decks. The mast is
   fixed to the boat, so turning around on a plank never spins the view. */
function ferryShot(q,p,aspect,start){
 const t=q.tick*STEP,v=q.helm*STEP;
 const tall=ss(1.471,.531,aspect),arrival=q.phase==='arrival';
 const rise=q.calm?1:ss(.58,1.612,t),deck=q.calm?1:ss(2.073,3.842,t);
 const join=start&&!q.calm?ss(0,1.586,t):1;
 const leap=ss(0,1.155,v),dive=ss(1.384,2.528,v)*ss(5.596,3.561,v);
 const night=ss(3.147,6.51,v),pier=ss(8.07,10.237,v);
 const at=ferrySpot(q,q.s),ahead=ferrySpot(q,Math.min(q.s+6.68,ferryLength+.44));
 const bow=Math.atan2(ahead.x-at.x,ahead.z-at.z);
 const axis=ferryAxis+Math.PI;
 const dir=axis+angDiff(at.yaw+Math.PI,axis)*.47+angDiff(bow+Math.PI,axis)*.53;
 const floor=q.phase==='deck'?lerp(at.y,p.y,q.calm?.314:.462):p.y;
 const arc=rise*(1-deck);
 const show=leap*(1-night);
 const body=axis+(dir-axis)*deck*(1-leap);
 const salute=ss(.061,2.584,v),riseOver=ss(2.79,6.743,v);
 let face=body+(q.calm?0:(.621-1.228*tall)*arc-2.834*salute*(1-riseOver));
 face+=angDiff(p.yaw,body)*night;
 let span=7.38+16.54*arc+9.877*show-.823*dive+6.027*tall*show+2.8*tall+1.452*night-3.13*pier;
 let height=4.247+1.16*tall+6.46*arc-1.54*leap+4.515*dive+2.518*night-3.374*pier;
 const fwd=2.891+2.512*arc+.929*leap+1.464*dive-3.113*pier;
 const side=arrival?0:q.lane*(1-leap)*.297;
 let tx=-Math.sin(body+angDiff(p.yaw,body)*night)*fwd-side*Math.cos(body);
 let tz=-Math.cos(body+angDiff(p.yaw,body)*night)*fwd+side*Math.sin(body);
 let ty=1.181+(floor-p.y)-3.578*arc-1.139*leap-1.74*dive+1.237*night;
 const head=q.bones[0],look=show*ss(3.661,2.385,v)*.413;
 const weight=look*Math.min(1,lerp(22,11.612,tall)/Math.max(.1,Math.hypot(head.x-p.x,head.z-p.z)));
 tx=lerp(tx,weight*(head.x-p.x),show);tz=lerp(tz,weight*(head.z-p.z),show);
 ty=lerp(ty,1.482+look*clamp(head.y-p.y,-10.214,9.574),show);
 let fov=56.19+tall*9.45+arc*5.072+leap*6.216-pier*6.86;
 height+=floor-p.y;
 if(join<1){
    const a=Math.atan2(start.x,start.z);
    face=a+angDiff(face,a)*join;
    span=lerp(Math.hypot(start.x,start.z),span,join);
    height=lerp(start.y,height,join);
    tx=lerp(start.tx,tx,join);ty=lerp(start.ty,ty,join);tz=lerp(start.tz,tz,join);
    fov=lerp(start.fov,fov,join);
 }
 const x=p.x+span*Math.sin(face)-side*Math.cos(body);
 const z=p.z+span*Math.cos(face)+side*Math.sin(body);
 const roll=q.calm?0:join*(.051*arc-.077*dive-.053*q.bank*night*(1-pier));
 return {x,y:p.y+height,z,tx:p.x+tx,ty:p.y+ty,tz:p.z+tz,roll,fov};
}
function ferryDusk(q){
 if(!['play','pause','photo'].includes(mode))return;
 const t=q.tick*STEP,v=q.helm*STEP;
 const sky=q.isle?q.isle.sail*STEP:0;
 const k=q.calm?.844:q.isle?ss(7.933,4.887,sky):ss(.07,2.379,t)*ss(10.247,6.496,v);
 const night=q.calm?.829:q.isle?ss(5.967,1.617,sky)*lerp(ss(5.911,3.437,v),1,ss(0,181,q.isle.time)):ss(1.94,4.872,t)*ss(5.911,3.437,v);
 const wash=(c,m,n)=>c.lerp(tmpB.setHex(m).lerp(tmpA.setHex(n),night),k);
 const angle=2.849-.061*night;
 U.uSun.value.lerp(V3.set(-Math.sin(angle),.167,-Math.cos(angle)).normalize(),k).normalize();
 wash(U.uSky0.value,0xffbf72,0xff9586);
 wash(U.uSky1.value,0xf6855d,0x755a9b);
 wash(U.uSky2.value,0x254280,0x071143);
 wash(scene.fog.color,0xff9f7a,0x78539a);
 wash(U.uSunCol.value,0xffdc91,0xffdaa8);
 wash(hemi.color,0xffedd1,0xa7d8ff);
 wash(hemi.groundColor,0xd47975,0xa573ce);
 wash(sun.color,0xffdfa7,0xffccb2);
 hemi.intensity=lerp(hemi.intensity,2.613-.616*night,k);
 sun.intensity=lerp(sun.intensity,3.193-.494*night,k);
 scene.fog.far=lerp(scene.fog.far,469,k);
 U.uDusk.value=lerp(U.uDusk.value,.167+.418*night,k);
 if(q.isle){
    const h=(q.calm||q.isle.direct?1:ss(0,214,q.isle.time))*ss(5.738,1.45,sky);
    hemi.color.lerp(tmpA.setHex(0x7993ef),h);
    hemi.groundColor.lerp(tmpA.setHex(0x9657e4),h);
    sun.color.lerp(tmpA.setHex(0xff9260),h);
    sun.intensity*=1-.381*h;
    hemi.intensity*=1-.231*h;
    U.uSky2.value.lerp(tmpA.setHex(0x071038),h);
    U.uDusk.value=lerp(U.uDusk.value,.831,h);
 }
}
