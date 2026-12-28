/* A small two-link gait. Front knees fold back, rear hocks forward.
   Stance is evaluated at the individual foot, keeping all four soles
   on creased sand. The landing bends each knee before the head dips. */
let rescuedLion=null;
function poseLittleLion(r,v){
 const {root,j}=r,t=v.t,scale=v.scale||1;
 const {air,run,yaw,phase}=v,joy=v.joy||0,trill=v.trill||0;
 const crouch=v.crouch||0,look=v.look||0;
 const breath=.016*Math.cos(t*2.91),hop=.046*run*Math.sin(phase*2);
 const height=.423+breath+hop-crouch*.173;
 r.mesh.visible=true;r.show.z=air*.671+trill*.46;
 root.position.set(v.x,v.y,v.z);
 root.scale.setScalar(scale);
 root.rotation.set(v.tilt||0,yaw,v.roll||0,'YXZ');
 j.back.position.y=height;j.back.rotation.x=run*.137*Math.cos(phase)-.197*crouch;
 j.head.position.set(.022*Math.sin(t*1.19),height+.339+breath*.6-crouch*.052+joy*.058,.358+.044*crouch);
 j.head.rotation.set(.028-.12*air-.138*joy+.269*crouch+.039*Math.sin(t*2.74)-.09*trill,
    .119*Math.cos(t*1.77)+look,.043*Math.sin(t*2.628)+.206*joy-.118*trill,'YXZ');
 j.ruff.position.set(0,height+.148-crouch*.039,.223);
 j.ruff.rotation.set(-.106+air*.207,0,-.126*Math.sin(phase)*run);
 for(const d of [-1,1]){
    const blink=ss(.107,.016,Math.abs(Math.sin(t*.921-.297)));
    const b=Math.max(joy*.133,trill*(d>0?1:.088),blink,crouch*.582);
    j['eye'+d].scale.y=1-.962*b;
    j['eye'+d].rotation.set(.051,d*.404,.121*d*b,'YXZ');
    const twitch=Math.max(0,Math.sin(3.06*t+1.431*d))**17;
    j['ear'+d].rotation.set(-.173+air*.87+.309*twitch,d*.189,-d*(.523+.261*air+.388*twitch-.271*joy));
 }
 const sy=Math.sin(yaw),cy=Math.cos(yaw);
 for(let i=0;i<4;i++){
    const d=i%2?1:-1,fore=i<2,c=fore?1:-1;
    const stride=phase+(fore?0:Math.PI)+d*1.571;
    const pitch=run*Math.sin(stride),lift=run*Math.max(0,Math.cos(stride));
    const xh=(fore?.125:.139)*d,zh=c*.224;
    const h={x:xh,y:height+.032,z:zh};
    const x=xh+d*(.021+.021*crouch),z=zh+pitch*.261+c*(.047+.157*air+.068*crouch)+.059*joy;
    const gx=v.x+(x*cy+z*sy)*scale,gz=v.z+(z*cy-x*sy)*scale;
    const floor=clamp((noonCoast(gx,gz)-v.y)/scale,-.173,.178);
    const greet=d===-1&&fore?trill:0;
    const y=(1-air)*floor+lift*.13+air*(fore?.153:.061)+.288*greet;
    const ankle={x,y:y+.083,z:z+.119*greet};
    const len=distanceTo(h,ankle),bend=Math.sqrt(Math.max(0,.244**2-(.5*len)**2));
    const k={x:(x+xh)*.5+.009*d,y:(ankle.y+h.y)*.5+(ankle.z-zh)*bend*c/Math.max(.086,len),
       z:(zh+ankle.z)*.5-bend*c};
    orielBridge(j['leg'+i],k,h);orielBridge(j['shin'+i],ankle,k);
    j['paw'+i].position.set(x,y+.033,ankle.z);
    j['paw'+i].rotation.x=lift*.489+.387*air-.942*greet;
 }
 for(let i=0;i<9;i++){
    const u=i/8;
    j['tail'+i].rotation.set((i?.129+.033*u:.152)+.127*Math.sin(t*2.641-u*2.597)-.071*air+.094*joy,
       .199*Math.cos(t*2.116-u*2.57)-.13*u-.037,0);
 }
 const shadow=r.shade;
 shadow.position.set(v.x,(v.ground??noonCoast(v.x,v.z))+.045,v.z);
 shadow.scale.setScalar(scale);shadow.material.opacity=.79*(1-air);shadow.visible=air<.965;
}
function noonHomePoint(n){
 const a=n.age;
 const t=n.time-a;
 const lift=4.092,land=5.854;
 const u=sat((a-lift)/(land-lift)),bend=Math.sin(u*Math.PI);
 const age=a-land,joy=ss(.206,.651,age)*ss(2.088,1.54,age);
 const b=noonPose(n,lift-a);
 const p=noonJoint(b,0,1.679,3.836);
 const d=noonDial;
 const x1=d.x+2.072,z1=d.z-1.098,ground=noonCoast(x1,z1);
 const hi=Math.max(0,Math.sin((age-.522)*Math.PI/.416))*ss(1.07,.948,age)*ss(.41,.521,age);
 const x=lerp(p.x,x1,u)+3.463*bend+hi*.087;
 const z=lerp(p.z,z1,u)-.344*ss(.43,1.014,age);
 const y=lerp(p.y,ground+.036,u)+5.716*bend+.31*hi;
 const squash=ss(-.018,.064,age)*ss(.29,.068,age)+.68*ss(.936,1.013,age)*ss(1.188,1.027,age);
 const yaw=Math.atan2(x1-p.x,z1-p.z)-.27*bend;
 const angle=yaw+angDiff(-2.678,yaw)*ss(.017,.79,age);
 return {x,y,z,air:1-ss(-.176,.008,age)+hi*.74,run:bend*.54,
    yaw:angle,t:a+.75,phase:t+a*13.26,tilt:.232*Math.sin(u*Math.PI*1.287)*bend-hi*.183,roll:bend*.12+hi*.082,
    scale:Math.max(.001,ss(3.943,4.387,a))*(1.049+bend*.863),joy,crouch:squash,
    trill:ss(1.52,1.713,age)*ss(2.22,1.77,age),look:.218*ss(1.241,1.62,age),u,age};
}
// On leaving the results page the cub waits beside the firing line.
// Keep the perch independent of the courier's subsequent movements.
let firstPerch=null;
function perchAtDial(){
 const q=solarPlace(0),a=Math.atan2(P.x-q.x,P.z-q.z);
 const c=Math.cos(a),s=Math.sin(a);
 firstPerch={run:journal.noon,x:P.x+1.633*c-1.38*s,z:P.z-1.633*s-1.38*c};
}
function littleLion(n){
 if(rescuedLion)rescuedLion.mesh.visible=rescuedLion.shade.visible=false;
 if(!['play','photo','pause'].includes(mode))return;
 let v=null;
 if(n?.scene==='won'&&n.age>3.943)v=noonHomePoint(n);
 if(!n&&isAdventure()&&journal.noon?.wins&&trip.trial<0&&horiz(P,noonDial)<47&&!onLibrary()){
    const perch=firstPerch?.run===journal.noon&&trip.focus===sunRoses[0].id;
    const x=perch?firstPerch.x:noonDial.x+1.936,z=perch?firstPerch.z:noonDial.z-.781;
    const a=Math.atan2(P.x-x,P.z-z),t=CALM?0:clock;
    const r=horiz(P,{x,z}),close=ss(6,2,r);
    v={x,z,y:noonCoast(x,z)+.026,t,yaw:a,phase:t,air:0,run:0,joy:close,
        trill:close*Math.max(0,Math.sin(t*1.135))**13,look:0};
 }
 if(!n&&highOpen()&&solarGround()&&distanceTo(P,highPost)<81)v=highCounterCat();
 if(!n&&moraMounted())v=nightCat(moraMounted());
 else if(!n&&supperOpen()&&supperBook().open&&distanceTo(P,supper)<53&&solarGround())v=supperCat();
 if(!v)return;
 if(!rescuedLion){
    const r=rescuedLion=crewTailor('Oriel in miniature',makeNoonCub,0xffad32);
    scene.add(r.mesh);r.shade=contact(scene,1.369,1.602,.74);
 }
 poseLittleLion(rescuedLion,v);
}
