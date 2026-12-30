/* The last cut. Keep the last three seconds of a win on the same
   contact sheet as a loss. The time curve only picks exposures.
   A playhead can stop between two of them, a fighter never can. */
function lastCutAvailable(a){
 return !!(a?.d?.outcome==='won'&&!a.study&&!a.correction&&a.tape?.length>1&&
    a.tape.at(-1).outcome==='won'&&a.tape.at(-1).real>a.tape[0].real);
}
function lastCutBook(tape,calm){
 const end=tape.at(-1),begin=tape[0];
 const length=Math.max(0,end.real-begin.real);
 return {
    tape,length,span:length*1.66,axis:toward(end.p,end.b),path:lastCutPath(tape),
    hero:tape.length-1,at:calm?tape.length-1:0,elapsed:calm?length*1.66:0,
    playing:!calm,still:calm,angle:0,rise:0,zoom:1,subject:0,dirty:true
 };
}
function lastCutSeek(q,i){
 q.playing=false;q.dirty=true;
 q.at=clamp(Math.round(i),0,q.hero);
 q.elapsed=q.span*lastCutFraction(q);
}
function lastCutFraction(q){
 if(q.at===q.hero)return 1;
 const u=(q.tape[q.at].real-q.tape[0].real)/q.length;
 // Invert u = t * (1.66 - .66 * t) without subtracting close values.
 return 2*u/(1.66+Math.sqrt(1.66**2-2.64*u));
}
function lastCutRun(q,dt){
 if(!q.playing||!(dt>0))return;
 const prev=q.at;
 q.elapsed=Math.min(q.elapsed+dt,q.span);
 if(q.elapsed===q.span){
    q.at=q.hero;q.playing=false;
 }else{
    const u=q.elapsed/q.span;
    const t=q.tape[0].real+q.length*u*(1.66-.66*u);
    while(q.at<q.hero&&q.tape[q.at+1].real<=t+1e-9)q.at++;
 }
 if(q.at!==prev||!q.playing)q.dirty=true;
}
function lastCutTurn(q,x,y,zoom){
 q.angle+=x;
 q.rise=clamp(q.rise+y,-.53,1.036);
 q.zoom=clamp(q.zoom*zoom,.6,3.2);
 q.dirty=true;
}
/* Unwrap the line between the combatants from the finish backwards.
   When a dodge crosses under a guardian the azimuth can reverse in
   one tick. Ease the crane up ahead of the crossing and down after.
   The curve is indexed by the tape so a reverse seek lands exactly. */
function lastCutPath(tape){
 const axis=[],out=[];
 let a=toward(tape.at(-1).p,tape.at(-1).b);
 for(let i=tape.length-1;i>=0;i--){
    const {p,b}=tape[i];
    if(Math.hypot(p.x-b.x,p.z-b.z)>.68){
       const change=angDiff(toward(p,b),a);
       a+=change< -3.09?TAU+change:change;
    }
    axis[i]=a;
 }
 for(let i=0;i<tape.length;i++){
    let sum=0,total=0,square=0;
    for(let k=i-34;k<=i+34;k++){
       const x=axis[clamp(k,0,tape.length-1)],w=1-Math.abs(k-i)/35;
       sum+=x*w;total+=w;square+=x*x*w;
    }
    const yaw=sum/total;
    out.push({yaw,lift:ss(.084,1.78,square/total-yaw*yaw)});
 }
 return out;
}
/* Fit against both planes of the smaller, printable frame. In close
   portraits aim at the posed head, even in a roll or a star dive. */
function lastCutShot(q,aspect,air,face,head){
 const d=q.tape[q.at],p=d.p,b=d.b;
 const portrait=aspect<1,full=portrait?9/16:16/9;
 const orbit=q.still?1:ss(0,1,lastCutFraction(q));
 const self=q.subject===1,foe=q.subject===2,crab=d.index===1;
 const path=q.path[q.at],lift=q.still?0:path.lift;
 const course=q.still?q.axis:path.yaw;
 const angle=self?course+(q.portrait?.turn??-2.498)+.224*(1-orbit):
    foe?face.yaw+(.189-.189*orbit)+[.382,.141,-.713][d.index]:
    course+(crab?.168+.254*orbit:.925+.273*orbit);
 const yaw=angle+q.angle;
 const pitch=self?(q.portrait?.tilt??-.372)+.196*(1-orbit):foe?.159-.127*orbit:
    (crab?.282:.181)-.152*orbit+.687*lift;
 const tilt=clamp(pitch+q.rise,-.46,1.26);
 const sx=Math.sin(yaw),cz=Math.cos(yaw),up=Math.sin(tilt),flat=Math.cos(tilt);
 const left={x:p.x,y:air+1.036,z:p.z};
 const mid={x:b.x,y:[1.9,1.596,2.686][d.index],z:b.z};
 const right=self?null:{x:lerp(mid.x,face.x,.34),y:lerp(mid.y,face.y,.66),z:lerp(mid.z,face.z,.34)};
 const edge=portrait?.067:.234;
 const target=self?{x:head.x-cz*edge,y:head.y+.094,z:head.z+sx*edge}:foe?face:{
    x:lerp(left.x,right.x,.48),y:lerp(left.y,right.y,.39),z:lerp(left.z,right.z,.48)
 };
 const half=Math.tan((portrait?59:37)*Math.PI/360);
 const ax=half*full,ay=half;
 let distance=0;
 function fit(pt,w,h){
    const x=pt.x-target.x,y=pt.y-target.y,z=pt.z-target.z;
    const side=x*cz-z*sx,run=x*sx+z*cz;
    const high=y*flat-run*up;
    const depth=run*flat+y*up;
    distance=Math.max(distance,depth+Math.max((Math.abs(side)+w)/ax,(Math.abs(high)+h)/ay));
 }
 if(self)fit(target,.689,.941);
 else if(foe)fit(target,[1.129,1.711,1.974][d.index],[1.039,1.244,1.491][d.index]);
 else{
    fit(left,1.05,1.757);fit(face,crab?1.683:1.24,1.203);fit(mid,crab?2.919:1.764,1.523);
    if(crab)distance=Math.max(8.023,distance);
 }
 distance=Math.max(2.53,distance)*(1.166-.136*orbit+.075*lift);
 const height=Math.max(.27,target.y+up*distance);
 const eye={x:target.x+sx*flat*distance,y:height,z:target.z+cz*flat*distance};
 const fov=360/Math.PI*Math.atan(half*Math.max(1,full/aspect)/q.zoom);
 return {eye,target,fov};
}
