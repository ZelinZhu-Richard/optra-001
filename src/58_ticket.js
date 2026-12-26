/* A visitor's train. The passenger, wind field, lift, moving contact
   surface, combat and Firefly Fan use the same simulation as the island.
   The beat is always 120 Hz, independent of film or display frame rate.
   Views, checkpoints and the prediction desk never drive the feet. */
const TICKET_START=959,TICKET_STEP=60,TICKET_FLIGHT=1440;
function ticketStick(x,y,run=false,jump=false,fan=false,skip=false,launch=false,drop=false){
 const axis=v=>clamp(Math.round(v*15),-15,15)&31;
 return axis(x)|axis(y)<<5|(+!!run<<10)|(+!!jump<<11)|(+!!fan<<12)|
   (+!!skip<<13)|(+!!launch<<14)|(+!!drop<<15);
}
function ticketPilot(q){
 const n=q.tick+1,d=caravan.duty,a=q.driver;
 if(!d)return ticketStick(0,n>=7809?1:0,false,false,false,false,n===7640);
 if(d.phase==='charge'&&a.prev!==d.phase)a.swing=a.jump=false;
 a.prev=d.phase;
 const eta=lineReadyTime(d),sweep=d.move==='wing'||d.move==='split';
 const v=sweep&&eta>-.16&&eta<2.44?(d.lane>=0?-3.09:3.09):0;
 const stop=d.phase==='charge'||d.phase==='cast'||d.phase==='quiet';
 const x=Math.abs(d.v-v)>.22?(v>d.v?1:-1):0;
 const y=stop&&d.u>=lineLimit(d)-.9?0:1;
 const jump=!a.jump&&d.move==='thread'&&eta<=.403&&!!caravan.rider;
 const hit=!a.swing&&d.move==='spark'&&eta<=.22;
 if(jump)a.jump=true;
 if(hit)a.swing=true;
 return ticketStick(x,y,false,jump,hit);
}
function ticketHands(n,word){
 // The opening bell and the start of the shift are part of the cut.
 // A takeover during the lift queues the player for Orra's handoff.
 if(n<=TICKET_START)word=0;
 const d=caravan.duty;
 IN.x=(word<<27>>27)/15;IN.y=(word<<22>>27)/15;
 IN.sprint=!!(word&1024);IN.jump=word>>11&1;
 IN.use=d?word>>12&1:0;
 IN.grab=+(n===42||n===TICKET_START||d?.phase==='finish'&&(word&8192)!==0);
 IN.fan=word>>14&1;IN.drop=word>>>15;
}
function ticketKernel(){
 // No fire, loose objects or distant encounters can appear on a roof.
 // Solving just this island of contacts permits instant rewind. Tests
 // compare all 8,280 ticks to a second run through oneStep().
 clock+=STEP;readWeather(clock);castLee();
 if(IN.fan||trip.firefly)fanStep();
 stepPlayer(STEP);
 if(caravan.duty)nightStep();
 journeyStep(STEP);
}
function ticketStart(r=firstTicket()){
 WX=makeWeather('2026-12-25');
 resetRun();freshJournal();lineHands();
 lineDeck(caravan.now,lineDistance());lineDeck(caravan.last,lineDistance()-lanternSpeed*STEP);
 Object.assign(P,{x:7.37,z:184.26,y:groundAt(7.37,184.26),yaw:-1.159});
 IN.cam=P.yaw;
 const q={tick:0,fork:r.fork,end:r.end,exit:0,won:0,stop:'',stride:0,open:0,driver:{prev:'',swing:false,jump:false},
    words:new Uint16Array(TICKET_MAX),anchors:[],events:[],onBeat:null};
 q.words.set(r.words,r.fork);
 q.anchors[0]=ticketAnchor(q);
 return q;
}
function ticketRecord(q,shutter=q.tick,view=null){
 const r=firstTicket(shutter);
 r.fork=q.fork;r.end=q.end;r.words=q.words.slice(q.fork,q.end);
 if(view)for(const key of ['lens','pan','tilt','distance'])r[key]=view[key];
 return r;
}
function ticketTick(q,hand,whole=false){
 if(q.stop||q.tick>=TICKET_MAX)return false;
 const live=hand!==undefined,i=q.tick;
 if(live){
    if(i<q.end){
       q.anchors.length=Math.min(q.anchors.length,Math.floor(i/TICKET_STEP)+1);
       while(q.events.length&&q.events.at(-1).tick>i)q.events.pop();
    }
    q.fork=Math.min(i,q.fork);q.words[i]=hand;q.end=i+1;
 }else if(i>=q.end)return false;
 const w=i<q.fork?ticketPilot(q):q.words[i];
 if(i<q.fork)q.words[i]=w;
 ticketHands(i+1,w);
 const duty=caravan.duty,phase=duty?.phase,damage=duty?.damage;
 if(whole)oneStep();else ticketKernel();
 q.tick++;
 if(q.tick%2===0){
    if(P.state==='ground'&&P.speed>.4)q.stride+=2*STEP*(3.6+P.speed*1.45);
    q.open=sat(q.open+2*STEP*(P.state==='glide'?5.2:-6.5));
 }
 const d=caravan.duty;
 if(!q.won&&d?.phase==='finish')q.won=q.tick;
 if(!q.exit&&q.tick>TICKET_START&&!d){
    q.exit=q.tick;
    // The adventure's free-ride camera faces along the engine again.
    if(q.won){IN.cam=caravan.cam;IN.pitch=-.15;}
 }
 if(q.tick===TICKET_MAX)q.stop='time';
 else if(q.exit){
    if(!q.won)q.stop='left';
    else if(q.tick-q.exit>=TICKET_FLIGHT)q.stop='flight';
    else if(!caravan.rider&&(P.state==='ground'||P.state==='climb'||P.state==='swim'||P.fade>0||
       P.y<Math.max(0,groundAt(P.x,P.z))+2.5))q.stop='land';
 }
 if(d&&(phase!==d.phase||d.damage>damage)){
    const missed=d.phase==='quiet'&&phase==='cast'&&d.move==='spark';
    const type=d.damage>damage?'hurt':missed?'miss':d.phase;
    const ev={tick:q.tick,type,stage:d.stage,move:d.move,perfect:!!d.arm};
    if(!q.events.length||q.events.at(-1).tick<q.tick)q.events.push(ev);
    if(q.onBeat)q.onBeat(ev);
 }
 if(q.tick%TICKET_STEP===0&&!q.anchors[q.tick/TICKET_STEP])q.anchors[q.tick/TICKET_STEP]=ticketAnchor(q);
 return true;
}
function ticketSeek(q,t){
 if(!Number.isInteger(t)||t<0||t>q.end)return false;
 const index=Math.min(q.anchors.length-1,Math.floor(t/TICKET_STEP));
 if(q.tick>t||q.tick<index*TICKET_STEP)ticketBack(q,q.anchors[index]);
 while(q.tick<t)if(!ticketTick(q))return false;
 return true;
}
