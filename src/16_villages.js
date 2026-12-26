/* The timber frames and roofs are climbable. The little details share a single static mesh. */
const WINDOWS=[],COPSES=[],HOMES=[],CHIMNEYS=[];
function windowFace(s,x,y,z,wide,tall,side=0){
 const u=side?0:wide/2,v=side?wide/2:0;
 WINDOWS.push([
   s.T([x-u,y-tall/2,z-v]),s.T([x+u,y-tall/2,z+v]),
   s.T([x+u,y+tall/2,z+v]),s.T([x-u,y+tall/2,z-v])
 ]);
}
function cottage(x,z,yaw,scale,seed){
 // The last cottage above the west spills sits back from the cliff.
 // Allow a loaded courier to pass between the eave and the rock.
 if(Math.hypot(x+73.24,z+36)<1.03){x=-75.18;z=-35.16;}
 const y=groundAt(x,z)-.15, S=STATIC.at(x,y,z,yaw), R=rng(seed+200);
 const wall=[0xffdfa5,0xf0ae77,0xffebb8,0xe0d4b2,0xffd3ae,0xe9a36a][seed%6];
 const roof=[0xb33b24,0x2f555a,0xa34031,0xb44b33,0x3c6871,0xae602c][seed%6];
 const beam=0x693f30, shadow=0x352638, eave=0x642f22;
 const w=2.22*scale,d=1.95*scale,h=(R()>.72?6.1:3.64)*scale,peak=h+w*1.1;
 const floor=Math.min(-1.5,...[[-w,d],[w,d],[w,-d],[-w,-d]].map(t=>groundAt(x+t[0],z+t[1])-y-1));
 S.solid=true;
 S.box(0,(h+floor)/2,0,w*2,h-floor,d*2,wall);
 for(const r of [-1,1]){
   S.tri([-w,h,d*r],[w,h,d*r],[0,peak,d*r],wall);
   S.quad([0,peak+.15,-d-.5],[r*(w+.47),h-.34,-d-.5],[r*(w+.47),h-.34,d+.5],[0,peak+.15,d+.5],roof);
 }
 S.solid=false;
 S.box(0,peak+.12,0,.2,.19,d*2+1.24,beam);
 S.box(.57*w,peak-.62,-d*.31,.67,2.96,.72,0x8f5c49).box(.57*w,peak+.84,-d*.31,.85,.32,.87,eave);
 CHIMNEYS.push(S.T([.57*w,peak+1,-d*.31]));
 const doors=[];
 const levelAt=(u,v)=>{
   const [px,,pz]=S.T([u,0,v]);return groundAt(px,pz)-y;
 };
 for(const r of [-1,1]){
  S.box(r*w,h/2-.42,0,.17,h+1,d*2+.11,beam);
  S.box(0,h-.19,r*(d+.036),w*2+.22,.14,.16,beam);
  const front=r*(d+.24);
  const landing=levelAt(0,front);
  const sill=Math.min(landing+.045,h-2.32*scale);
  const doorColor=[0x1d564f,0x7d3932,0x31566a,0x4f5f39,0x97321d,0x564053][seed%6];
  const [px,,pz]=S.T([0,0,front]);
  doors.push({x:px,y:y+sill,z:pz,sill,side:r,color:doorColor,panes:[]});
  S.box(0,sill+1.11*scale,r*(d+.06),1.14*scale,2.28*scale,.14,doorColor);
  S.box(0,h+.91*scale,r*(d+.06),.94*scale,.94*scale,.14,beam);
  windowFace(S,0,h+.91*scale,r*(d+.162),.66*scale,.61*scale);
  for(const k of [-1,1]){
   S.box(w*k,h/2-.8,d*r,.16,h+1.85,.16,beam);
   const xx=k*.64*w;
   S.box(xx,h-.06,d*r,.18,.45,.64,beam);
   for(let j=0;j<(h/scale>5?2:1);j++){
    const high=h/scale>5;
    const safeWindow=(u,v)=>Math.min(high?2.37*scale:2.43*scale,Math.max(1.76*scale,levelAt(u,v)+1.24*scale));
    const wy=j?4.37*scale:safeWindow(xx,r*(d+.19));
    const wySide=j?4.37*scale:safeWindow((w+.16)*r,k*d*.54);
    doors.at(-1).panes.push({xx,wy,wySide,k,j});
    S.box(xx,wy,(d+.1)*r,1.07*scale,1.43*scale,.14,shadow);
    windowFace(S,xx,wy,(d+.187)*r,.82*scale,1.16*scale);
    S.box(xx,wy,(d+.2)*r,.092,1.24*scale,.05,beam);
    S.box(xx,wy-.74*scale,(d+.15)*r,1.22*scale,.12,.37,eave);
    S.box((w+.1)*r,wySide,k*d*.54,.12,1.3*scale,.96*scale,shadow);
    windowFace(S,(w+.186)*r,wySide,k*d*.54,.72*scale,1.06*scale,1);
   }
  }
  S.box(r*(w+.44),h-.4,0,.16,.19,2*d+1.04,eave);
  for(const k of [-1,1])S.quad([0,peak+.14,k*(d+.51)],[r*(w+.54),h-.32,k*(d+.51)],[r*(w+.54),h-.51,k*(d+.51)],[0,peak-.1,k*(d+.51)],eave);
 }
 S.solid=true;
 HOMES.push({x,y,z,r:Math.max(w,d)+.65,yaw,scale,seed,wall,roof,w,d,h,peak,floor,doors});
}
/* Keep the Long Fold, letter puzzles, props and arrival sites clear. */
const busyPlaces=[...LETTERS.map(l=>[l.x,l.z]),...MATCHBOOKS,...RACKS,...BOULDERS,
 [-86,100],[115,88],[124,-60],[97,-132],[-121,51],[-36,-121],[-51,-127],[57,-141],[0,184],[0,175],[0,42],[-4,-130],[-64,-132],[-58,79],[128,86],[104,-136],[-128,48],[-197,30],[70,-45],[0,-45],[53,-59],[7,172],[-115,60]];
const coastTrail=[[7,172],[-30,150],[-64,140],[-128,70],[-140,10],[-138,-60],[-112,-116],[-60,-122],[-12,-138],[-8,-128]].map(([x,z])=>[x,z,0,3]);
const millTrail=[[-128,70],[-130,20],[-126,-10],[-124,-34],[-123,-46]].map(([x,z])=>[x,z,0,3]);
const clearLot=(x,z,r)=>{
 if(touchesCrossing(x,z,r)||Math.hypot(x,z)>210||Math.abs(x+4)<10&&z<0||Math.hypot(x,z+45)<22)return false;
 if([LOWPATH,MIDPATH,HIGHPATH,coastTrail,millTrail].some(line=>nearest(line,x,z).d<r+4))return false;
 if(busyPlaces.some(([a,b])=>(x-a)**2+(z-b)**2<(r+5.3)**2))return false;
 if(HOMES.some(q=>(x-q.x)**2+(z-q.z)**2<(r+q.r+1.2)**2))return false;
 if(PLANTS.some(q=>(x-q.x)**2+(z-q.z)**2<(r+q.r*.67)**2))return false;
 return true;
};
{
 const R=rng(2412);
 for(const [cx,cz,r,n,a] of [[-55,117,28,13,.08],[43,132,18,6,-.6],[-134,29,24,8,.63],[-106,76,22,5,.38],
 [135,49,23,8,.08],[52,-144,19,8,.65],[-77,-119,22,5,1.7],[26,13,20,6,.17],[-54,-35,25,8,.74],[156,-56,16,4,.08],
 [39,73,20,4,.2],[-118,-76,20,6,1.9],[-15,102,12,4,.21]]){
   for(let i=0,count=0;i<110&&count<n;i++){
     const x=cx+(R()*2-1)*r,z=cz+(R()*2-1)*r,y=groundAt(x,z);
     if(Math.max(...[-4,4].flatMap(dx=>[-4,4].map(dz=>Math.abs(y-groundAt(x+dx,z+dz)))))>3.8)continue;
     if(!clearLot(x,z,3.4)||y<3||y>70||slopeAt(x,z)<.94||waterAt(x,z)>y||Math.abs(groundAt(x+3,z)-y)>1.5||Math.abs(groundAt(x,z-3)-y)>1.5)continue;
     cottage(x,z,a+R()*.58-.29,.8+.43*R(),HOMES.length);count++;
   }
 }
 for(let i=0;i<235;i++){
  const x=(R()-.5)*392,z=(R()-.5)*395;
  for(let j=0;j<11;j++){
   const px=x+(R()-.5)*26,pz=z+(R()-.5)*26,h=groundAt(px,pz);
   if(h<2.2||h>108||slopeAt(px,pz)<.63||waterAt(px,pz)>h||!clearLot(px,pz,1.1))continue;
   if(COPSES.some(q=>(px-q[0])**2+(pz-q[2])**2<2.25))continue;
   COPSES.push([px,h-.28,pz,(3.5+R()**1.6*10)*(1-.55*ss(70,109,h)),R()]);
  }
 }
}
STATIC.m=null;
