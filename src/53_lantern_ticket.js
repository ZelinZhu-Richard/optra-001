/* A ticket keeps the phase of the train, never its geometry. To resume,
   rebuild the whole chain from the clock. Reject any seat that does
   not coincide with its saved position on that surface. */
function readLineBook(a){
 const n=x=>Number.isSafeInteger(x)&&x>=0?Math.min(999999,x):0;
 const best=[0,1].map(i=>Number.isSafeInteger(a?.best?.[i])&&a.best[i]>=1900&&a.best[i]<1e9?a.best[i]:0);
 const wins=best[0]?n(a?.wins):0;
 return {best:wins?best:[0,0],wins,flies:wins?n(a?.flies):0,rise:wins?Math.min(fireflyHeight*100,n(a?.rise)):0,lights:wins?7:[0,1,3,7].includes(a?.lights)?a.lights:0,
   clean:wins?n(a?.clean)&3:0,perfect:wins?Math.min(n(a?.perfect),10):0,rides:n(a?.rides),visited:n(a?.visited)&511,laps:n(a?.laps),
   travel:Number.isFinite(a?.travel)?clamp(a.travel,0,1e11):0};
}
function lineRecord(p=P){
 const r=caravan;
 if(p!==P||!(r.rider||r.call||r.duty||r.grace>0&&P.state==='air'))return r.offset?{offset:r.offset}:null;
 const a=r.rider;
 return {offset:r.offset,duty:r.duty&&{...r.duty},u:a?.u,v:a?.v,call:r.call&&{...r.call},grace:r.grace,cam:r.cam,
    aboard:r.aboard,look:IN.cam,pitch:IN.pitch,coy:P.coy,tired:P.tired,jumped:!!P.jumped,
    airT:P.airT,stun:P.stun,rest:P.rest,jbuf:P.jbuf};
}
function readLineTrip(t){
 if(!t||!Number.isFinite(t.offset)||Math.abs(t.offset)>lineCourse.length*2)return null;
 const out={offset:t.offset},a=t.call;
 if(a&&Number.isSafeInteger(a.tick)&&a.tick>=0&&a.tick<lineLiftTicks&&
   [a.x,a.y,a.z,a.yaw].every(Number.isFinite)&&Math.abs(a.yaw)<1e9&&
   horiz(a,lanternStop)<3.85&&Math.abs(a.y-lanternStop.y)<1.32&&
   Math.abs(a.y-groundAt(a.x,a.z))<.32){
   out.call={x:a.x,y:a.y,z:a.z,yaw:a.yaw,tick:a.tick};
 }
 if(Number.isFinite(t.u)&&Number.isFinite(t.v)&&t.u>=-.00001&&t.u<=dragonSpan+.00001&&Math.abs(t.v)<=trainWide+.00001){
    out.u=clamp(t.u,0,dragonSpan);out.v=clamp(t.v,-trainWide,trainWide);
 }
 out.duty=readNightShift(t.duty);
 if(!out.call&&out.u==null&&!out.duty&&!(t.grace>0))return out;
 Object.assign(out,{
    cam:usableNumber(t.cam,-100,100),look:usableNumber(t.look,-1e9,1e9),pitch:usableNumber(t.pitch,-1.6,1.6),
    aboard:Number.isSafeInteger(t.aboard)&&t.aboard>=0?t.aboard%14400:0,grace:usableNumber(t.grace,0,1.06),
    coy:usableNumber(t.coy,-1,.13),jumped:t.jumped===true,tired:t.tired===true,airT:usableNumber(t.airT,0,20),
    stun:usableNumber(t.stun,0,1.3),rest:usableNumber(t.rest,0,3),jbuf:usableNumber(t.jbuf,-1,.13)
 });
 return out;
}
function restoreLine(s){
 const r=caravan,t=s.line,p=s.P;
 if(!t||!lineAllowed()||isHeronZone()||paperBird.borrowed)return false;
 r.offset=t.offset;
 if(!p.free||s.flight?.silk||skiff.catching||isSailing()||!validSpot([p.x,p.y,p.z])||
    !(t.call||t.u!=null||t.duty||t.grace>0))return false;
 const phase=lineDistance();
 lineDeck(r.now,phase);lineDeck(r.last,phase-STEP*lanternSpeed);
 if(t.call){
    const a=t.call,d=phase-lineLiftStart-a.tick*STEP*lanternSpeed;
    const want=lineLiftPosition(a,a.tick/lineLiftTicks,lineSpot(r.now,lineLiftSeat));
    if(Math.abs(d-Math.round(d/lineCourse.length)*lineCourse.length)>.01||distanceTo(p,want)>.01||
       !['air','ground','glide'].includes(p.state))return false;
    r.call=a;
 }else if(t.u!=null){
    const f=lineSpot(r.now,t.u,t.v,0,r.foot);
    if(p.state!=='ground'||distanceTo(p,f)>.001||Math.hypot(p.vx,p.vz)>15||Math.abs(p.vy)>14)return false;
    plantOnLine(f,false);r.cam=lineHeading(r.now,t.u);
 }else {
    if(!(t.grace>0||t.duty)||p.state!=='air'||!lineNear(phase,p.x,p.y,p.z,23)||
       p.y<=groundAt(p.x,p.z)+1||nearSurface(p.x,p.y+.65,p.z,.72)||
       Math.hypot(p.vx,p.vz)>48||Math.abs(p.vy)>30)return false;
    r.cam=t.cam;r.grace=t.grace;
 }
 Object.assign(P,{state:p.state,x:p.x,y:p.y,z:p.z,yaw:p.yaw,vx:p.vx,vy:p.vy,vz:p.vz,
    stam:clamp(p.stam,0,P.max),speed:Math.hypot(p.vx,p.vz),stun:t.stun,airT:t.airT,rest:t.rest,
    coy:t.coy,tired:t.tired,jbuf:t.jbuf,jumped:+t.jumped});
 r.awake=true;r.skip=0;r.aboard=t.aboard;
 takeNightTicket(t.duty,r);
 IN.cam=t.look;IN.pitch=t.pitch;
 STAT.breakLine=!!s.S.breakLine;STAT.trackT=s.S.trackT||0;
 airAt(P.x,P.y+.81,P.z,P.air);
 return true;
}

function readNightShift(data){
 if(!data||!linePulseKinds.includes(data.phase)||!lineKinds.includes(data.move))return null;
 const d=newNightShift(data.expert===1);
 const int=(name,hi,lo=0)=>Number.isSafeInteger(data[name])&&data[name]>=lo&&data[name]<=hi;
 if(!int('expert',1)||!int('stage',2)||!int('time',1e9)||!int('tick',1e9)||data.time>data.tick||
    !int('start',linePrizeTicks)||!int('cue',data.start)||!int('fan',81,-1)||
    !int('health',3)||!int('assist',3)||!int('thud',64)||!int('slow',9)||!int('shine',61)||
    !int('flash',133)||!int('arm',1)||!int('teach',1)||!int('hold',15))return null;
 if(!['damage','rescues','clean','index','score','perfect'].every(k=>int(k,1e8)))return null;
 if(!int('hits',lineTargets[data.expert][data.stage]))return null;
 if(data.phase!=='rescue'&&data.health===0)return null;
 // The renderers and camera use the phase's own elapsed fraction.
 // Never accept a timed phase with an empty or unrelated clock.
 const {phase,start,cue,hits,move,expert,stage}=data;
 const timed=phase==='charge'||phase==='quiet';
 const duration={rescue:198,return:flybackTicks,finish:linePrizeTicks,rise:201}[phase]||0;
 if(timed?(start<45||start>228):start!==duration)return null;
 if(!!cue!==!!start||expert&&data.assist)return null;
 const full=hits===lineTargets[expert][stage];
 if(phase!=='rescue'&&full!==(phase==='gather'||phase==='finish'||phase==='rise'))return null;
 if((phase==='charge'||phase==='cast'||phase==='return')&&(
    !data.index||!lineGates[stage].moves.includes(move)||
    move!==lineGates[stage].moves[(data.index-1)%lineGates[stage].moves.length]||
    data.at>lineGates[stage].at+.001||Math.abs(data.lane)>3.761))return null;
 if(phase==='return'&&move!=='spark'||phase==='charge'&&data.at!==lineGates[stage].at)return null;
 if(data.phase==='finish'||data.phase==='gather'){
    if(data.stage!==2||data.hits!==lineTargets[data.expert][2])return null;
 }
 if(![data.u,data.v,data.height,data.at,data.up,data.lane,data.speed,data.turnU,data.turnV,data.turnH].every(Number.isFinite))return null;
 if(!Number.isFinite(data.walk)||Math.abs(data.walk)>11||data.u<-.0001||data.u>dragonSpan+.0001||Math.abs(data.v)>trainWide+.001||Math.abs(data.height)>10||
    Math.abs(data.up)>8||Math.abs(data.lane)>5||data.speed<0||data.speed>26||Math.abs(data.turnV)>5.25||
    data.turnU<-.001||data.turnU>dragonSpan+.001||Math.abs(data.turnH)>9||
    data.at<-.51||data.at>(data.phase==='finish'?1e9:dragonSpan+.001))return null;
 if(['charge','cast','return'].includes(data.phase)&&data.speed<6)return null;
 for(const k of Object.keys(d))d[k]=data[k];
 return d;
}
function takeNightTicket(d,r){
 if(!d||r.call||d.expert&&!journal.line.wins)return;
 if(d.phase==='finish'&&(!journal.line.wins||journal.line.lights!==7||!r.rider))return;
 if(d.phase==='rescue'&&r.rider)return;
 if(r.rider&&Math.hypot(d.u-r.rider.u,d.v-r.rider.v)>.011)return;
 if(!r.rider&&d.hold<=0&&distanceTo(P,lineSpot(r.now,d.u,d.v,d.height))>.26)return;
 if(d.stage>0&&(journal.line.lights&((1<<d.stage)-1))!==((1<<d.stage)-1))return;
 r.duty=d;
}
