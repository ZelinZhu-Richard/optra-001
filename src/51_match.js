/* The glint at the end of a thrown match is a short simulation of the
   same object Tuck releases. Keep today's breeze, gusts and lift. Never add
   the preview to THINGS or give it any effect on the live fire grid. */
let onMatchCast=()=>{};
function matchLaunch(yaw,pitch){
  const dx=-Math.sin(yaw),dz=-Math.cos(yaw);
  const speed=12*Math.cos(pitch);
  // A small extra flick of the wrist on high throws. Ground throws
  // and the long horizontal throw at the thorns keep their old arcs.
  const high=ss(.32,1,pitch);
  return {
    x:P.x+dx*.6,y:P.y+1.35,z:P.z+dz*.6,
    vx:dx*speed+P.vx*.5,vz:dz*speed+P.vz*.5,
    vy:3.2+Math.max(-2,Math.sin(pitch)*12)+high*1.71
  };
}
function threadDistance(p,r){
  const t=r.t,dx=t.x-r.x,dy=t.y-r.y,dz=t.z-r.z;
  const u=sat(((p.x-r.x)*dx+(p.y-r.y)*dy+(p.z-r.z)*dz)/Math.max(.0001,dx*dx+dy*dy+dz*dz));
  return Math.hypot(p.x-r.x-dx*u,p.y-r.y-dy*u,p.z-r.z-dz*u);
}
function catchesThread(p,r,radius=.88){
  return !r.cut && !r.t.gone && Math.abs(p.x-r.x)<12 && Math.abs(p.z-r.z)<12 &&
    threadDistance(p,r)<radius && clearLine(p.x,p.y,p.z,r.t.x,r.t.y+.14,r.t.z);
}
const inReachOfWick=()=>!STAT.done&&P.state==='ground'&&horiz(P,LAMP)<=3.3&&Math.abs(P.y+1.9-LAMP.y)<.7;
function matchFlight(yaw=IN.cam,pitch=IN.pitch){
  const p={...KIND.match,...matchLaunch(yaw,pitch),wet:0,burning:1};
  const points=[[p.x,p.y,p.z]],r=ROPES[0];
  const pages=journal.pages;
  const nearString=r&&!r.cut&&(horiz(p,r)<18||pages?.far&&
     (horiz(pages.home,r)<18||horiz(pages.far,r)<18));
  // Predict the moving attachment as well as the match. A side wind
  // can swing the bottom of the thread by over a metre in one lob.
  const cord=nearString?{...r,t:{...r.t}}:null;
  let contact='air',steps=0,miss=Infinity;
  for(let i=1;i<=120;i++){
    if(pages?.far){p.ox=p.x;p.oy=p.y;p.oz=p.z;}
    const collision=stepBall(p,p,1/60);
    if(pages?.far)facingSpark(p,false);
    steps=i;
    if(p.afloat||p.wet)contact='water';
    if(cord){
      stepBall(cord.t,cord.t,1/60);constrainRope(cord.t,cord);
      miss=Math.min(miss,threadDistance(p,cord));
      if(contact==='air' && catchesThread(p,cord,.724))contact='string';
    }
    if(collision&&contact==='air'){
      contact='land';
      if(p.via&&!STAT.done&&horiz(p,LAMP)<2.19&&Math.abs(p.y-LAMP.y)<2.2)contact='wick';
      for(const h of PLANTS)if(!h.gone&&h.kind==='thicket'&&horiz(p,h)<h.r+.48&&Math.abs(p.y-h.y)<h.r+.86){
         contact=h.wet>.47?'damp':'thorn';break;
      }
    }
    if(i%3===0 || contact!=='air')points.push([p.x,p.y,p.z]);
    if(contact!=='air')break;
  }
  return {points,contact,steps,miss,via:p.via};
}
