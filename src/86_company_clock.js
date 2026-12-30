/* Browser callbacks can carry a punch, its release and a switch in
   one display frame. Keep their order on the 120 Hz battle timeline.
   Gamepad buttons arrive together when the browser samples the pad. */
function crewDevice(c){
 const down=key=>+c.keys.has(key);
 let held=c.mouse;
 const map=c.right?crewRightKeys:crewKeys;
 for(const key of c.keys)held|=CREW_KEY[map[key]]||0;
 if(c.right)return {x:down('ArrowRight')-down('ArrowLeft'),y:down('ArrowUp')-down('ArrowDown'),held};
 for(const f of c.fingers.values())held|=f.bit;
 return {x:down('KeyD')-down('KeyA')+c.px,y:down('KeyW')-down('KeyS')+c.py,held};
}
function crewInputStamp(c,tap,stamp,now=performance.now()){
 const list=c.strokes,last=list[list.length-1];
 const time=Number.isFinite(stamp)&&stamp>=0&&stamp<=now+20?stamp:now;
 const event=crewDevice(c);
 event.at=Math.max(last?.at||0,time);
 event.tap=tap|0;c.tap|=event.tap;
 if(!event.tap&&last&&!last.tap&&last.held===event.held&&
    (event.at-last.at<2||last.x===event.x&&last.y===event.y)){
    list[list.length-1]=event;return;
 }
 if(list.length>=64){
    // Bound pen and mouse traffic. A button pressed inside the oldest
    // interval remains an edge even when that interval is merged.
    list[1].tap|=list[0].tap;list.shift();
 }
 list.push(event);
}
function crewInputSlices(c,src,count,now=performance.now()){
 if(count<1)return null;
 const list=c.strokes,n=list.length,begin=c.sampleAt;
 c.sampleAt=now;
 if(!n)return null;
 let state=c.previous;
 c.previous=list[n-1];
 if(count===1){list.length=0;return null;}
 // Clamp a stall to the same number of steps as crewFrame. Never
 // manufacture extra time, nor let a late event wait another paint.
 const start=Math.min(now,Math.max(begin,now-1000));
 const width=Math.max(.01,now-start)/count;
 let i=0,tap=src.tap;
 for(let j=0;j<n;j++)tap&=~list[j].tap;
 const frames=new Array(count);
 for(let j=0;j<count;j++){
    const to=start+(j+1)*width;
    while(i<n&&(j===count-1||list[i].at<to)){
       state=list[i++];tap|=state.tap;
    }
    frames[j]={x:clamp(state.x+(src.padX||0),-1,1),y:clamp(state.y+(src.padY||0),-1,1),
       held:state.held|src.padHeld,tap,yaw:src.yaw,pitch:src.pitch};
    tap=0;
 }
 list.length=0;
 return frames;
}
function crewDriveClock(d,q,dt,pace=1){
 const src=crewReadInput(d,dt);
 if(q.port&&crewEntrance(d,q,dt,src)){
    d.controls.sampleAt=performance.now();return;
 }
 // Only the introductory handoff cue uses a slower playback rate.
 // Look input stays real time. Any new action restores full speed.
 if(src.tap&&pace!==1){
    pace=1;d.overlay.lesson.until=d.age;
 }
 d.carry=Math.min(13,d.carry+dt*120*pace);
 const count=Math.floor(d.carry),clock=performance.now();
 const peer=q.thread?.person?crewReadRight(d):null;
 const slices=crewInputSlices(d.controls,src,count,clock);
 const side=peer?crewInputSlices(d.controls.partner,peer,count,clock):null;
 let substep=0;
 while(d.carry>=1&&!q.transfer&&!q.outcome&&!q.port?.dialog&&!q.carbon?.dialog){
    d.carry--;
    const motion=slices?slices[substep]:src;
    crewSeriesStep(q,peer?{...motion,partner:side?side[substep]:{...peer}}:motion);
    if(peer)peer.tap=d.controls.partner.tap=0;
    substep++;
    src.tap=0;d.controls.tap=0;
    if(d.retake?.drill&&crewMomentJudge(d.retake))break;
 }
}
