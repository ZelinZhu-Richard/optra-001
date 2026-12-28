/* The lost address. Each shot starts on an actual step of the same
   practice flight. Durations are in frames of the thirty-frame print.
   The last column is the number of simulation steps per film frame. */
const sunScenes=[
 ['The Bow of Hours',0,69,2],
 ['A letter on the wind',138,167,4],
 ['The last flower',962,96,4],
 ['The High Post',1816,139,4],
 ['Dawn Orchard',3378,75,4],
 ['The Glass Quay',5868,77,4],
 ['The Last Belfry',8432,83,4],
 ['The fourth knock',11356,110,4],
 ['Mora, the Long Night',11948,92,4],
 ['The silver edge',12318,112,2],
 ['A broken seal',13733,98,4],
 ['Seven stars',17402,124,4],
 ['The night train',19808,128,4],
 ['One more light',25201,72,4],
 ['Windrow Shore',30318,76,4],
 ['A bell under the sea',31308,127,4],
 ['The hook',31905,106,2],
 ['A pearl in the tide',34907,137,4]
];
const sunLength=sunScenes.reduce((n,q)=>n+q[2],0);
function sunFootage(index){
 const [title,tick,frames,speed]=sunScenes[index];
 return {title,tick,frames,speed,at:sunScenes.slice(0,index).reduce((n,q)=>n+q[2],0)};
}
// The slider measures simulation ticks within one shot. Its right
// stop is the final playable tick, or the exact end of the film.
function sunCutLimit(cut){
 return cut.frames*cut.speed-(cut.at+cut.frames===sunLength?0:1);
}
function sunCutStep(cut,frame){
 return clamp(Math.floor((frame-cut.at)*cut.speed),0,sunCutLimit(cut));
}
function sunCutFrame(cut,tick){
 return cut.at+clamp(Math.floor(tick),0,sunCutLimit(cut))/cut.speed;
}
function sunSection(frame){
 let i=0;
 while(i<sunScenes.length-1&&frame>=sunScenes[i][2])frame-=sunScenes[i++][2];
 return i;
}
function cleanPrint(){
 const sheet=silverPrint();
 const bytes=Uint8Array.from(atob(sheet.actions),c=>c.charCodeAt(0));
 return {data:new DataView(bytes.buffer),weather:makeWeather(sheet.day),ring:sheet.ring,end:sheet.end};
}
function printFlight(f){
 const saved=WX;
 try{
    WX=f.weather;
    visitRoad();
    Object.assign(f,{cursor:2,next:f.data.getUint16(0,true),tick:0,hand:[0,0,0,0,0]});
 }finally{WX=saved;}
}
function sunProject(f,target){
 const {data,hand}=f;
 const saved=WX;
 try{
    WX=f.weather;
    while(f.tick<target&&f.tick<f.end){
       if(f.tick===f.ring)trip.focus=nacreSite.id;
       if(f.tick===f.next){
          const mask=data.getUint8(f.cursor++);
          for(let j=0;j<4;j++)if(mask&1<<j){
             hand[j]=data.getFloat64(f.cursor,true);f.cursor+=8;
          }
          if(mask&16)hand[4]=data.getUint8(f.cursor++);
          if(f.cursor<data.byteLength){
             f.next+=data.getUint16(f.cursor,true);f.cursor+=2;
          }
       }
       const [x,y,cam,pitch,h]=hand;
       IN.x=x;IN.y=y;IN.cam=cam;IN.pitch=pitch;
       IN.jump=h&1;IN.grab=h>>1&1;IN.sunbow=h>>2&1;IN.drop=h>>3&1;
       IN.mora=h>>4&1;IN.sprint=!!(h&32);
       oneStep();f.tick++;
    }
 }finally{WX=saved;}
}
// Keep the earned stamps as practice starting points. A borrowed
// take may never appear as the viewer's record or their rival.
function takeTheLetter(){
 if(!solarPractice())return false;
 const r=trip.road,log=journal.road;
 swiftPrints.delete(journal);
 if(log)Object.assign(log,{time:0,bright:false,feathers:false});
 if(r){
    Object.assign(r,{order:0,ticks:0,bright:0,feathers:0,finish:0,record:false,prize:0,completed:false});
    for(const b of r.arrows)if(!b.target&&!b.taken)borrowedArrows.add(b);
 }
 solarCancel();noonRelease();
 IN.x=IN.y=IN.mora=IN.sunTap=IN.grab=IN.jump=IN.drop=0;IN.sprint=false;
 readWeather(clock);castLee(true);
 return true;
}
const borrowedArrows=new WeakSet();
