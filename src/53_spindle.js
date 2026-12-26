/* The miller's climbing thread is measured against the playable surface.
   Find each little brass eyelet on the actual fold, not an ideal cylinder. */
const spoolLevels=[1.3,22.3,45.3,69.3];
const spools=RESTS.slice(-3).map((tab,i)=>{
  const sx=Math.sin(tab.yaw),sz=Math.cos(tab.yaw);
  function pin(y){
    let lo=[18,10,2][i],hi=[29,21,14][i];
    for(let k=0;k<14;k++){
      const r=(lo+hi)*.5;
      if(groundAt(SPINDLE.x+sx*r,SPINDLE.z+sz*r)<y)hi=r;else lo=r;
    }
    const r=hi+.09;
    return {x:SPINDLE.x+sx*r,y,z:SPINDLE.z+sz*r};
  }
  const bottom=spoolLevels[i],top=spoolLevels[i+1];
  const eyelets=Array.from({length:13},(_,k)=>pin(lerp(bottom+1.48,top-.86,k/12)));
  const foot=pin(bottom+.1);
  return {tab,foot,bottom,top,eyelets,sx,sz};
});
function restingOnTab(p=P){
  if(p.state!=='ground')return null;
  for(const tab of RESTS){
    if(Math.abs(p.y-tab.y)>.22)continue;
    const dx=p.x-tab.x,dz=p.z-tab.z,a=Math.cos(tab.yaw),b=Math.sin(tab.yaw);
    if(Math.abs(a*dx-b*dz)<1.29&&Math.abs(b*dx+a*dz)<1.29)return tab;
  }
  return null;
}
function wetThread(spool,y=P.y){
  return spool.eyelets.some(pin=>pin.y>y-.6&&pin.y<y+13.45&&
    wetAt(pin.x-spool.sx*.54,pin.z-spool.sz*.54)>.334);
}
const atSpindle=()=>Math.hypot(P.x-SPINDLE.x,P.z-SPINDLE.z)<32.7;
function threadAbove(){
  return atSpindle()?spools.find(q=>P.y<q.top-.48):null;
}
function leanOnTab(){
  if(!restingOnTab())return;
  // A one-way tab admits the courier from below. Give a held forward
  // input a beat before it starts a fresh climb, so there is time to rest.
  P.cool=Math.max(.70,P.cool);
  P.vx=P.vy=P.vz=0;
  P.rest=.32;
  sfx('land',P.x,P.y,P.z,.47);
}
