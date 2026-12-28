/* Second Sky. Separate the screenplay from action marks. A pair of
   close events may share a chapter button, never a missing scene. */
const CREW_SKY_PAGES=120;
function crewSkyBegin(q){
 const b=q.watchTape,w=q.alba;
 b.older=null;
 b.scenes=[{t:q.real,mode:w.mode,round:w.round}];
}
function crewSkyTrim(b){
 while(b.scenes.length>1&&b.scenes[1].t<=b.start)b.scenes.shift();
}
function crewSkyMark(b,e){
 if(e.type==='circle'){
    const old=b.scenes[b.scenes.length-1];
    b.scenes.push({t:e.at,mode:e.mode,round:e.round});
    switch(e.mode){
       case 'duel':return old.mode==='lift'?null:e.round===1?'First crossing':'Into the storm';
       case 'lift':return 'Caught by the flock';
       case 'change':return 'The wing turns';
       case 'home':return 'She beat us home';
       case 'quiet':return 'The last blow';
       case 'lost':return 'The last guard';
       case 'won':case 'retry':b.closed=true;return null;
    }
 }
 if(e.type==='conductor')return 'Ground wire';
 if(e.type==='seam')return 'Through the seam';
 if(e.type==='feather')return 'Feather catch';
 if(e.type==='tell')return CREW_IRO_MOVES[e.kind]?.name;
 return null;
}
function crewSkyRestore(q,result){
 const w=q.alba,f=result.field;
 w.field={...result.alba.field};
 w.onTick=crewAlbaStory;
 w.practice=true;
 // A copied stage must not resume, follow or save the parked island.
 // Static terrain functions are read-only. Moving ones are rebound.
 q.book=structuredClone(result.book);
 q.book.hand=q.hand;q.book.port=q.carbon.log;
 q.field={...f,paper:{...f.paper,advance:null,follow:null},counters:{},nests:structuredClone(f.nests)};
 crewAlbaBindField(q.field,w);
}

function crewSkyControl(mode){return mode==='duel'||mode==='lift';}
// A story shot does not accept fighting inputs. Begin with the next
// controllable frame or, at the ending, before the decisive exchange.
function crewSkyPoint(b,tick,lead=240){
 const t=clamp(Math.round(tick),b.start,b.end);
 let last=-1;
 for(let i=0;i<b.scenes.length;i++){
    const scene=b.scenes[i];
    if(!crewSkyControl(scene.mode))continue;
    const start=Math.max(b.start,scene.t),end=b.scenes[i+1]?.t??b.end;
    if(end<=start)continue;
    if(t<end)return Math.max(start,t);
    if(scene.mode==='duel'||last===-1)last=Math.max(start,end-lead);
 }
 return last;
}
// A dodge changes local time. Keep the echo on the same fold of the
// live bird even after the old and new wing beats no longer agree.
function crewSkyDouble(q,e){
 if(!crewSkyControl(q.alba.mode)||!crewSkyControl(e.alba.mode))return null;
 const a=crewLead(e),from=e.alba,to=q.alba;
 const p=crewIroLocal(from,a);
 const body=crewIroWorld(to,p.x,p.z,p.lift);
 const turn=angDiff(to.pose.yaw,from.pose.yaw),c=Math.cos(turn),s=Math.sin(turn);
 return {...a,...body,yaw:angDiff(a.yaw+turn,0),vx:c*a.vx+s*a.vz,vz:c*a.vz-s*a.vx};
}
