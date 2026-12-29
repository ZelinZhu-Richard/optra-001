/* A prompt, never an input. While the six birds climb, point back into
   the island and allow for drift across the hot column. Leave the lens,
   steering, flight recorder and the seal generator entirely in charge. */
function flyleafInland(p){
 const drift=p.x+.31*p.vx+1.63*p.air.x;
 return Math.atan2(clamp(-drift*.271,-5.9,5.9),8.6);
}
function flyleafBearing(p,yaw,previous){
 const wanted=flyleafInland(p)+yaw,turn=Math.PI*.25;
 if(previous>=0&&Math.abs(angDiff(wanted,previous*turn))<turn*.592)return previous;
 return (Math.round(wanted/turn)%8+8)%8;
}
function flyleafPractice(r,air,ground,t){
 if(air)r.leap=t;
 if(ground&&r.leap!=null){
    if(t>r.leap&&t-r.leap<.864)r.landed=t;
    r.leap=null;
 }
 return !air&&r.landed!=null&&t-r.landed>=0&&t-r.landed<12;
}
function launchExample(t){
 if(!(t>=0&&t<12))return {jump:0,open:0};
 const f=t%2.23;
 // One pulse per cue. Both leave a full beat of quiet before repeating.
 return {jump:ss(0,.29,f)*ss(1.13,.42,f),open:ss(.352,.612,f)*ss(1.587,.894,f)};
}
function flyleafTakeoff(q){
 return q&&!q.gates&&q.armed>=0&&q.armed<1080&&classAvailable()&&isAdventure()&&
    P.z>=128&&P.z<209&&Math.abs(P.x)<31&&!STAT.done&&
    !journal.firstClass?.best&&!P.burning&&P.dive<.18&&
    (trip.focus==='lamp'||trip.focus==='none');
}
function flyleafSteer(){
 const i=said.firstHeading=flyleafBearing(P,CAM.yaw,said.firstHeading??-1);
 const keys=['W','W + D','D','S + D','S','S + A','A','W + A'];
 const touch=!padUI&&touchHints();
 const label=padUI?'Stick':touch?'Drag':keys[i];
 return `<span class="firstHelm"><i aria-hidden="true" style="transform:rotate(${i*45}deg)">↑</i><kbd>${label}</kbd> ${touch?'inland':'Fly inland'}</span>`;
}
