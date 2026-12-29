/* The night clerk's last spark. This is a little flight in the actual sky
   above Quire. All clocks, controls and scores are its own. It never feeds
   inputs to step(), changes a ticket, or borrows a second from the climb. */
const sparkLaunch=2.27,sparkParting=8.4,sparkStrike=27.75,sparkLand=34.6,sparkLight=36.884,sparkHome=38;
const sparkLanes=['The Sun Fleet','The Blue Choir'];
const sparkMarks=[
 // Time on the air current, lateral offset, lift. Yellow centres score a clean thread.
 [5.85,0,0],[8.4,6,0],[12.9,-5.8,0],[16.7,6.4,0],[20.5,-6.3,3.45],[24.15,4.7,0]
];
// Positive bank is the courier's right. Both ends have the same tangent, so
// turning into either flock leaves the beach and its camera exactly in place.
const sparkSpine=[
 [-3,0,236,-320],[0,0,214,-254],[2.9,0,174,-190],[5.8,0,153,-117],
 [8.4,0,142,-49],[9.6,8,137,-19],[12.8,55,104,44],[16.7,122,62,105],
 [20.5,157,26,183],[23.7,139,10.6,251],[26.4,91,10.15,289],
 [28.9,35,13.4,294],[31.8,0,17.8,243],[33.15,0,10.2,212],
 [34.6,0,groundAt(0,187),187],[36,0,2.65,168]
];
function sparkBeachLens(t){
 return sat((t-sparkLand)/(sparkLight-sparkLand));
}
function sparkSplice(t,side){
 const k=sparkSpine;let i=1;
 while(i<k.length-3&&t>k[i+1][0])i++;
 const a=k[i-1],b=k[i],c=k[i+1],d=k[i+2],dt=c[0]-b[0],u=(t-b[0])/dt,v=1-u;
 const tangent=(a,b,c,j)=>j===1&&(a[j]===b[j]||b[j]===c[j])?0:(c[j]-a[j])/(c[0]-a[0]);
 const axis=j=>u===1?c[j]:b[j]+(c[j]-b[j])*u*u*(1+2*v)+u*v*dt*
    (v*tangent(a,b,c,j)-u*tangent(b,c,d,j));
 const route=side;
 return {x:-axis(1)*route,y:axis(2),z:axis(3)};
}
function sparkBasis(t,side){
 const p=sparkSplice(t,side),a=sparkSplice(t-.016,side),b=sparkSplice(t+.016,side);
 const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,h=Math.hypot(x,z)||1;
 return {...p,fx:x/h,fz:z/h,slope:y/h,yaw:Math.atan2(-x,-z)};
}
function sparkPoint(b,across,up,ahead){
 return {x:b.x-b.fz*across+b.fx*ahead,y:b.y+up,z:b.z+b.fx*across+b.fz*ahead};
}
function sparkTarget(i,side){
 const [t,x,y]=sparkMarks[i],b=sparkBasis(t,side);
 return sparkPoint(b,i===1?x*side:x,1.55+y,0);
}
function sparkNew(){
 return {t:-sparkLaunch,tick:0,open:false,opened:0,manual:false,queued:false,guided:false,
    side:0,x:0,vx:0,h:0,vh:0,bank:0,angle:0,beat:0,flow:0,rush:0,hit:0,
    next:0,marks:[],caught:0,perfect:0,streak:0,best:0,beats:0,call:0,save:0,saveAge:0,
    hold:0,impact:0,ended:false,last:-100,sung:0};
}
function sparkHeight(q){
 const t=q.t;
 // When the safety fold opens late, the line takes up its slack over a
 // few metres. Tuck and the camera stay on the same continuous descent.
 const slack=q.open?ss(.67,0,t-q.opened)*ss(1,4,q.opened):ss(1,4,t);
 return (q.h+q.flow*2.6-3*slack)*ss(sparkLand,31.5,t);
}
function sparkPlace(q){
 const b=sparkBasis(q.t,q.side),p=sparkPoint(b,q.x,sparkHeight(q),0);
 return {...b,...p};
}
// If the pilot releases now the bank coasts for about a tenth of a
// second. Show the destination of that coast without committing to it.
function sparkLean(q){
 if(q.side)return q.side;
 const left=Math.max(0,sparkParting-q.t);
 const coast=q.x+q.vx*(1-Math.exp(-8.91*left))/8.91;
 return Math.abs(coast)<Math.min(.54,left*1.3)?0:coast<0?-1:1;
}
function sparkAward(q){
 if(q.perfect===6&&q.save===2)return 'A perfect dawn';
 if(q.caught===6&&q.save>0)return 'Keeper of the light';
 if(q.save>0)return 'Spark catcher';
 return 'A wing to lean on';
}
// In slow motion a real second stays a real second for steering and input.
// 2 = struck on the silver edge, 1 = caught, -1 = a save by Vesper.
function sparkSlow(t){
 return ss(sparkStrike-1.76,sparkStrike-.38,t)*ss(sparkStrike+.75,sparkStrike+.12,t);
}
// At level pitch, this is the overlap of the upward flap with the fifth
// star's centre. Colour, sound and input hints share that interval.
const sparkLiftStart=19.612,sparkLiftEnd=20.247;
function sparkWindow(q){
 const d=sparkStrike-q.t;
 return q.save||d>1.42||d<-.2?0:d<=.22&&d>=-.095?2:1;
}
function sparkStep(q,input,emit=()=>{}){
 if(q.ended)return;
 q.tick++;
 const dt=STEP,press=input.tap,t=q.t;
 if(q.hold>0){q.hold=Math.max(0,q.hold-dt);return;}
 q.rush=Math.max(0,q.rush-dt*1.36);
 q.hit=Math.max(0,q.hit-dt*1.8);
 q.beat=Math.max(0,q.beat-dt);
 q.call=Math.max(0,q.call-dt);
 if(press&&t>=sparkStrike-1.986&&t<sparkStrike-1.42)q.call=.81;
 q.impact=Math.max(0,q.impact-dt*.58);
 if(q.save)q.saveAge+=dt;
 const slow=sparkSlow(t)*(q.save?ss(.612,.051,q.saveAge):1);
 const rate=(1+(.267*q.rush+.16*clamp(input.dive||0,-1,1))*ss(3.2,4.2,t)*ss(26.1,24.5,t))*(1-.683*slow);
 q.t=Math.min(sparkHome,t+dt*rate);
 if(press&&t<0)q.queued=true;
 if(t<0){if(q.t>=0)emit('fall');return;}
 if(t>=sparkLand){if(q.t>=sparkHome){q.ended=true;emit('home');}return;}
 const act=!!press||q.queued&&t>=.42;
 if(!q.open&&(act&&t>=.42||t>=3.12)){
    q.manual=act;q.open=true;q.opened=t;q.queued=false;q.rush=.98;emit('unfold');
 }else if(!q.open&&press)q.queued=true;
 else if((act||q.call>0)&&q.open&&!q.save&&sparkWindow(q)){
    q.save=sparkWindow(q);q.call=0;q.hold=q.save===2?.146:.097;q.impact=q.rush=1;
    q.beat=beatSpan;emit('rescue',q.save);
 }else if(act&&q.open&&q.beat<=0&&t-q.opened>.46&&
          (t<sparkStrike-1.986||t>sparkStrike+.86&&t<33.3&&q.saveAge>2.184)){
    q.beats++;q.beat=beatSpan;q.rush=1;emit('beat');
 }
 if(!q.save&&q.t>sparkStrike+.2){q.save=-1;q.impact=.86;emit('assist');}
 const steer=clamp(input.steer||0,-1,1),dive=clamp(input.dive||0,-1,1);
 if(!q.guided&&(Math.abs(steer)>.08||Math.abs(dive)>.08))q.guided=true;
 const guide=ss(0,1,t)*ss(sparkLand-.34,30.5,t)*(q.save?ss(.026,.348,q.saveAge)*.14+.06:1);
 // Actual displacement. Release the stick to hold a line. Fold the last
 // turn toward the jetty so full deflection can never run into the shore.
 const edge=10.45,turn=steer*(1-ss(8.2,edge,Math.sign(steer)*q.x));
 const aim=turn*10.9*(1-slow*.42);
 q.vx=damp(q.vx,aim,8.91,dt);
 q.x=clamp(q.x+dt*q.vx*guide,-edge,edge);
 q.x*=Math.exp(-dt*(.13+(1-guide)*(q.save&&t<31.2?.764:6.4)));
 q.bank=damp(q.bank,-.38*q.vx/10.9-.14*steer,7.84,dt);
 q.angle=damp(q.angle,dive,4.8,dt);
 q.vh+=(9.62*(-dive*2.4-q.h)-5.7*q.vh)*dt;
 q.h+=q.vh*dt;
 q.flow=q.beat>0?ss(beatSpan,beatSpan-.374,q.beat)*ss(0,.84,q.beat):0;
 if(t<sparkLiftStart&&q.t>=sparkLiftStart&&q.beat<=0)emit('up');
 if(!q.side&&q.t>=sparkParting){q.side=q.x<0?-1:1;emit('turn',q.side);}
 if(q.next<sparkMarks.length&&q.t>=sparkMarks[q.next][0]){
    const i=q.next++,[,x,y]=sparkMarks[i],dx=Math.abs(q.x-(i===1?x*q.side:x));
    const miss=Math.hypot(dx,.79*(sparkHeight(q)-y));
    const flown=i||q.manual||q.beats||q.guided;
    const mark=flown&&miss<=1.91?2:miss<=4.68?1:0;
    q.marks.push(mark);q.last=q.t;
    if(mark){
       q.caught++;q.perfect+=+(mark===2);q.streak++;q.best=Math.max(q.best,q.streak);
       q.rush=mark===2?1:.64;q.hit=1;emit('thread',mark);
    }else{q.streak=0;emit('slip');}
 }
 if(t<sparkLand&&q.t>=sparkLand)emit('perch');
}
