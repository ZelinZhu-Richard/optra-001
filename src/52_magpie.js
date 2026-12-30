/* The Star Thief is a second reading of three accepted wingbeats.
   Give the island the light you brought back, and keep the original
   score, tape, and route through the rings entirely in the race. */
const magpieSlots=[
 {open:11.273,ask:replyAsk,close:replyLast,limit:3},
 {open:17.367,ask:18.736,close:20.476,limit:4},
 {open:24.226,ask:sparkStrike-1.42,close:sparkStrike+.2,limit:6}
];
function magpieStart(f,calm=false){
 if(calm||f.rehearsal||f.race||f.board||f.drill)return null;
 return {lit:0,count:0,win:[null,null,null],last:null,glow:0};
}
function magpieLoose(q,r,limit){
 const ids=[];
 for(let i=0;i<limit;i++)if(q.marks[i]===0&&!(r.lit&1<<i))ids.push(i);
 return ids;
}
function magpiePress(q,r,event,grade){
 if(!r)return;
 let slot=-1,power=0;
 if(event==='beat'){
    const pair=replyWindow(q.t);
    if(pair){slot=0;power=pair;}
    else if(q.t>=magpieSlots[1].ask&&q.t<=magpieSlots[1].close){
       slot=1;power=q.t>=sparkLiftStart&&q.t<sparkLiftEnd?2:1;
    }
 }else if(event==='rescue'&&q.save>0){slot=2;power=grade;}
 if(slot<0||r.win[slot])return;
 const lost=magpieLoose(q,r,magpieSlots[slot].limit);
 if(!lost.length)return;
 const cargo=lost.slice(0,2),stars=cargo.slice(0,power),socket=q.caught+r.count;
 for(const i of stars)r.lit|=1<<i;
 r.count+=stars.length;r.glow=q.tick;
 return r.last=r.win[slot]={slot,cargo,stars,socket,power,tick:q.tick,time:q.t};
}
function magpieFrame(q,r){
 if(!r||q.t<magpieSlots[0].open||q.t>sparkStrike+2.671)return;
 for(let i=0;i<3;i++){
    const a=magpieSlots[i],win=r.win[i];
    if(q.t<a.open||q.t>a.close+1.81)continue;
    const age=win?(q.tick-win.tick)*STEP:0;
    if(win&&age>1.521||!win&&(q.t>a.close+.772||i===2&&q.save))continue;
    const stars=win?.cargo||magpieLoose(q,r,a.limit).slice(0,2);
    if(!stars.length)continue;
    const first=Math.max(a.open,sparkMarks[stars[0]][0]);
    return {slot:i,a,first,stars,win,age};
 }
}
function magpieHome(q,r){
 return r?.count?{...q,caught:q.caught+r.count}:q;
}
// The last pair must be out of Blackfin's snare before the reverse.
function magpieArrival(slot,index){
 return slot===2?.231+.057*index:.813+.184*index;
}
function magpiePin(q,r,i){
 for(const win of r.win)if(win&&i>=win.socket&&i<win.socket+win.stars.length){
    return .351+(q.tick-win.tick)*STEP-magpieArrival(win.slot,i-win.socket);
 }
 return null;
}
