/* Pip searches the same letters and collision geometry Tuck uses. Only
   the renderer moves the bird. Searching never collects a letter or
   changes a pin, a timer or a route. */
const canBringPip=()=>returnPost.read&&returnPost.companion&&isAdventure()&&trip.trial<0;
function pipLetter(was=''){
 if(!canBringPip()||isHeronZone()||passage||isSailing()||P.fade>0)return null;
 let near=null,best=1e4;
 for(const letter of LETTERS){
    if(STAT.found.includes(letter.id))continue;
    const d=distanceTo(letter,P),tracked=letter.id===trip.focus,same=was===letter.id;
    if(d>(tracked?53:36)+(same?5:0))continue;
    const score=d-(tracked?21:same?7:0);
    if(score<best){near=letter;best=score;}
 }
 return near;
}
// Probe a fan from shoulder height. Prefer a direct line. A cliff that
// hides a letter sends the bird up toward the lip. A low ceiling sends it
// sideways. Keep a small margin to open the wings before reaching the wall.
function pipLead(target,out={}){
 const start=P.y+1.36,dx=target.x-P.x,dz=target.z-P.z;
 const dist=Math.max(.001,Math.hypot(dx,dz)),d=Math.min(6.38,Math.max(.65,dist-.63));
 const angle=Math.atan2(dz,dx);
 const high=clamp(target.y+1.7-start,-1.32,3.9);
 let best=-1e9;
 for(let i=0;i<10;i++){
   const side=i<3?0:i%2?1:-1;
   const offset=i<3?0:i<=4?.61:i<=6?1.08:i<=8?1.52:0;
   const x=Math.cos(angle+offset*side)*(i===9?.001:d);
   const z=Math.sin(angle+offset*side)*(i===9?.001:d);
   const y=i===1||i>6?3.84:i===2?.11:high;
   const len=Math.hypot(x,y,z),hit=rayHit(P.x,start,P.z,x/len,y/len,z/len,len+.46);
   const t=sat((hit-.452)/len);
   const score=t*(1.26+.39*Math.cos(offset))-.23*offset-.055*Math.abs(y-high)-(i===9?.53:0);
   if(score>best){
      best=score;
      out.x=P.x+x*t;out.y=start+y*t;out.z=P.z+z*t;out.open=t;
   }
   if(!i&&t>.999)break;
 }
 return out;
}
