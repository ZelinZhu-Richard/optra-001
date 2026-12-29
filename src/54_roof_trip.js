/* This is a Tide Post passage. The save anchor stays on land for
   the whole ride. Returning to shore, skipping a book or riding the
   ribbon never rings a bell or writes a best time for an instrument. */
function roofBoard(){
 const transfer=passage;
 if(transfer?!roofFromPost(transfer):!roofFromLamp())return false;
 if(!transfer&&(IN.jump||IN.use||IN.drop||IN.cast))return false;
 const from=transfer?.id||'lamp',to=roofNext(from);
 const a=transfer?.anchor||P;
 const anchor={...a,air:{...a.air},safe:[[a.x,a.y,a.z]],vx:0,vy:0,vz:0,speed:0};
 passage={id:'roofs',stage:'offer',round:1,from,to,post:roofStop(to),
    anchor,origin:transfer?.origin??IN.cam,camera:transfer?.camera,call:roofPassage};
 lineHands();
 onChime('board',passage);
 return beginCall();
}
function roofStart(p){
 // A post may have a roof of its own. After a completed instrument,
 // board from its clear platform and keep the old return point.
 p.start=p.from==='lamp'?p.anchor:{...roofMoor(p.from),yaw:p.anchor.yaw};
 Object.assign(p,{runner:roofRunner(),tick:0,lit:1<<roofFirst,launch:0,
    progress:0,falls:0,speed:0,leaving:false,stanza:false,answer:-1,boost:0,strokes:0,chart:roofChart(p.start,p.to),
    letters:roofLetters[p.to],last:null,boom:null,far:false,started:true});
 p.body=roofWhale(p);p.foot=roofWorld(p);
 const a=p.foot;
 Object.assign(P,{x:a.x,y:a.y,z:a.z,px:a.x,py:a.y,pz:a.z,yaw:a.yaw});
}
function roofInput(p){
 p.jump=!!IN.jump;p.grab=!!IN.grab;
 if(IN.use&&!p.leaving&&p.tick>=roofMount)p.far=!p.far;
 IN.sprint=false;lineHands();IN.mora=0;
}
function roofPlayer(p){
 const w=p.runner,base=p.foot;
 const oldX=P.x,oldZ=P.z;
 const flight=p.tick<roofMount||p.launch;
 const jump=w.on<0||flight;
 const step=roofWorld(p,base);
 const glow=w.beat>0&&!w.catch;
 const glide=glow||p.launch>1&&p.launch<roofLand-21;
 Object.assign(P,{px:P.x,py:P.y,pz:P.z,x:step.x,y:step.y,z:step.z,
    yaw:step.yaw,vx:(step.x-oldX)/STEP,vz:(step.z-oldZ)/STEP,vy:jump?w.vy:0,
    speed:jump?0:Math.hypot(w.vx,w.vz),state:glide?'glide':jump?'air':'ground',
    jumped:+!!jump,jbuf:0,coy:0,dive:0,bank:0,flare:glow?.4:0,wet:0,airT:jump?P.airT+STEP:0,
    cool:0,nx:0,ny:1,nz:0,stam:P.max});
 P.air.x=-Math.sin(p.body.yaw)*8.72;P.air.z=-Math.cos(p.body.yaw)*8.72;
}
function roofArrive(p){
 const {end:a,facing:yaw}=p.chart;
 // Let normal discovery do its own two checks, including the walk
 // up to the instrument. Never fill the chart or a seal by hand.
 restAtPost({anchor:{...p.anchor,...a,yaw,airT:1,state:'ground',cool:0},origin:yaw});
 passage=null;
 lineHands();IN.mora=0;IN.sprint=false;
 seaJournalStep(STEP);
 onChime('shore',p);
}
function roofTick(p){
 p.tick++;
 if(p.last)p.last.age++;
 if(p.tick===1)onChime('lift',p);
 if(p.tick>roofMount){
    if(p.leaving){
       const w=p.runner;
       w.x=damp(w.x,roofBooks[roofDesk].x,6.38,STEP);
       w.z=damp(w.z,roofBooks[roofDesk].z,6.38,STEP);
       w.vx=w.vz=0;w.heading+=angDiff(0,w.heading)*.071;
       if(p.progress>=1){
          if(++p.launch===1)onChime('release',p);
       }
    }else roofStepLocal(p,IN.x,IN.y,p.jump,p.grab,onChime);
    if(p.leaving&&!p.launch)roofAnswer(p);
    roofSail(p);
 }else p.body=roofWhale(p);
 roofPlayer(p);
 if(p.launch>=roofLand)roofArrive(p);
}
const roofPassage={name:'The Rooftop Express',start:roofStart,input:roofInput,step:roofTick};
