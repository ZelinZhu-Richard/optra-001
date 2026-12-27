/* The post roads of the sky. All waypoints are in ordinary shore
   coordinates, in metres. A fourth column marks a barrel-roll seal.
   Both starts face the same way as the courier on first arrival. */
const CREW_AIRWAYS=[
 {name:'The Lantern Run',line:'Past the mills and home before the first bell.',city:true,r:13,pace:43,marks:[
    [0,50,159],[0,48,77],[-44,47,20,1],[-128,51,12],[-197,66,-10],
    [-222,80,-86,1],[-180,78,-166],[-106,74,-198],[-60,71,-131],
    [0,68,-65,1],[107,60,-55],[189,54,-2],[202,50,82,1],
    [165,49,162],[72,50,213],[0,52,193]
 ]},
 {name:'The Thirteenth Hour',line:'Climb the face of the Grand Press. Dive with the minute hand.',city:true,r:10.5,pace:60,marks:[
    [0,50,159],[-51,63,107],[-78,66,39,1],[-55,70,-45],[-20,104,-130],
    [0,136,-205,1],[68,136,-257],[161,114,-224],[212,92,-144,1],
    [151,68,-91],[75,61,-50],[37,55,22,1],[89,49,106],[63,53,189],
    [-31,60,211,1],[-131,64,178],[-185,70,96],[-191,73,-18,1],
    [-137,80,-89],[-64,104,-141],[0,136,-190]
 ]},
 {name:'The Sea Wall',line:'Skim the treetops on a circuit of the old coast.',city:false,r:13,pace:36,marks:[
    [0,39,125],[-62,41,93],[-132,37,67,1],[-167,41,-11],[-152,43,-94],
    [-84,48,-153,1],[-6,46,-174],[86,42,-153],[141,42,-98],
    [165,44,-15,1],[155,49,55],[98,52,126],[34,42,159],[-32,43,153,1]
 ]},
 {name:'Roof of the World',line:'Let the west wind take you over the lamp.',city:false,r:10.5,pace:55,marks:[
    [0,39,125],[58,46,95,1],[138,58,56],[169,64,-23],[132,78,-94,1],
    [65,108,-119],[16,143,-58],[-20,151,20,1],[-93,123,84],
    [-154,92,73],[-178,63,0,1],[-139,43,-78],[-89,50,-136],
    [-8,65,-167,1],[64,89,-137],[96,117,-67],[53,145,-14],
    [-14,153,-18,1],[-78,130,12],[-84,99,95],[0,71,161,1]
 ]}
];
function crewWaypoints(id){
 const route=CREW_AIRWAYS[id],marks=route.marks;
 return marks.map(([x,y,z,roll],i)=>{
    const a=i?marks[i-1]:[x,y,z+60],b=marks[i+1]||[2*x-a[0],2*y-a[1],2*z-a[2]];
    const yaw=Math.atan2(a[0]-b[0],a[2]-b[2]);
    const rise=Math.atan2(b[1]-a[1],Math.hypot(b[0]-a[0],b[2]-a[2]));
    const nx=-Math.sin(yaw),nz=-Math.cos(yaw);
    const cy=Math.cos(rise),sy=Math.sin(rise);
    return {x,y,z,r:!i&&!route.city?10.754:route.r,yaw,pitch:rise,roll:!!roll,i,
       normal:{x:nx*cy,y:sy,z:nz*cy},right:{x:-nz,y:0,z:nx},up:{x:-nx*sy,y:cy,z:-nz*sy}};
 });
}
