/* Dawn Orchard. Daylight only reaches the tops of the trees. Six
   windfall peaches pass through the sun. The paint on the skin, the
   release cue and the actual impact all refer to this one orbit. */
const dawnTurns=[
 // ticks for a turn, first noon, half-width of the sunlit sector
 [416,216,.872],[373,176,.794],[341,231,.751],
 [307,197,.721],[281,153,.699],[247,188,.683]
];
const dawnTree=()=>{
 const w=highStops[1],yaw=-2.731;
 return {x:w.x-Math.sin(yaw)*9.315,y:w.y+4.792,z:w.z-Math.cos(yaw)*9.315,yaw};
};
function dawnOrbit(g,t=g.tick){
 const [period,noon,gate]=dawnTurns[Math.min(g.hit,5)];
 const phase=(t-g.start-noon)/period;
 const angle=phase*TAU*(g.hit%2?-1:1);
 const lit=Math.abs(phase-Math.round(phase))*TAU<=gate;
 return {angle,lit,gate,period,phase};
}
function dawnPlace(g,t=g.tick){
 const {angle,lit}=dawnOrbit(g,t),a=dawnTree();
 const x=3.764*Math.sin(angle),z=.964*Math.cos(angle*2)-.157,y=2.893*Math.cos(angle);
 const c=Math.cos(a.yaw),s=Math.sin(a.yaw);
 return {x:a.x+x*c+z*s,y:a.y+y,z:a.z-x*s+z*c,angle,lit};
}
function dawnShot(g,bow){
 return solarShot(bow,IN.cam,IN.pitch,-1,t=>dawnPlace(g,g.tick+t*120));
}
function dawnFire(g,r){
 if(g.delay||g.hit===6||g.bolt&&g.bolt.tip<g.bolt.span)return;
 g.bolt=dawnShot(g,r.bow);g.bolt.id=1;
 g.shots++;g.fault=0;g.cool=46;
 r.kick=.276;r.wait=.379;
 onRoad('fire',g.bolt);
}
function dawnGame(){
 return {kind:1,tick:0,delay:0,cool:0,start:0,hit:0,shots:0,white:0,fault:0,bolt:null,pick:null};
}
function dawnStep(h,g,w){
 const b=g.bolt;
 if(g.cool)g.cool--;
 if(g.fault>0)g.fault--;
 if(g.delay){
    if(--g.delay===0){
       if(g.hit===6){
          const book=highLog();
          book.orchard=Math.min(book.orchard||g.tick,g.tick);
          highSeal(h,w,g.white===6&&g.shots===6);
          return;
       }
       g.start=g.tick;g.bolt=g.pick=null;
    }
    return;
 }
 if(!b)return;
 if(b.tip>=b.span){
    if((b.age+=STEP)-b.tip>.321)g.bolt=null;
    return;
 }
 // The solver leads the peach. The window is checked at the instant
 // the arrow reaches it, including the fractional last simulation tick.
 solarFly(b,STEP);
 if(b.tip<b.span)return;
 const t=g.tick-(b.age-b.tip)*120,q=dawnPlace(g,t);
 if(!b.blocked&&q.lit&&distanceTo(q,solarArc(b,b.tip))<.541){
    g.hit++;if(b.perfect)g.white++;
    g.delay=91;g.pick=q;
    onHigh('picked',w,g);
 }else{
    g.fault=108;onHigh('shade',w,g);
 }
}
