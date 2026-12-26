/* A cut refers to an instant of the simulation. Independent shots can
   share the same flight. Only whole numbers go on the negative. */
const rushLimit=21600,cutLimit=96;
const lensNames=['Pilot','Wingtip','Chase','Ravel','Brass lock','Tuck','Horizon','Above','Wind Sight'];
const frameKnobs={
 pan:{min:-180,max:180,value:0},tilt:{min:-68,max:68,value:0},
 zoom:{min:50,max:210,value:100},roll:{min:-42,max:42,value:0}
};
function shotAt(tick,lens=0,extra={}){
 return {tick,lens,pan:0,tilt:0,zoom:100,roll:0,move:false,...extra};
}
function shotIndex(cuts,tick){
 let a=0,b=cuts.length;
 while(a+1<b){
    const m=(a+b)>>1;
    if(cuts[m].tick<=tick)a=m;
    else b=m;
 }
 return a;
}
function validShots(edit,end){
 if(!edit||!Number.isInteger(edit.start)||!Number.isInteger(edit.stop)||
    edit.start<0||edit.stop>end||edit.start>=edit.stop)return false;
 const {cuts}=edit;
 return Array.isArray(cuts)&&cuts.length>0&&cuts.length<=cutLimit&&cuts[0]?.tick===0&&
    cuts.every((a,i)=>a&&Number.isInteger(a.tick)&&a.tick<=end&&(!i||cuts[i-1].tick<a.tick)&&
      Number.isInteger(a.lens)&&a.lens>=0&&a.lens<lensNames.length&&typeof a.move==='boolean'&&
      (!a.move||i>0)&&Object.entries(frameKnobs).every(([key,r])=>
         Number.isInteger(a[key])&&a[key]>=r.min&&a[key]<=r.max));
}
function rawFilm(book){
 if(!book||book.start!==0||!book.end||book.end>rushLimit)return null;
 const words=new Uint32Array(book.end);
 for(const row of book.entries){
    if(row.at>=book.end)break;
    words.set(row.hands.subarray(0,Math.min(book.end-row.at,stormTake)),row.at);
 }
 return words;
}
function clipFlight(book,to=book.end){
 const tick=clamp(Math.floor(to),0,book.end);
 if(book.start||!Number.isFinite(tick))return null;
 const q=seekChase(book,tick);
 const entries=[];
 for(const e of book.entries){
    if(e.at>=tick&&e.at>0)break;
    const hands=e.hands.slice();
    hands.fill(0,Math.min(tick-e.at,stormTake));
    entries.push({at:e.at,anchor:copyChase(e.anchor),hands});
 }
 return {q,book:{entries,start:0,end:tick,cuts:book.cuts+1}};
}
function readClips(book){
 const q=copyChase(book.entries[0].anchor),beats=[];
 let seen=q.id;
 for(const row of book.entries){
    const last=Math.min(book.end-row.at,stormTake);
    for(let i=0;i<last;i++){
       squallStep(q,chaseHand(row.hands[i]));
       if(q.id===seen)continue;
       for(let j=q.marks.length-1;j>=0;j--){
          const a=q.marks[j];if(a.id<=seen)break;
          if(['perfect','part','tear','caught','latch','release','roll'].includes(a.what)){
             beats.push({what:a.what,tick:q.tick,section:q.section});
          }
       }
       seen=q.id;
    }
 }
 return {beats,q};
}
function storyCut(end){
 const track=[
   [0,1],[1.41,0],[4.43,5],[6.21,0],[9.76,4],[11.77,2],[13.86,8],[18.51,1],
   [21.26,0],[24.01,2],[26.82,0],[30.88,3],[33.01,8],[36.07,1],[38.19,0],
   [41.82,5],[43.49,1],[45.88,0]
 ];
 return {start:0,stop:end,cuts:track.map(([time,lens])=>shotAt(Math.round(time*120),lens)).filter(a=>a.tick<end)};
}
// Build a new edit from the actual times of rolls, cuts and impacts.
// Reserve space around the strongest moments first, then fill the gaps.
function flightEdit(beats,end){
 const cuts=[shotAt(0,1)];
 const put=(tick,lens,pan,move=false,gap=197)=>{
    if(tick<gap||end-tick<118||cuts.length>=cutLimit||cuts.some(a=>Math.abs(a.tick-tick)<gap))return;
    cuts.push(shotAt(tick,lens,{pan,move}));
 };
 for(const b of beats){
    if(b.what==='part'){
       put(b.tick-172,4,0);
       put(b.tick+92,3,b.section%2?-14:12);
    }else if(b.what==='latch')put(b.tick-44,2,0);
 }
 for(const b of beats){
    if(b.what==='perfect')put(b.tick-146,8,0);
    if(b.what==='tear')put(b.tick-112,5,4);
 }
 for(const b of beats){
    if(b.what==='release')put(b.tick-87,0,0,false,320);
    if(b.what==='caught')put(b.tick-86,1,0,false,309);
 }
 const other=[0,2,1,6,0,5,7,8];
 cuts.sort((a,b)=>a.tick-b.tick);
 const boundaries=cuts.map(a=>a.tick).concat(end);
 for(let i=1,n=0;i<boundaries.length;i++){
    const left=boundaries[i-1],d=boundaries[i]-left;
    const k=Math.ceil(d/592);
    for(let j=1;j<k;j++)put(left+Math.round(j*d/k),other[n++%other.length],0);
 }
 cuts.sort((a,b)=>a.tick-b.tick);
 return {start:0,stop:end,cuts};
}
function joinEdit(edit,pivot,beats,end){
 // Keep the old framing right up to the takeover.
 const cuts=edit.cuts.filter(c=>c.tick<=pivot&&c.tick<end);
 const tail=flightEdit(beats,end);
 for(const c of tail.cuts){
    if(c.tick>pivot+95&&cuts.length<cutLimit)cuts.push(c);
 }
 return {start:Math.min(edit.start,Math.max(0,end-120)),stop:end,cuts};
}
function changeCut(edit,tick,patch,insert=false){
 const cuts=edit.cuts.slice(),i=shotIndex(cuts,tick),old=cuts[i];
 if(insert&&old.tick!==tick){
    if(cuts.length>=cutLimit)return edit;
    cuts.splice(i+1,0,{...old,tick,move:false,...patch});
 }else cuts[i]={...old,...patch};
 return {...edit,cuts};
}
function trimCut(edit,tick){
 const cuts=edit.cuts.slice(),i=shotIndex(cuts,tick);
 if(i===0)return edit;
 cuts.splice(i,1);
 return {...edit,cuts};
}
function filmRack(edit,end){
 if(!validShots(edit,end))throw Error('Incomplete film');
 const rack={current:edit,undo:[],redo:[]};
 rack.set=(next,carry=false)=>{
    if(!validShots(next,end)||next===rack.current)return false;
    if(!carry){
       rack.undo.push(rack.current);if(rack.undo.length>96)rack.undo.shift();
    }
    rack.current=next;rack.redo.length=0;
    return true;
 };
 rack.back=(again=false)=>{
    const [before,after]=again?[rack.redo,rack.undo]:[rack.undo,rack.redo];
    if(!before.length)return false;
    after.push(rack.current);
    rack.current=before.pop();
    return true;
 };
 return rack;
}

// Amber is the recording's actual future. Mint is a fresh forecast from
// the current pose. It never reads the samples in the amber trail.
function filmPath(book,q,length=216){
 const clone=copyChase(q);
 const path=[];
 const end=Math.min(book.end,q.tick+length);
 for(let i=q.tick;i<end;i++){
    const row=book.entries[Math.floor(i/stormTake)];
    squallStep(clone,chaseHand(row.hands[i%stormTake]));
    if((i-q.tick+1)%12===0||i+1===end){
       path.push({tick:i+1,x:clone.p.x,y:clone.p.y,hit:clone.score.harm>q.score.harm,turn:clone.p.guard>0});
    }
 }
 return path;
}
