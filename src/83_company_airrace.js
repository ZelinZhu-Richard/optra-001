/* Put the cue just above the opening. If the hoop is behind the
   courier, the gilded nib moves to the shortest turn on screen. */
function crewAirBearing(u,cam,g,margin=0){
 const {x,y,w,h,compact,touch,scale:s}=u;
 const p=crewVec(g).applyMatrix4(cam.matrixWorldInverse);
 const range=p.length(),front=p.z<-.03;
 const a=p.clone().applyMatrix4(cam.projectionMatrix);
 const size=margin*cam.projectionMatrix.elements[5]*y/Math.max(1,-p.z);
 const dx=a.x*x,dy=-a.y*y;
 const left=w*(compact?.19:.141),right=w*(compact?.79:.784);
 const top=Math.min(h*.323,(compact?138:103)*s),base=h*(touch?.656:.786);
 if(front&&dx+x>left&&dx+x<right&&dy+y>top&&dy+y<base){
    return {x:x+dx,y:y+dy,range,size,front:true};
 }
 const vx=front?dx:(Math.sign(p.x)||1)*Math.max(w*.54,Math.abs(p.x)),vy=front?dy:-p.y;
 const t=Math.min((vx<0?left-x:right-x)/(vx||.00001),(vy<0?top-y:base-y)/(vy||.00001));
 return {x:x+t*vx,y:y+t*vy,range,size,front:false,angle:Math.atan2(vy,vx)};
}
function crewAirPointer(u,b,color,subtitle=''){
 const {c,scale:s,compact}=u;
 c.save();c.translate(b.x,b.y);
 const dx=Math.cos(b.angle),dy=Math.sin(b.angle);
 c.save();c.rotate(b.angle);
 c.beginPath();c.moveTo(14*s,0);c.lineTo(-11*s,-9*s);c.lineTo(-5*s,0);c.lineTo(-11*s,9*s);
 c.closePath();c.fillStyle=color;c.fill();c.lineWidth=1.597;c.strokeStyle='#103348';c.stroke();c.restore();
 const label=subtitle||Math.round(b.range)+' m';
 crewLabel(c,label,-dx*39*s,-dy*27*s,Math.max(11,s*(compact?13:14.4)),color);
 c.restore();
}
function crewSkyFlag(d,q,u,r){
 const goal=r.aim;
 if(!goal)return;
 const {w,h,c,scale:s,compact,touch}=u,f=q.plane;
 const b=crewAirBearing(u,d.view.cam,goal,goal.r);
 const tone=goal.roll?crewHUDGold:'#aefffa',last=r.gate===r.marks.length-1;
 if(!b.front){
    crewAirPointer(u,b,tone);
    return;
 }
 const a=crewLead(q),d3=Math.hypot(goal.x-a.x,goal.y-a.y,goal.z-a.z);
 const plane=crewProject(u,d.view.cam,a,.319);
 const near=d3<30,onTop=plane&&Math.abs(b.x-plane.x)<w*.169&&Math.abs(b.y-plane.y)<h*.145;
 const roll=padUI?'B':touch?'Roll':'Shift';
 const cue=goal.roll&&d3<66&&f.dodge<16?roll+(touch?'':'   ·   Roll'):last?'Finish':r.gate?'':'Start';
 if(d3<7||near&&!goal.roll)return;
 const cy=Math.max((compact?130:94)*s,Math.min(b.y-(onTop?58:21)*s,b.y-b.size-25*s));
 const x=b.x,label=cue?cue+'   /   '+Math.round(d3)+' m':Math.round(d3)+' m';
 const nameSize=Math.max(11.761,14.72*s);
 const width=label.length*nameSize*.514+22*s;
 c.beginPath();c.roundRect(x-width*.5,cy-11.8*s,width,23.6*s,6*s);
 c.fillStyle=goal.roll?'#63230ae0':'#0a3442d6';c.fill();
 crewLabel(c,label,x,cy+.4*s,nameSize,tone,'center','Body',700,.374,width-7*s);
 if(d3>46){
    crewLozenge(c,x,cy+17*s,3.54*s,4.961*s,tone,'#113247');
    if(d3>108){
       c.beginPath();c.arc(b.x,b.y,7.4*s,0,TAU);c.lineWidth=1.7*s;c.strokeStyle=tone;c.stroke();
    }
 }
 if(!onTop&&d3>80&&r.lap>=0&&r.reel){
    const t=crewGhostPose(r.reel,q.t-r.lap,r.old);
    if(!t||crewGap(t,a)<13)return;
    const pos=crewProject(u,d.view.cam,t,2.24);
    if(pos?.inFrame&&Math.hypot(x-pos.x,cy-pos.y)>89*s)
       crewLabel(c,'BEST',pos.x,pos.y-11*s,Math.max(10,s*11),'#a8fff9');
 }
}
function crewRaceGauge(d,q,u,left,top){
 const {c,x,w,h,touch,compact,scale:s}=u,r=q.plane.race;
 const track=CREW_AIRWAYS[r.id],f=q.plane,t=r.lap<0?0:(r.done||q.t)-r.lap;
 const split=w<(touch?948:741),thin=w<575||h<446;
 const time=crewTime(t);
 const label=r.done?'DELIVERED':r.lap<0?'START AT THE RING':r.gate+' / '+r.marks.length;
 const size=Math.max(12.3,s*14.17),wrist=top+(split?100:62)*s;
 const color=t>track.pace*120?crewHUDPaper:crewHUDGold;
 const follow=f.lock?'FOLLOW':'MANUAL';
 if(!thin)crewLabel(c,track.name,left,wrist,19.83*s,crewHUDPaper,'left','Deck',600);
 const height=wrist+(thin?0:24*s),digits=thin?r.lap<0?'START':r.gate+' / '+r.marks.length:label;
 const detail=(r.lap<0?'':time+'    ')+digits;
 crewLabel(c,detail,left,height,Math.max(13,16*s),color,'left');
 const short=r.passed&&q.t-r.passed.at<194;
 const delta=short&&r.old&&r.gate>1?(r.delta<0?'−':'+')+(Math.abs(r.delta)/120).toFixed(2)+' s':'';
 const sub=r.done?'':r.twists+' / '+r.seals+' rolls   ·   '+(delta||follow);
 if(sub)crewLabel(c,sub,left,height+22*s,Math.max(10.93,12*s),delta&&r.delta<0?'#9dfde8':crewHUDPaper,'left');
 if(!r.done){
    crewSkyFlag(d,q,u,r);
    if(short&&r.gate>1&&!thin){
       const age=(q.t-r.passed.at)/194;
       const note=r.passed.twist?'Barrel roll':r.passed.g.roll?'Roll missed':r.passed.bull?'Bullseye':'Through';
       c.save();c.globalAlpha=ss(1,.69,age);
       crewLabel(c,note,x,top+54*s,16.07*s,r.passed.twist?crewHUDGold:'#c6fff9','center','Deck',600);c.restore();
    }
    return;
 }
 const age=q.t-r.done;
 if(age>807){
    if(!thin)crewLabel(c,(padUI?'LT+LS':touch?'Flight plan':'C')+'   ·   Race again',left,height+23*s,size,'#9bf9eb','left');
    return;
 }
 const mid=h*(thin?.364:.254),width=Math.min(w*.661,379*s);
 c.save();c.globalAlpha=ss(803,737,age)*ss(0,26,age);
 c.beginPath();c.roundRect(x-width/2,mid-46*s,width,94*s,11*s);c.fillStyle='#0a2136d2';c.fill();
 crewLabel(c,r.record?'PERSONAL BEST':'FINISH',x,mid-26*s,Math.max(11,12*s),crewHUDGold);
 crewLabel(c,time,x,mid+3*s,32*s,crewHUDPaper,'center','Deck',600);
 for(let i=0;i<3;i++)crewLozenge(c,x+(i-1)*22*s,mid+31*s,6*s,7.88*s,r.flags&1<<i?'#ffc968':'#273847');
 c.restore();
}
