/* During a duet, sample each physical gamepad exactly once. A single
   pad belongs to player two. A second device joins the vacant seat
   without moving a live pilot. Pause on removal so a disconnected
   device cannot leave a held attack, camera turn or menu press. */
function crewDuoPads(d,devices,now){
 const list=[];
 for(let i=0;i<devices.length;i++){
    const p=devices[i];
    if(p?.connected&&p.mapping==='standard'&&p.axes&&p.buttons)list.push(i);
 }
 const start=!d.dual;
 const state=d.dual??={indices:[-1,-1],frames:[null,null],wait:[false,false]};
 for(const i of state.indices){
    if(i>=0&&!list.includes(i)){
       d.padLost=true;
       crewRest(d);return;
    }
 }
 if(start&&list.length>1&&list.includes(controller.index))state.indices[0]=controller.index;
 for(const index of list){
    if(state.indices.includes(index))continue;
    const side=state.indices[0]<0&&(state.indices[1]>=0||list.length>1)?0:1;
    if(state.indices[side]>=0)break;
    state.indices[side]=index;
    state.wait[side]=start;
    if(!start)crewSay(d,'Controller connected  ·  P'+(side+1),2);
 }
 for(let i=0;i<2;i++){
    const index=state.indices[i];
    if(index<0)continue;
    const f=padFrame(state.frames[i]||freshPad(),devices[index],now);
    if(!f)continue;
    if(controller.index===index)controller.frame=f;
    // A held menu button cannot become a jump on the other side.
    if(state.wait[i]){
       if(f.held||f.used){state.frames[i]=freshPad();continue;}
       state.wait[i]=false;
    }
    state.frames[i]=f;
    if(f.tap&(PAD.menu|PAD.view)){
       controller.index=index;controller.frame=f;controller.quiet=false;
       if(!padUI)padMode(true);
       if(f.tap&PAD.menu)crewRest(d);
       else crewCommand('guide');
       return;
    }
    const c=i?crewRightHandle(d):d.controls;
    let tap=crewPadMask(f.tap);
    // Left/right cycle your own two seats. Up/down trade the two
    // fighters in your current pair, whatever the starting loadout.
    if(tap&0xf00){
       tap&=~0xf00;
       tap|=f.tap&(PAD.left|PAD.right)?CREW_KEY.next:CREW_KEY.handoff;
    }
    c.tap|=tap;
 }
 controller.last=now;
}
