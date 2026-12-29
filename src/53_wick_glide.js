/* Three passages of the night mail. The end of a bar has a common
   position, heading and velocity for every stamp. All 4,896 routes can
   therefore fly as one shot, without a cut or a teleport at the join. */
const wickBar=2460,wickLast=wickBar*3,wickPrelude=462,wickArrive=wickLast+636;
const wickGlide=[
 // seconds east height south
 [-6,-6.58,140.73,-46.73],[-3.85,-4.35,141.52,-45.846],[-2,-1.187,142.492,-44.527],
 [0,8,145,-41],[2.24,37,145,-37],[6,99,102,-27],
 [9.26,151,51,-35],[12.27,201,31,-36],[15.44,235,17,3],[20.5,219,36,88],
 [24.8,167,36,149],[28.16,111,23,184],[31.94,43,22,201],
 [35.54,-21,39,178],[38.33,-69,51,147],[41,-112,47,122],
 [44.37,-137,39,76],[48,-149,35,17],[51.56,-184,27,-37],
 [55.39,-177,22,-91],[58.86,-131,29,-132],[61.5,-89,28,-153],
 [63.66,-60,23,-155],[65.45,-46,19,-145],[66.8,-48,16,-132],
 [68.4,-51,12,-127],[71,-54,11,-124]
];
// Five strands of beads and a parting shot. A strand with a zero is
// a moth made of ink that follows the courier and must be split on time.
const wickVerses=[
 [3,-6,0,6,-4,0],[-4,0,6,-6,5,0],[5,0,-6,0,4,0],
 [-5,6,-6,0,5,0],[-3,5,0,-6,5,0],[5,-6,5,-5,0,0]
];
const wickTimes=[420,756,1092,1428,1764,2136];
function wickVerse(id,f){
 const v=wickVoice(id);
 if(id==='dawn'&&f?.side===-1)return 0;
 if(id==='dawn'&&f?.side===1)return 1;
 return v.wing;
}
function wickLane(list,time){
 const k=wickGlide;
 let j=1;
 while(j<k.length-3&&time>k[j+1][0])j++;
 const a=k[j-1],b=k[j],c=k[j+1],d=k[j+2],dt=c[0]-b[0];
 const t=sat((time-b[0])/dt),u=1-t;
 const pos=i=>b[i]+t*t*(1+2*u)*(c[i]-b[i])+t*u*dt*
   (u*(c[i]-a[i])/(c[0]-a[0])-t*(d[i]-b[i])/(d[0]-b[0]));
 const stage=clamp(Math.floor(time*120/wickBar),0,2);
 const l=sat(time*120/wickBar-stage),wave=Math.sin(Math.PI*l)**2;
 const stamp=wickVoice(list[stage]);
 const delta=wave*[14,-8,4,10,-13,1][stamp.wing];
 const h=wave*([3,16,23,9,14,-1][stamp.wing]+2*(stamp.i%3));
 return {x:pos(1)+[1,0,-1][stage]*delta,y:pos(2)+h,z:pos(3)+[0,1,0][stage]*delta};
}
function wickBasis(list,t){
 const p=wickLane(list,t),a=wickLane(list,t-.016),b=wickLane(list,t+.016);
 const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,h=Math.hypot(x,z)||1;
 return {...p,fx:x/h,fz:z/h,slope:y/h,yaw:Math.atan2(-x,-z)};
}
function wickNew(names,fall,assist=false){
 if(!wickNames(names))return null;
 const path=names.slice(),knots=[];
 for(const [i,id] of path.entries()){
    const voice=wickVoice(id),verse=wickVerse(id,fall);
    const side=(i+voice.i)%2===0?1:-1;
    const scale=[1,.914,1.089][voice.i%3];
    for(const [j,lane] of wickVerses[verse].entries()){
       const at=i*wickBar+wickTimes[j],index=knots.length;
       const x=lane*scale*side;
       const b=wickBasis(path,at/120);
       knots.push({at,i,j,index,x,cut:lane===0,verse,b,p:sparkPoint(b,x,0,0)});
    }
 }
 return {names:path,knots,age:0,tick:-wickPrelude,time:-wickPrelude/120,next:0,marks:[],score:0,streak:0,best:0,
    assist:!!assist,x:0,vx:0,bank:0,turn:0,lift:0,wing:0,rise:0,tail:0,blink:0,flush:0,hit:0,
    last:-1e4,cut:-1e4,miss:-1e4,snap:0,carry:0,strike:0,freeze:0,assistHits:0,
    phase:0,ended:false};
}
function wickPlayable(q){
 return q.tick>=-123&&q.tick<wickLast+17;
}
function wickAim(q){
 const k=q.knots[q.next];
 if(!k)return null;
 const left=k.at-q.tick;
 return {k,left,show:left<(k.cut?244:268),soon:k.cut&&left<=132,now:k.cut&&left<=26};
}
function wickHorizon(q){
 const t=q.time,start=ss(-1.09,1,t),close=ss(65,61,t);
 const b=wickBasis(q.names,t);
 const x=q.x*start*close,across=wickBasis(q.names,t+.371);
 const tilt=clamp(angDiff(b.yaw,across.yaw),-.38,.38);
 const bank=(.576*tilt+q.bank)*start*close;
 const y=Math.sin(t*2.194)*.235+.143*Math.cos(t*3.382)+q.rise*.44;
 const p=sparkPoint(b,x,y,0);
 return {...b,...p,bank,facing:b.yaw-.337*q.turn*close,pitch:Math.atan(b.slope)*ss(-3.48,-.67,t)};
}
function wickEarn(q,k,mark,emit){
 q.next++;q.marks.push(mark);q.last=q.tick;
 if(!mark){
    q.streak=0;q.miss=q.tick;q.blink=1;
    emit('miss',k,0);return;
 }
 q.score+=mark;q.streak++;q.best=Math.max(q.best,q.streak);
 q.tail=mark===2?1:.63;q.flush=1;q.hit=1;q.lift=.82;
 if(k.cut){
    q.cut=q.tick;q.strike=1;q.freeze=mark===2?13:6;
    emit('cut',k,mark);
 }else emit('gather',k,mark);
}
function wickStep(q,input={},emit=()=>{}){
 if(q.ended)return;
 q.age++;
 if(q.freeze){q.freeze--;return;}
 const k=q.knots[q.next];
 const left=k?k.at-q.tick:1e5;
 const sweep=k?.cut&&left>0&&left<145;
 const focus=sweep?ss(145,52,left):0;
 const pace=1+q.tail*.244-focus*.382;
 q.carry+=pace;
 q.hit=Math.max(0,q.hit-.0137);
 q.flush=Math.max(0,q.flush-.01);
 q.blink=Math.max(0,q.blink-.012);
 q.lift=Math.max(0,q.lift-.009);q.rise=damp(q.rise,q.lift,14,1/120);
 q.strike=Math.max(0,q.strike-.012);
 q.tail=Math.max(0,q.tail-.006);
 const desired=wickPlayable(q)?clamp(input.steer||0,-1,1):0;
 const ease=q.assist&&k&&!k.cut&&left<248&&Math.abs(desired)<.02;
 const control=ease?clamp((k.x-q.x-q.vx*.152)*.48,-1,1):desired;
 q.vx=damp(q.vx,control*12.84,9.63,1/120);
 const edge=9.6;
 q.x=clamp(q.x+q.vx/120,-edge,edge);
 if(q.tick>=wickLast)q.x*=.987;
 q.turn=damp(q.turn,control,7.61,1/120);
 q.bank=damp(q.bank,-q.turn*.642,6.128,1/120);
 if(wickPlayable(q)&&input.tap){
    if(k?.cut&&left<=182)q.snap=1;
    else if(q.snap<=0&&q.wing===0){
       q.wing=129;q.lift=1;q.tail=Math.max(q.tail,.581);emit('beat',k,0);
    }
 }
 if(q.wing>0)q.wing--;
 if(k?.cut&&(q.snap&&left<=132||q.assist&&left<=21)){
    const helped=!q.snap;
    if(helped)q.assistHits++;
    wickEarn(q,k,helped||left>26?1:2,emit);
 }
 const ticks=Math.floor(q.carry);q.carry-=ticks;
 const before=q.tick;
 q.tick=Math.min(wickArrive,q.tick+ticks);q.time=q.tick/120;
 if(before<-123&&q.tick>=-123)emit('launch');
 if(before<0&&q.tick>=0)emit('go');
 if(k&&q.next===k.index&&q.tick>=k.at){
    const diff=Math.abs(q.x-k.x);
    wickEarn(q,k,k.cut?0:diff<=1.88?2:diff<=4.72?1:0,emit);
 }
 if(k&&q.next!==k.index)q.snap=0;
 if(q.next>=6*(q.phase+1)&&q.phase<3&&q.tick>=(q.phase+1)*wickBar-66){
    q.phase++;emit('chorus',q.phase);
 }
 if(before<wickLast&&q.tick>=wickLast)emit('north');
 if(q.tick>=wickArrive){q.ended=true;emit('window');}
}

/* An eye on the tangent, pitched up the face of a dive. The visible
   approach to each seed spans both the next bend and the hero's bank.
   The look across an escort only happens after the last input in a verse. */
function wickLens(q,p,ratio,calm=false){
 const t=q.time,thin=ss(1.026,.343,ratio);
 const start=calm?0:ss(-.243,-2.488,t);
 const r=t*120;
 const part=clamp(Math.floor((r-168)/wickBar),0,2),bar=(r-part*wickBar)/120;
 const glide=calm?0:ss(17.99,19.128,bar)*ss(21.315,20.043,bar);
 const fov=lerp(51.62+12.65*thin,39.5+14.8*thin,start)+(calm?0:q.tail*2.15);
 const distance=lerp(10.146+10.13*thin-1.2*glide,5.8+5.45*thin,start);
 const reach=wickBasis(q.names,t+.936),turn=ss(1.93,.57,ratio);
 const arc=angDiff(reach.yaw,p.yaw)*lerp(.621,.926,turn);
 // On a phone the opposite bank on a bend can leave the frame. Move
 // the eye around the bird so the air in front of it stays visible.
 const drift=Math.atan2(q.x,lerp(72,23.7,turn))*ss(64,61,t);
 const rad=-2.67*(calm?0:ss(.24,-3.083,t))+(part===1?-1:1)*glide*.913;
 const base=p.yaw+(arc+drift)*(1-start)+rad;
 // Turn back out to sea for the close-up. Across the north cut the
 // tangent passes through -pi. Keep the last turn on one continuous arc.
 const door=ss(61.53,64.63,t),hand=ss(63.178,66.83,t)*(calm?.85:1);
 const yaw=base+angDiff(-.628,base)*door+.969*ss(61.79,64.232,t)-.352*hand;
 const crest=ss(-.982,.321,t)*ss(2.743,1.168,t);
 const slope=((.747*p.pitch+.253*Math.atan(reach.slope))-.293*crest)*(1-glide*.88)*(1-start)*(1-door);
 const cs=Math.cos(slope),sn=Math.sin(slope),x=-Math.sin(yaw),z=-Math.cos(yaw);
 const pt=(fore,up,across=0)=>({
    x:p.x+x*(cs*fore-sn*up)-z*across,
    y:p.y+fore*sn+up*cs,
    z:p.z+z*(cs*fore-sn*up)+x*across
 });
 const lift=lerp(4.328+2.183*thin-.27*q.tail,.947,start)-glide*2.661;
 const eye=pt(-lerp(distance,4.157+3.893*thin,hand),lerp(lift,.858,door),-p.bank*.246);
 const focus=lerp(1.524+2.652*thin,.396,start)-glide*.867;
 const look=pt(.11,lerp(focus,.689,door),-q.x*.037*(1-start)*ss(65,61,t));
 const roll=calm?0:(p.bank*.087+arc*.061*(1-start))*(1-door);
 return {eye,look,fov,roll};
}
