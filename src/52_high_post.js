/* Four folded islands occupy the same air as the courier. The first
   completed rosette opens the High Post. No floor or group is added to
   a new island, a trial, or a replay until the seven flowers are home. */
const highStops=[
 ['The High Post',-31,140,-51,15.4,0xbd5724,0xf8b848,'The letter at the heart of the clock'],
 ['Dawn Orchard',-65,144,-8,13.9,0xac3e37,0xfa8060,'A tree full of sleeping suns'],
 ['The Glass Quay',-86,155,-55,14.8,0x167768,0x72dcc9,'Mirrors that remember the sea'],
 ['The Last Belfry',-52,151,-105,13.6,0x3a488a,0xb298ff,'A bell that cannot strike the hour']
].map(([title,x,y,z,r,shade,light,hint],i)=>({title,x,y,z,r,shade,light,hint,i,id:'high-post-'+i,
    target:7+i,type:'highpost',icon:['✉','✿','◇','♢'][i],ink:['#99511d','#b83b32','#126e68','#5a4481'][i]}));
const highPost=highStops[0];
const highStop=t=>highStops[t-sunRoses.length];
const highDock=p=>({x:p.x,y:Math.max(p.y+8.87,158.62),z:p.z});
const highOpen=()=>knowsRoad()&&solarFull();
const highUnder=(p=P,extra=0)=>supperOpen()&&bySupper(p,extra)?supper:highStops.find(q=>Math.abs(p.y-q.y)<.58+extra&&horiz(p,q)<q.r+.18+extra);
const highRegion=()=>highOpen()&&(freeMora()||P.y>124&&P.x<2&&highStops.some(q=>horiz(P,q)<q.r+41)||
 supperOpen()&&(nightFlying()||distanceTo(P,supper)<51));
const highFeet=()=>highOpen()&&P.state==='ground'&&highUnder();
// The tall part of each skyline sits outside the landing circle and
// away from the approach from the Post. Positive local Z faces inward.
const highHouses=[
 [[1.138,11.2,1]],                                 // sorting house
 [[1.74,10.1,1.24],[2.663,10.87,.937],[-1.86,10.87,.881],[.026,11.53,.79]],
 [[1.698,11.7,1],[.993,11.21,.53],[2.354,11.21,.61]],
 [[0,10.35,1],[.652,11.14,.64],[-.652,11.14,.64]]
].map(line=>line.map(([yaw,d,k])=>({yaw,x:-d*Math.sin(yaw),z:-d*Math.cos(yaw),k})));
function highBuildings(w,s){
 for(const {x,z,yaw,k} of highHouses[w.i]){
    s.at(w.x+x,w.y,w.z+z,yaw);
    if(w.i===0){
       s.box(0,1.93,0,6.2,3.86,3.46,0x973527,0x732039);
       s.box(0,.586,2.191,5.62,1.172,1.06,0x883541,0xf2b758);
       for(const d of [-1,1]){
          const p=(y,z)=>[d*3.79,y,z];
          s.tri(p(3.86,2.69),p(3.86,-2.69),p(6.63,0),0xe36e36);
          s.quad([-3.79,3.86,d*2.69],[3.79,3.86,d*2.69],[3.79,6.63,0],[-3.79,6.63,0],0x223464);
       }
    }else if(w.i===1){
       s.ring(7,k*.61,0,k*.34,3.93*k,0x663044,0xad5239);
       s.disc(7,.34*k,3.93*k,0xe29951);
    }else if(w.i===2){
       s.box(0,.541*k,0,4.8*k,1.082*k,3.22*k,0x145063,0x72dbc3);
       s.ring(6,.34*k,k,.16*k,12.37*k,0x53264b,0xa25e3a);
    }else{
       s.box(0,2.51*k,0,4*k,5.02*k,3.13*k,0x3d3f79,0xd9a068);
       for(const d of [-1,1])s.box(d*1.67*k,7.37*k,0,.585*k,4.85*k,2.21*k,0x414777);
       s.box(0,9.97*k,0,4.52*k,.587*k,3.67*k,0xf69543);
       s.ring(8,2.91*k,10.26*k,.02,14.66*k,0x4c3475,0x316381);
    }
 }
}
let highLand=null;
function closeHighLand(){
 closeSupper();
 if(highLand)groupOn[highLand.group]=0;
}
function openHighLand(){
 if(!highOpen())return;
 if(supperOpen())openSupper();
 if(highLand){groupOn[highLand.group]=1;return;}
 const group=newGroup();
 const worlds=highStops.map(w=>{
    const s=new Sheet();
    s.group=group;
    s.at(w.x,w.y,w.z);
    const n=32,p=(i,r,y)=>[Math.sin(i*TAU/n)*r,y,Math.cos(i*TAU/n)*r];
    for(let i=0;i<n;i++){
       const a=p(i,w.r,0),b=p(i+1,w.r,0);
       const f=p(i,w.r*.934,-1.65),g=p(i+1,w.r*.934,-1.65);
       // One top, one bevel and a folded underside. The same sheet
       // supplies collision, arrows, the camera and the visible cliff.
       s.tri([0,0,0],a,b,i%2?0xf9dea2:0xf5ce8b)
         .quad(a,f,g,b,i%2?w.shade:w.light)
         .tri(g,f,[0,-8.91,0],i%2?0x422339:0x794043);
    }
    highBuildings(w,s);
    return s;
 });
 highLand={group,worlds};
}
function highTarget(p,cam,pitch){
 if(!highOpen()||p.y<82)return -1;
 const s=-Math.sin(cam),c=-Math.cos(cam);
 let best=-1,score=-Infinity;
 for(const w of highStops){
    const a=highDock(w),d=distanceTo(a,p);
    if(d>solarRange||d<8||horiz(a,p)<w.r*.86&&p.y>w.y-4)continue;
    const dx=a.x-p.x,dz=a.z-p.z,h=Math.hypot(dx,dz);
    const facing=(s*dx+c*dz)/(h||1),up=Math.atan2(a.y-p.y,h);
    if(facing<.692||pitch<up-1.02||pitch>up+.739)continue;
    const k=facing-.0032*d-.196*Math.abs(up-.212-pitch)+(trip.focus===w.id ? .242 : 0);
    if(k>score){score=k;best=w.target;}
 }
 return best;
}
function highWelcome(r){
 // The final petal sends out its own current to the landing bell. It
 // spends no arrow, never moves the courier and can be exited normally.
 if(!highOpen()||distanceTo(P,highPost)>solarRange)return;
 const b=solarShot(.75,IN.cam,IN.pitch,highPost.target);
 b.id=++r.id;b.welcome=true;
 if(r.arrows.length>=4)r.arrows.shift();
 r.arrows.push(b);r.queued=null;
 if(trip.focus==='lamp'&&solarPractice()||trip.focus===sunRoses[6].id)trip.focus=highPost.id;
 onRoad('bridge',b);
}
function highArrive(r,b){
 const w=highStop(b.target);
 if(!w)return;
 b.taken=true;r.queued=null;
 if(r.ride===b.id)solarExit(r);
 r.berth=b.target;r.alight=5.1;r.boost=0;r.carry=0;
 if(r.fanned){trip.beat=0;r.fanned=false;}
 onRoad('arrival',w);
}
function highAir(r,dt,wx,wz,wl){
 const w=highStop(r.berth);
 if(!r.alight||!w)return false;
 const d=horiz(P,w);
 if(d>w.r||P.y<w.y-.3||wl>.79&&d>5.61){
    r.alight=r.berth=0;
    return false;
 }
 // A hollow in the updraft catches the open letter. Approach the
 // centre smoothly, without snapping the boots or suppressing steering.
 const dx=w.x-P.x,dz=w.z-P.z,brake=1-Math.exp(-dt*6.72);
 const k=Math.min(2.35,10/(d||1));
 P.vx+=brake*(dx*k+wx*8.6-P.vx);
 P.vz+=brake*(dz*k+wz*8.6-P.vz);
 P.vy+=brake*(-clamp(2.85+(P.y-w.y)*.794,2.85,13.42)-P.vy);
 r.alight=Math.max(0,r.alight-dt);
 return true;
}
