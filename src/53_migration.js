/* The Unsent · an inhabited wing.
   On takeoff we work outwards from the heart instead of inwards from
   the pier. The fourteen sheets and their collision IDs never change. */
const riseSpan=12.64,airRim=456;
const birdYaw=b=>-Math.PI/2-b.heading;
const atHelm=()=>!!paperBird.flight&&!paperBird.flight.walk;
function setHeronFrame(b){
 const c=Math.cos(b.heading),s=Math.sin(b.heading),a=Math.cos(b.pitch),d=Math.sin(b.pitch);
 const k=Math.cos(b.roll),h=Math.sin(b.roll);
 b.ax=c*a;b.ay=d;b.az=s*a;
 b.nx=-s*h-c*d*k;b.ny=a*k;b.nz=c*h-s*d*k;
 b.vx=-s*k+c*d*h;b.vy=-a*h;b.vz=c*k+s*d*h;
}
function spreadWings(b,dt=0){
 setHeronFrame(b);
 const {pier,heel,fan,breast,ruff,throat,crown,bill}=paperBird.byName;
 const t=b.age,open=ss(.12,2.38,t),out=ss(1.985,4.823,t);
 const beat=b.cycle,fold=b.tuck,pulse=b.burst;
 const strength=out*(.72+.16*pulse+.28*ss(39,25,b.speed))*(1-.82*fold);
 // Phase advances from shoulder to wrist, then to the tip of the wing.
 // During the first stroke the shoulders reach for the two lamp seals.
 function sweep(p,a){
    const k=crease[p.sector].value;
    const initial=lerp(a[0],a[1],k),raised=a[2];
    const effort=(a[3]+a[4]*Math.cos(beat-a[5])*strength)+a[6]*fold;
    return lerp(lerp(initial,raised,open),effort,out);
 }
 const base=b.y+out*(Math.cos(beat-.72)*(-.83-.49*pulse)+.25*Math.sin(beat*.5));
 writePage(breast,{x:b.x-14.5*b.ax,y:base-14.5*b.ay,z:b.z-14.5*b.az},0,dt,b);
 // The tail folds are traversed in reverse so the last seam stays closed.
 const aft=(p,other,deg)=>{
    const u=p.span*Math.cos(DEG*deg),h=p.span*Math.sin(DEG*deg);
    writePage(p,{x:other.x-u*b.ax-h*b.nx,y:other.y-u*b.ay-h*b.ny,z:other.z-u*b.az-h*b.nz},deg,dt,b);
 };
 const a=lerp(71,6.5,crease.tail.value),rudder=3.4*Math.sin(beat-1.6)-b.pitch*13;
 aft(fan,breast,lerp(-a,-3.2+rudder,out));
 aft(heel,fan,lerp(a,5.5+rudder*.72,out));
 aft(pier,heel,lerp(21,-7.6+rudder,out));
 for(const side of [-1,1]){
    const key=side===-1?'port':'starboard';
    const root=paperBird.byName[key+'1'],elbow=paperBird.byName[key+'2'],tip=paperBird.byName[key+'3'];
    const k=(side*b.roll)*out;
    writePage(root,sheetSpot(breast,...root.origin),sweep(root,[4,side<0?27:36,52,5,21,0,-6])+k*4,dt,b);
    writePage(elbow,endSheet(root),sweep(elbow,[-6,side<0?46:61,73,3,31,.639,4])-k*4,dt,b);
    writePage(tip,endSheet(elbow),sweep(tip,[8,side<0?19:25,44,12,36,1.39,7])-k*14,dt,b);
 }
 const neck=crease.neck.value,nod=Math.sin(beat-.342);
 writePage(ruff,endSheet(breast),lerp(lerp(16,68,neck),27.3+nod*2.8,out),dt,b);
 writePage(throat,endSheet(ruff),lerp(lerp(-10,38,neck),-11+nod*1.67,out),dt,b);
 writePage(crown,endSheet(throat),lerp(lerp(18,-5,neck),17.5-nod*2.52-b.pitch*23,out),dt,b);
 writePage(bill,endSheet(crown),lerp(lerp(-8,-12,neck),-4-nod*1.87-b.pitch*31,out),dt,b);
 paperBird.revision++;
}
function launchStroke(b,dt){
 const t=b.age=Math.min(riseSpan,b.age+dt),p=b.origin;
 const turn=ss(3.5,11.65,t);
 b.heading=heronHeading+(-1.474-heronHeading)*turn;
 b.roll=-.448*Math.sin(Math.PI*turn);
 b.pitch=.166*ss(2.41,5.46,t)*(1-ss(7.8,12.3,t));
 b.speed=31.6*ss(2.77,8.3,t);
 b.x+=Math.cos(b.heading)*dt*b.speed;
 b.z+=Math.sin(b.heading)*dt*b.speed;
 b.y=p.y+11*ss(1.27,3.58,t)+76*ss(2.78,8.24,t)+78*ss(5.29,riseSpan,t);
 b.cycle=Math.max(0,t-2.295)*1.862;
 b.burst=ss(2,3,t)*(1-ss(5,9,t));
}
// A broad safety envelope around the ridges is evaluated ahead of the
// body. There is room for a 71 m wing, even through a steep diving turn.
function skyFloor(x,z){
 const d=Math.hypot(x-LAMP.x,z-LAMP.z);
 return 99+109*(1-ss(62,283,d))+36*(1-ss(66,161,Math.hypot(x+352,z-18)));
}
function soarCourse(b,dt){
 const aim=b.walk,auto=b.pursuit?interceptSwift(b):null;
 const steer=aim?0:auto?auto.x:IN.x,climb=aim?0:auto?auto.y:IN.y;
 let heading=b.heading;
 const cs=Math.cos(heading),sn=Math.sin(heading),rad=Math.hypot(b.x,b.z);
 const wind=SKY.u*.396;
 const back=Math.atan2(-b.z,-b.x);
 const outward=rad>0?(b.x*cs+b.z*sn)/rad:0;
 let correction=angDiff(back,heading);
 if(Math.abs(correction)>3.08)correction=b.edgeSide*Math.abs(correction);
 else if(rad<327||b.avoid<.06)b.edgeSide=Math.sign(correction)||1;
 // Begin the turn earlier in a fast dive. Account for the delay as the
 // wing first rolls level, then leans into the turn against the wind.
 const lead=Math.max(0,b.speed*outward+wind*(b.x*SKY.dx+b.z*SKY.dz)/Math.max(1,rad));
 const avoid=ss(324,402,rad+lead*.89)*(1-ss(.18,.7,-outward));
 b.avoid=avoid;
 let helm=steer;
 if(aim){
   // Make a slow sightseeing circle while the courier explores on foot.
   const a=back+.5*Math.PI-clamp((rad-238)*.0068,-.94,1.12);
   helm=clamp(angDiff(a,heading)*1.73,-.62,.62);
 }
 helm=lerp(helm,clamp(correction*2.6,-1.17,1.17),avoid);
 b.roll=damp(b.roll,.56*helm,3.74,dt);
 b.heading=angDiff(heading+dt*(1.02+avoid*.77)*Math.tan(b.roll)*(31.4/Math.max(25,b.speed)),0);
 const diving=climb<-.24&&!aim;
 b.tuck=damp(b.tuck,diving?Math.abs(climb):0,3.07,dt);
 b.burst=Math.max(0,b.burst-dt/.98);
 b.rest=Math.max(0,b.rest-dt);
 const push=Math.sin(b.burst*Math.PI);
 const bottom=skyFloor(b.x,b.z),ahead=skyFloor(b.x+cs*b.speed*1.32,b.z+sn*b.speed*1.32);
 const room=b.y-bottom;
 const ground=1-ss(6,47,b.y-Math.max(bottom,ahead));
 const trim=clamp(aim?(197-b.y)*.022:climb,-1,1);
 const pitch=lerp(trim*(trim<0?.543:.409),.574,ground);
 b.pitch=damp(b.pitch,clamp(pitch+push*.264,-.59,.62)*(1-ss(297,332,b.y)*Math.max(0,trim)),3.443,dt);
 // Convert part of a dive into airspeed. Drag increases with speed and
 // with the lift needed to keep altitude in a steeply banked turn.
 const drag=.00575*b.speed*b.speed;
 const thrust=5.69+2.85*b.tuck+18.4*push;
 b.speed=clamp(b.speed+dt*(thrust-drag-8.81*Math.sin(b.pitch)-1.16*b.roll*b.roll),21,54);
 const advance=b.speed*Math.cos(b.pitch);
 b.x+=dt*(Math.cos(b.heading)*advance+SKY.dx*wind);
 b.z+=dt*(Math.sin(b.heading)*advance+SKY.dz*wind);
 const distance=Math.hypot(b.x,b.z);
 if(distance>airRim){
    const d=(airRim-.000001)/distance;
    b.x*=d;b.z*=d;
 }
 const up=Math.sin(b.pitch)*b.speed+push*10.81+ground*5.2;
 b.y=clamp(b.y+dt*up,skyFloor(b.x,b.z),334);
 b.rising=ground>.348&&room<63;
 b.cycle+=dt*(1.447+.0098*b.speed+push*2.04);
 b.age+=dt;b.distance+=dt*advance;
}
function newMigration(){
 const p=heartSpot();
 return {origin:p,x:p.x,y:p.y,z:p.z,heading:heronHeading,roll:0,pitch:0,
    age:0,cycle:0,speed:0,rest:0,burst:0,tuck:0,avoid:0,edgeSide:-1,
    distance:0,walk:false,rising:false,wait:0,beats:0};
}
