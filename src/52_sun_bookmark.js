/* The loose practice print keeps its postmarks in this sheet only.
   A mark remembers the shot which reached a flower. It cannot carry
   an old position, advance the clock or count toward a record. */
const pressedStops=new WeakMap();
function pressStop(w,shot){
 if(!solarPractice()||!w)return;
 if(!pressedStops.has(journal))pressedStops.set(journal,{last:null,stops:new Map()});
 const print=pressedStops.get(journal);
 print.last=w;
 print.stops.set(w.id,{w,shot:shot?{...shot}:null});
}
function roadBookmarks(){
 if(!solarPractice()||!solarGround()||!noonSafe()||!pressedStops.has(journal)||
    onSilkLine()||trip.high?.game||highRead()||trip.high?.film||moraMounted()||
    trip.wing||trip.cut||trip.barrel||trip.swoop||trip.firefly||trip.noon)return null;
 return pressedStops.get(journal);
}
function roadPage(){
 const page=roadBookmarks();
 if(!page)return null;
 const here=highFeet()||trip.road?.petal&&sunRoses[solarCurrent()?.target];
 const chosen=page.stops.get(trip.focus)?.w||page.last;
 return chosen===here?null:chosen;
}
function backToStamp(id,race=false){
 const page=roadBookmarks();
 if(!page)return false;
 const {w,shot}=page.stops.get(id)||{};
 const dial=id===noonDial.id;
 if(!w&&!dial||race&&(!dial||!swiftBook()?.best))return false;
 let q,face;
 if(w){
    if(shot){
       if(w.i>5||!(journal.road.mask&1<<w.i))return false;
       q=solarPlace(w.i);q.y+=1.093;
       face=solarPlace(w.i+1);
    }else{
       if(w===supper?!supperOpen()||!highLog()?.supper?.visited:!highOpen()||!(highLog()?.seen&1<<w.i))return false;
       q=w;face=w===supper?supperDoor:highDesk(w);
    }
    if(nearSurface(q.x,q.y+1.2,q.z,.34)||q.y<groundAt(q.x,q.z)-.012)return false;
 }
 swiftRace(race);
 clearHandPress();solarClear();highClear();
 trip.sun=null;trip.beat=trip.queueWind=trip.queueCut=0;
 placeNoon();noonRelease();
 Object.assign(P,{bank:0,flare:0,tumble:0,wet:0,heat:0,scorch:0,climbing:false,cool:0,rest:0,jumped:false});
 Object.assign(IN,{x:0,y:0,jump:0,grab:0,use:0,drop:0,mora:0,sprint:false});
 STAT.breakLine=true;
 if(dial){
    face=solarPlace(0);trip.focus=sunRoses[0].id;
 }else{
    Object.assign(P,{x:q.x,y:q.y,z:q.z});
    if(shot){
       // The saved line is spent as soon as the player pushes away.
       // The same spring and release as a live landing do the rest.
       const b={...shot,id:1,age:solarLast-1,inside:true,taken:true,used:false};
       trip.road={...solarNew(),id:1,ride:1,arrows:[b],latest:w.i,petal:241,carry:.638};
       Object.assign(P,{state:'glide',airT:.4,jumped:true});
       trip.focus=sunRoses[w.i+1].id;
    }else{
       P.safe=[[w.x,w.y,w.z]];
       trip.focus=w.id;
    }
    page.last=w;
 }
 IN.cam=P.yaw=Math.atan2(P.x-face.x,P.z-face.z);
 IN.pitch=dial?.177:shot?clamp(Math.atan2(face.y-P.y,horiz(P,face))-.274,-.29,.51):-.173;
 return true;
}
