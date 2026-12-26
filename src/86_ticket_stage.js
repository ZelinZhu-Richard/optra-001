/* Never let a borrowed ticket write an island or credit a night
   shift. 'play' is borrowed only inside a synchronous sound / picture
   pass. Fast seeks use the quiet path of the postcard projector. */
let ticketDesk=null;
function ticketScope(play,fn){
 const from=mode,seek=cardDesk.seeking,v=muted,lantern=onLantern,turn=turnWithTrain;
 try{
    mode=play?'play':'postcard';cardDesk.seeking=!play;
    if(!play)muted=true;
    turnWithTrain=()=>{};
    onLantern=play?lineSonic:()=>{};
    return fn();
 }finally{
    mode=from;cardDesk.seeking=seek;muted=v;onLantern=lantern;turnWithTrain=turn;
 }
}
function ticketVoices(d,fn){
 // Borrow the film bus so an abrupt pause or cut fades outstanding
 // chimes as well as the streaming wind.
 if(!muted&&AC?.state==='running')minuteVoices(d,()=>ticketScope(true,fn));
 else ticketScope(false,fn);
}
function ticketSilence(d){
 minuteQuiet(d);
 Object.assign(lineSound,{beat:-1,section:'',last:0,fly:-1,range:1e5,field:-1});
}
function ticketLoad(d,r){
 ticketSilence(d);minuteClearStage();
 d.q=ticketScope(false,()=>ticketStart(r));
 const q=d.q;
 ticketScope(false,()=>{
    prepScene();onSim(0);simClock=burntCells=0;
    if(r.words.length&&!ticketSeek(q,r.end)){
       // An input stream extending past the last legal landing is
       // played only up to that landing. No unread word can run.
       q.end=q.tick;q.fork=Math.min(q.fork,q.end);
    }
    ticketSeek(q,Math.min(r.shutter,q.end));
 });
 d.view={lens:r.lens,pan:r.pan,tilt:r.tilt,distance:r.distance};
 d.live=false;d.submitted=false;d.undo=null;d.lesson=null;d.playing=false;
 d.carry=d.fade=0;d.state='watch';d.dirty=true;d.drawn=-1;d.handoff=null;
 d.marks='';d.drag=null;d.strike=0;d.saved=-1;d.pressed.clear();
}
function ticketPlace(d,t){
 const to=clamp(Math.round(t),0,d.q.end);
 if(!Number.isFinite(to))return;
 ticketScope(false,()=>ticketSeek(d.q,to));
 d.dirty=true;
}
function ticketPaint(d,hard=false){
 const q=d.q,t=q.tick,delta=t-d.drawn;
 const reset=hard||d.drawn<0||delta<0||delta>21;
 const dt=reset?0:delta*STEP;
 ticketScope(true,()=>{
    if(reset){
       blueHour=0;
       BITS.length=smokes.length=0;fallLeaves.clear();
       skyPost.reset();letter.open=q.open;closeFolds();
       POSE.ph=q.stride-(P.state==='ground'&&P.speed>.4?.283*(3.6+P.speed*1.45):0);
       POSE.cph=POSE.sq=0;
       for(const k of jointKeys)POSE.a[k]=0;
       poseTuck(.283,clock);POSE.ph=q.stride;
       moveScarf(.58);
    }else if(dt){
       POSE.ph=q.stride-(P.state==='ground'&&P.speed>.4?dt*(3.6+P.speed*1.45):0);
       letter.open=sat(q.open-dt*(P.state==='glide'?5.2:-6.5));
    }
    if(reset||Math.floor(t/12)!==Math.floor(d.drawn/12))onSim(dt||.1);
    liveT=clock-dt;
    ticketAngle(d,dt,reset);
    ticketGhost(d);
    draw(dt);
 });
 if(!d.printing)ticketHeadline(d);
 d.dirty=false;d.drawn=t;
}
function ticketPick(d,lens){
 if(!d||d.state!=='watch'||d.busy)return;
 d.view.lens=lens??(d.view.lens+1)%3;
 d.fade=0;d.dirty=true;d.drawn=-1;
 ticketUI(d);
}
function ticketHeadline(d){
 const el=$('tkEnd'),q=d.q;
 const showTitle=d.state==='watch'&&q.tick>7820&&q.fork===TICKET_END&&q.end===TICKET_END&&d.view.lens===0;
 el.hidden=!showTitle;
 if(!showTitle)return;
 const width=Math.min(1920,Math.max(750,Math.round(innerWidth*devicePixelRatio)));
 if(el.width!==width){el.width=width;el.height=Math.round(width*9/16);}
 const c=el.getContext('2d');c.clearRect(0,0,el.width,el.height);
 ticketWords(c,q.tick/4-1);
}
function ticketWords(c,j){
 if(j<1945)return;
 const alpha=ss(1955,1993,j);
 c.save();
 c.scale(c.canvas.width/1920,c.canvas.height/1080);
 c.globalAlpha=alpha;
 const fade=c.createLinearGradient(0,0,0,647);
 fade.addColorStop(0,'#fff3d4dc');fade.addColorStop(.57,'#fff3d49d');fade.addColorStop(1,'#fff3d400');
 c.fillStyle=fade;c.fillRect(0,0,1920,648);
 c.translate(960,348+(1-alpha)*24);
 c.textBaseline='middle';c.textAlign='center';
 c.shadowBlur=14;c.shadowColor='#fff3d488';
 c.fillStyle='#1b3147';c.font='600 207px Book,Georgia,serif';c.letterSpacing='-6px';
 c.fillText('Deckle',0,-39);
 c.shadowBlur=0;
 const ink='#963820',hold=ss(1968,2007,j);
 c.globalAlpha=alpha*hold;
 c.font='700 32px Body,sans-serif';c.letterSpacing='8px';c.fillStyle=ink;
 c.fillText('THE LANTERN LINE',4,85+(1-hold)*9);
 c.strokeStyle=ink;
 for(const side of [-1,1]){
    c.save();c.scale(side,1);
    c.beginPath();c.moveTo(94,-179);c.lineTo(94+136*hold,-179);
    c.lineWidth=2;c.stroke();
    c.restore();
 }
 c.translate(0,-177);c.rotate(-.119);
 c.fillStyle=ink;
 c.beginPath();c.moveTo(-52,-12);c.lineTo(49,-32);c.lineTo(-11,15);c.closePath();c.fill();
 c.fillStyle='#da5e32';c.beginPath();c.moveTo(-20,5);c.lineTo(49,-32);c.lineTo(-22,24);c.closePath();c.fill();
 c.fillStyle='#a93823';c.beginPath();c.moveTo(-9,5);c.lineTo(49,-32);c.lineTo(12,20);c.closePath();c.fill();
 c.lineWidth=2;c.strokeStyle='#ffe5b1';
 c.beginPath();c.moveTo(-19,4);c.lineTo(49,-32);c.lineTo(-9,5);c.stroke();
 c.restore();
}
