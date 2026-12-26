/* A carbon copy of the best passage, kept in the same notebook.
   One 9-byte pose at 20 Hz. Artwork follows it, never the physics.
   Keep all twelve splits even if a leisurely run outlasts the tape. */
const REEF_GOLD=1440,REEF_SILVER=1680,REEF_LEAD=144,REEF_MAX=60*120;
const reefClock=q=>q.tick-q.run.start;
const reefMedal=t=>t<=REEF_GOLD?'Gold ribbon':t<=REEF_SILVER?'Silver ribbon':'Reef ribbon';
function reelSample(p){
 const at=v=>Math.round((v+240)*100);
 const x=at(p.x),y=at(p.y),z=at(p.z);
 const angle=Math.round(p.yaw*128/Math.PI)+128;
 return btoa(String.fromCharCode(x>>>8,x&255,y>>>8,y&255,z>>>8,z&255,angle&255,
    clamp(128+Math.round(p.pitch*126),0,255),clamp(128+Math.round(p.bank*126),0,255)));
}
function reelPoint(data,j){
 const a=atob(data.slice(j*12,j*12+12));
 const read=i=>(256*a.charCodeAt(i)+a.charCodeAt(i+1))*.01-240;
 return {x:read(0),y:read(2),z:read(4),yaw:(a.charCodeAt(6)-128)*Math.PI/128,
    pitch:(a.charCodeAt(7)-128)/126,bank:(a.charCodeAt(8)-128)/126};
}
function ghostStroke(data,t){
 if(!data||t<0||t/6>=data.length/12)return null;
 const i=Math.floor(t/6),k=t/6-i,a=reelPoint(data,i);
 if(k<.0001||i+1>=data.length/12)return a;
 const b=reelPoint(data,i+1);
 for(const name of ['x','y','z','pitch','bank'])a[name]=lerp(a[name],b[name],k);
 a.yaw+=angDiff(b.yaw,a.yaw)*k;
 return a;
}
function windReel(q){
 const book=q.run,t=reefClock(q);
 if(t<0||t>REEF_MAX||t%6)return;
 if(book.ink.length===t*2)book.ink+=reelSample(q.p);
}
function reefCompare(q){
 const r=q.run;
 if(!r||!q.ribbon||!r.splits.length)return null;
 const i=r.splits.length-1;
 return r.splits[i]-q.ribbon.splits[i];
}
function stageReef(d,h){
 const {q,map}=d,p=q.p,gate=map.course[0],left=-reefClock(q);
 if(left<0)return false;
 // The start ring draws a boat into the current from any angle. A
 // race starts at the centre with a rested engine facing ring two.
 const amount=1/Math.max(1,left-34);
 const align=left>35?clamp(1.72*amount,0,1):1;
 const prev={x:p.x,y:p.y,z:p.z};
 for(const k of ['x','y','z'])p[k]=lerp(p[k],gate[k],align);
 p.yaw=angDiff(p.yaw+angDiff(gate.yaw,p.yaw)*align,0);
 p.pitch=lerp(p.pitch,gate.pitch,align);p.bank*=1-align;
 p.depth=p.y;p.vx=p.vy=p.vz=p.rest=p.dash=p.turn=p.brake=p.shake=0;
 p.glide=distanceTo(p,prev)*120;
 p.jets=damp(p.jets,h.drive>0?.738:.174,7.3,DIVE_DT);
 p.prop=(p.prop+DIVE_DT*(1.6+24*p.jets))%TAU;
 q.metres+=p.glide*DIVE_DT;q.depth=Math.max(-p.y,q.depth);
 if(left===60)deepSignal(d,'set');
 if((h.dash||h.hook)&&left<=32)q.run.jet=1;
 if(left===0){
    if(q.run.jet)wakeJet(d);
    deepSignal(d,'goReef');
 }
 return true;
}
function returnToReef(d){
 const q=d.q;
 if(!q.awake||q.shell||q.tow||!q.run&&!q.best)return false;
 q.run=null;q.p=minnowBody(d.map.course[0]);q.p.yaw=d.map.course[0].yaw;
 q.pulse=null;q.last=q.tick-230;muteEcho(d.sound);
 pointBelow(d,'race');
 return true;
}
