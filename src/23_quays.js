/* The streets are the spaces in between the strokes of the old map.
   Leave generous corridors between the rooftops. The physical address
   of a house on the reverse is exactly its reflection through x=0. */
const MinnowCradle={x:-6,y:-9,z:186};
const LOW_QUAY={x:-6,y:-18,z:146};
const CHOIR_WELL={x:-92,y:-22,z:78};
const GLASS_TONGUES=[
 {x:-118,y:-18,z:78},
 {x:-78,y:-22,z:54},
 {x:-78,y:-26,z:102}
];
const CASTING={x:-46,y:-30,z:-134};
const CLOCK_CRADLE={x:-22,y:-67,z:-69};
const NAUTILUS_HOME={x:4,y:-97,z:-43};
const RACE_MARKS=[
 [44,-18,119],[60,-21,114],[78,-17,115],
 [97,-15,103],[106,-14,79],[126,-12,68],
 [142,-19,52],[139,-28,29],[120,-22,18],
 [105,-14,2],[103,-23,-20],[118,-27,-39]
];
const overQuire={x:0,y:-115,z:-45};
const deepside=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function cablePoint(top,bottom,t){
 return {x:lerp(top.x,bottom.x,t),y:lerp(top.y,bottom.y,t),z:lerp(top.z,bottom.z,t)};
}
function waterStreet(x,z,yaw=0){
 return {x,z,yaw,y:0,c:Math.cos(yaw),s:Math.sin(yaw)};
}
function streetSpan(map,x,z,yaw,half=9,roof=-7,theme=0){
 const o=waterStreet(x,z,yaw);
 for(const sign of [-1,1]){
    const foot=submergedFrame(o,sign*(half+1.75),0,0);
    const post=sinkColumn(map,foot.x,foot.z,1.8,roof+2.4,'arch');
    if(post)Object.assign(post,{theme,sign});
 }
 const cap=sinkBlock(map,x,roof+.93,z,half+3.32,.93,1.27,yaw,'bridge');
 cap.theme=theme;
 map.beds.push({...o,y:roof,half,theme});
}
function currentCircuit(map){
 const marks=map.course;
 for(const [i,a] of RACE_MARKS.entries()){
    const left=RACE_MARKS[Math.max(0,i-1)],right=RACE_MARKS[Math.min(RACE_MARKS.length-1,i+1)];
    const dx=right[0]-left[0],dy=right[1]-left[1],dz=right[2]-left[2];
    const n=Math.hypot(dx,dy,dz);
    const x=a[0],y=a[1],z=a[2],r=i===0?7.4:6.4;
    marks.push({i,x,y,z,r,fx:dx/n,fy:dy/n,fz:dz/n,yaw:Math.atan2(dx,-dz),pitch:Math.asin(dy/n)});
 }
}
function oldAddresses(map){
 map.addresses=MAIL.map((m,i)=>{
    const a=bedMark(map,-m.x,m.z,13);
    return {...a,id:m.id,i,color:m.color};
 });
}
function liveLanes(map){
 // Curves sample the approach used by a following current, without
 // forcing a particular path through any pair of gates.
 const arc=map.arc=[];
 for(let i=0;i+1<map.course.length;i++){
    const a=map.course[Math.max(0,i-1)],b=map.course[i],c=map.course[i+1],d=map.course[Math.min(map.course.length-1,i+2)];
    for(let j=0;j<8;j++){
       const t=j/8;
       const at=key=>{
          const l=a[key],m=b[key],n=c[key],r=d[key];
          return m+.5*t*(n-l+t*(2*l-5*m+4*n-r+t*(3*(m-n)+r-l)));
       };
       arc.push({x:at('x'),y:at('y'),z:at('z'),i});
    }
 }
 arc.push({...map.course.at(-1)});
 for(let i=0;i<arc.length;i++){
    const p=arc[i],q=arc[Math.min(i+1,arc.length-1)],r=arc[Math.max(i-1,0)];
    const n=distanceTo(q,r);
    p.fx=(q.x-r.x)/n;p.fy=(q.y-r.y)/n;p.fz=(q.z-r.z)/n;
 }
}
function drownedHouses(map){
 const random=rng(962587);
 const empty=[];
 for(let i=0;i<=30;i++){
    empty.push(cablePoint(CASTING,CLOCK_CRADLE,i/30));
    empty.push(cablePoint(MinnowCradle,{x:-6,y:-20,z:39},i/30));
    empty.push(cablePoint({x:-6,y:-20,z:134},CHOIR_WELL,i/30));
 }
 const space=(p,r)=>{
    if(Math.hypot(p.x,p.z)>198||deepside(p,NAUTILUS_HOME)<66+r||deepside(p,CHOIR_WELL)<29+r)return false;
    if(map.addresses.some(a=>deepside(p,a)<8+r)||empty.some(a=>deepside(p,a)<9.3+r))return false;
    if(map.arc.some(a=>deepside(p,a)<10.6+r))return false;
    if(map.walls.some(b=>deepside(p,b)<r+(b.round?b.u:Math.hypot(b.u,b.w))+.95))return false;
    return true;
 };
 function house(x,z,yaw,theme,tall=false){
    const u=2.51+random()*2.33,w=2.68+random()*1.93,y=basinFloor(map,x,z);
    if(!space({x,z},Math.hypot(u,w))||cliffRange(map,x,z)>8.26||y< -62)return false;
    const storeys=Math.floor(1+random()*4)+(tall?2:0);
    const h=Math.min(-6-y,5.54+storeys*3.254+random()*1.873);
    const b=sinkBlock(map,x,y+(h-4.4)/2,z,u,(h+4.4)/2,w,yaw,'house');
    b.floor=y;b.h=h;b.theme=theme;b.variant=Math.floor(random()*12);b.roof=2.38+random()*1.41;
    map.houses.push(b);return true;
 }
 // Pairs of terraces face one another across seven postal roads.
 const roads=[
    [-6,113,0,16.33,132,0],[-72,144,.22,12.1,64,1],
    [19,106,.87,15.3,73,0],[-134,36,.078,12.25,128,1],
    [96,53,-.49,13.5,82,2],[61,-134,1.69,11.7,104,2],
    [-26,-143,1.32,17.6,106,3]
 ];
 for(const [x,z,yaw,wide,length,theme] of roads){
    const road=waterStreet(x,z,yaw);
    for(const side of [-1,1])for(let l=-length*.5;l<=length*.5;l+=6.8+random()*3.66){
       const a=submergedFrame(road,side*(wide+random()*2),0,l);
       house(a.x,a.z,yaw-side*Math.PI*.5,theme,random()<.36);
    }
 }
 for(const [a,b,r,theme] of [[0,122,64,0],[-98,83,65,1],[109,19,70,2],[-35,-136,74,3],[-110,-45,75,1],[84,-111,48,3]]){
    for(let j=0;j<124;j++){
       const t=random()*TAU,d=(.24+.76*random())*r;
       const x=a+d*Math.sin(t),z=b+d*Math.cos(t);
       if(random()<.06&&space({x,z},6.5)&&cliffRange(map,x,z)<6){
          const tower=sinkColumn(map,x,z,4+random(),-3.5-random()*9,'watch');
          if(tower)tower.theme=theme;
       }else house(x,z,t+Math.PI,theme,random()<.17);
    }
 }
}
let underprintMap=null;
function pressTown(){
 if(underprintMap)return underprintMap;
 const map=makeBasin();
 currentCircuit(map);oldAddresses(map);liveLanes(map);
 streetSpan(map,-6,146,0,11,-5.6);
 streetSpan(map,-6,105,0,10,-10.1);
 streetSpan(map,-6,76,0,10,-7.35);
 streetSpan(map,-44,117,.742,8.1,-9.4,1);
 streetSpan(map,66,114,-1.58,11,-5.7,2);
 streetSpan(map,-36,-113,.36,11,-9.8,3);
 for(const [i,b] of GLASS_TONGUES.entries()){
    const stand=sinkColumn(map,b.x,b.z,3.46,b.y-3.9,'carillon');
    stand.bell=i;
 }
 for(const [i,b] of map.addresses.entries()){
    const stand=sinkColumn(map,b.x,b.z,2.62,b.y-5.1,'letter');
    stand.house=i;
 }
 // Feet of the sunken brassworks, outside the channel for the bell.
 for(const [x,z] of [[-59,-141],[-35,-146],[-27,-124],[-61,-124],[-54,-99],[-14,-95]]){
    const b=sinkColumn(map,x,z,4.13,-12.5,'foundry');
    if(b)b.theme=3;
 }
 const bell=sinkColumn(map,-6,146,1.83,LOW_QUAY.y-4,'post');
 bell.theme=0;
 const loom=sinkColumn(map,CLOCK_CRADLE.x,CLOCK_CRADLE.z,4.62,CLOCK_CRADLE.y-4,'stand');
 loom.theme=3;
 drownedHouses(map);
 underprintMap=map;
 return map;
}
