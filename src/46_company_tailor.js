/* The Tailorbird. The beak and the pins are world-space blades and
   anchors. Each warning reads the same geometry as the damage test. */
Object.assign(CREW_PLANS,{
 shears:{name:'Scissors',form:'beak',wind:148,late:68,hit:52,rest:77,reach:11.51,half:.878,width:.392,power:164,push:8.81,lift:4.34,low:true},
 bobbins:{name:'Loose ends',form:'staple',wind:133,late:65,hit:21,rest:119,reach:3.37,range:37,power:147,push:8.477,lift:4.778},
 barbs:{name:'Pin feathers',form:'arrows',wind:97,late:42,hit:1,rest:104,reach:28,width:.231,power:103,shots:5,angle:.229,speed:20.419,steer:.189},
 shuttle:{name:'The long stitch',form:'line',wind:101,late:47,hit:63,rest:127,reach:17.258,dash:12.179,width:1.843,power:147,push:11.103},
 skein:{name:'Cast off',form:'wave',wind:109,late:39,hit:131,rest:81,reach:26,width:.69,power:144,low:true,push:7.83,lift:5.4},
 selvedge:{name:'Cut along the fold',form:'shutter',wind:126,late:61,hit:145,rest:104,reach:20.35,width:.708,spread:13.74,power:151,push:11.47,low:true},
 spoolSpin:{name:'Wind the spindle',form:'spokes',wind:112,late:61,hit:182,rest:85,reach:18.53,width:.641,power:141,rays:3,turn:2.069,low:true},
 swiftBlade:{name:'Final snip',form:'beak',wind:98,late:48,hit:34,rest:93,reach:13.638,half:1.243,width:.52,power:189,push:9.427,low:true}
});
CREW_FOES.tailor={name:'Tailorbird',title:'Keeper of the kite strings',hp:24660,r:1.68,h:4.8,mass:9.94,pace:4.86,
  poise:720,boss:10,range:9.2,
  pattern:['shears','bobbins','shuttle','skein','barbs','shears','shuttle','bobbins'],
  second:['spoolSpin','swiftBlade','barbs','selvedge','bobbins','swiftBlade','shuttle','skein']};
const CREW_TAILOR_HINGE=.748;
function crewJawAngle(p,t=p.age-p.wind){
 return p.half*(1-ss(0,p.hit*.826,t))+.014;
}
function crewJawHits(p,side,fwd,margin,t){
 const a=crewJawAngle(p,t),c=Math.cos(a),s=Math.sin(a);
 const x=Math.abs(side),z=fwd-CREW_TAILOR_HINGE;
 const u=clamp(x*s+z*c,0,p.reach-CREW_TAILOR_HINGE);
 return (x-u*s)**2+(z-u*c)**2<=(p.width+margin)**2;
}
function crewNeedlePoints(q,p){
 p.pins??=[{},{}];
 for(let i=0;i<2;i++){
    const a=crewThreadPlayer(q,i),b=p.pins[i];
    b.x=a.x;b.y=crewFloor(q,a.x,a.z);b.z=a.z;
 }
}
