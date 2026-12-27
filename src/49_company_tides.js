/* One turn of the tide clock is 3m 24s. There are three turns from
   dawn to dawn. Predicting the next landing never needs a Date. */
const CREW_TIDE=24480;
const CREW_DAY=73440;
function crewSeaAt(t){
 return 1.22-2.18*Math.cos(TAU*t/CREW_TIDE)+.192*Math.sin(TAU*2*t/CREW_TIDE+.586);
}
function crewSkyAt(c,t,weather){
 const d=t/CREW_DAY*TAU,turn=t/CREW_TIDE*TAU,cloud=weather*.0001+turn;
 const grey=ss(.184,.841,.791*Math.sin(cloud-1.62)+.345*Math.cos(cloud*1.333+3.42));
 const sun=Math.sin(d+.182);
 c.windX=2.53*Math.sin(turn*.667+.317)+1.083*Math.sin(turn*2.471+.28)+.184*Math.sin(.017*t);
 c.windZ=-1.781-2.83*Math.cos(turn*.667-.312)+.611*Math.sin(turn*3.01+.116);
 c.night=1-ss(-.41,.281,sun);c.sun=ss(-.18,.974,sun);
 c.rain=grey*ss(992,3587,t);
}
function crewSlipways(f){
 // At the outer edge of each island a pair of floats ride from
 // the tide line to the plaza, with two seconds' rest at each end.
 for(const [n,east,walk] of [[0,true,7.46],[1,false,12.5],[2,false,15.5],[3,true,-17.5],
      [4,false,-14.8],[5,true,14.76],[6,true,13.42],[7,false,15.13]]){
    f.zone=n;
    const t=CREW_QUARTERS[n],side=east?1:-1;
    const x=t.x+(t.w*.5+2.12)*side,z=t.z+walk;
    const base=crewBlock(f,x,t.y,z,4.16,5.74,{moving:true,kind:'lift',deep:.49,bevel:.232});
    const span=Math.round(120*(t.y+1.65)/5.149);
    const quay={id:n,x,z,y:t.y,type:'lift',deck:base.id,span,cycle:2*span+538,side,stage:0};
    f.quays.push(quay);
    // A low ledge provides dry land as soon as the water drops.
    const quayZ=z+Math.sign(-walk)*7.72;
    crewBlock(f,x+side*2.35,1.99,quayZ,7.81,7.92,{kind:'jetty',bevel:1.147});
    crewChimney(f,x+side*9.7,quayZ,t.y+18.39,4.361,'river');
    crewSoarPost(f,x-side*3.49,t.y+.19,z,'lift');
 }
}
function crewMoveQuays(f,clock){
 crewMillStep(f,clock);
 for(const p of f.quays){
    const s=f.solids[p.deck];
    const t=(clock+p.id*348+55)%p.cycle;
    const wave=ss(269,269+p.span,t)-ss(538+p.span,538+2*p.span,t);
    p.stage=wave;
    crewShiftDeck(f,s,p.x,lerp(f.sea+.346,p.y,wave),p.z);
 }
}
function crewTideTick(q){
 const f=q.field,t=q.clock;
 f.sea=crewSeaAt(t);
 crewSkyAt(q.climate,t,q.weather??q.seed%48016);
 if(q.port?.log?.dusk)crewLanternEvening(q.climate,t-q.port.log.dusk);
 crewMoveQuays(f,t);
 crewArchiveSail(q);
 for(const h of q.people||q.roster)if(h.fade)crewCarryDeck(q,h);
 for(const o of q.foes)if(!o.asleep&&!o.gone)crewCarryDeck(q,o);
}
