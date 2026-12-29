/* A freed hawk takes up her perch beyond the first post. At the
   sound of the reel she leaves the perch, flying alongside the kite
   line until the last swing. All these bearings use the island clock. */
function starCallOut(){
 if(!hasGift('kite')||trip.stair||trip.north||trip.star||trip.tailwind>0||trip.noon||trip.firefly||passage||airborneShoal||
    caravan.rider||caravan.call||islandCompany||moraMounted()||wildEngaged()||P.on||P.fade||
    isHeronZone()||trip.wing||trip.cut||P.burning)return false;
 if(onSilkLine())return lineRide.group===0;
 return horiz(P,guardiansHome[0])<43&&P.y<29&&!isSailing();
}
function starPilotPoint(base,yaw,along,side,y){
 const x=base.x+side*Math.cos(yaw)-along*Math.sin(yaw);
 const z=base.z-side*Math.sin(yaw)-along*Math.cos(yaw);
 return crewV(x,y,z);
}
function starCallPlace(u){
 const a=CALM?1.24:u,coat=ss(1.1,.42,camera.aspect);
 const f=guardiansHome[0],arc=Math.sin(a*1.246),turn=.73*Math.cos(a*1.246);
 const loop=ss(1.47,2.74,a%7.16)*ss(5.651,3.863,a%7.16);
 const near=ss(18,5,horiz(P,f)),size=ss(43,27,horiz(P,f));
 const yaw=Math.atan2(P.x-f.x,P.z-f.z);
 const float=f.y+4.429+arc*.282+loop*4.927;
 const point=starPilotPoint(f,-.251,2.794+loop*5.822,.85+turn*2.732,float);
 const level=ss(.116,.946,Math.cos(yaw-CAM.yaw));
 const high=starPilotPoint(P,CAM.yaw,4.637+loop*4.47,-(3.711-2.213*coat)+.47*turn,Math.max(P.y+3.17,float-.74));
 point.lerp(high,near*level);
 const aim=Math.atan2(point.x-P.x,point.z-P.z);
 const wave=ss(.167,1.029,u);
 return {point,yaw:aim+angDiff(-.37,aim)*loop,bank:turn*.376,pitch:-.21+.312*loop,
    size:size*(.588+.167*loop)*(.83+.17*wave),age:a};
}
function starAlongLine(a){
 const q=lineRide,g=skyfish[q.id];
 const last=q.id===2,can=starCatch();
 const x=last?1:ss(.613,1.12,camera.aspect);
 const side=last?1:-1,yaw=CAM.yaw;
 const h=CALM?.306:Math.sin(a*3.26);
 const lead=can?2.126:3.65+3.91*(1-ss(.18,.81,q.age));
 const across=side*(last?4.221:3.463+x*2.548)+h*.634;
 const above=can?-.516:1.847+2.141*ss(1.169,.123,q.age);
 const p=starPilotPoint(P,yaw,lead,across,P.y+above+h*.446);
 p.y=Math.max(p.y,groundAt(p.x,p.z)+2.477);
 const target=last?-1.349:g.heading;
 return {point:p,yaw:target,bank:.324*h*side,pitch:clamp(P.vy*.013,-.391,.456),
    size:(last?.724:.55)*(1-.36*ss(.85,.373,camera.aspect)),age:a};
}
function starBraid(v,t,weight){
 const {shine}=v;
 const track=v.tracks??=[[],[]];
 for(const {wing,d} of v.b.feathers){
    const tip=wing.localToWorld(crewV(3.516*d,.123,.957));
    const path=track[+(d>0)];
    if(path.length&&(t<path[0].t||t-path[0].t>.229||path[0].p.distanceTo(tip)>8||!weight))path.length=0;
    if(!weight)continue;
    if(!path.length||t>path[0].t+.007){
       path.unshift({t,p:tip});
       if(path.length>41)path.pop();
    }
    let p=tip;
    for(const a of path){
       const f=1-(t-a.t)/.284;
       if(f<=0)break;
       wickStitch(v,p,a.p,.082*f,.052*f,0xffb732,.62*f*weight);
       wickStitch(v,p,a.p,.023*f,.017*f,0xffffca,.953*f*weight);
       p=a.p;
    }
    shine.dot(tip.x,tip.y,tip.z,1.653,0xffc762,.674*weight);
 }
}
function starCallBird(){
 const v=starBird(),{mount,b}=v,held=onSilkLine();
 if(!v.call||v.call.book!==journal||clock<v.call.time||clock-v.call.time>.348){
    v.call={book:journal,at:clock,time:-1,angle:null};
 }
 const call=v.call,age=clock-call.at;
 const d=clock-call.time;
 const k=held?starAlongLine(age):starCallPlace(age);
 const wr=call.angle===null?1:1-Math.exp(-d*(held?7.81:5.59));
 if(call.angle===null){
    call.angle=k.yaw;call.size=CALM||held?k.size:0;
    call.here=k.point;call.pitch=k.pitch;call.bank=k.bank;
 }
 call.size=lerp(call.size,k.size,wr);
 call.angle+=angDiff(k.yaw,call.angle)*wr;
 call.pitch=lerp(call.pitch,k.pitch,wr);call.bank=lerp(call.bank,k.bank,wr);
 const w=held?1-Math.exp(-d*18.441):wr;
 call.here.lerp(k.point,w);
 call.time=clock;
 mount.position.copy(call.here);
 mount.rotation.set(call.pitch,call.angle,call.bank,'YXZ');
 b.root.position.set(0,0,0);
 const clear=ss(1.713,4.42,camera.position.distanceTo(mount.position));
 b.root.scale.setScalar(call.size*clear);
 starFlap(v,k.age*1.393,held?.089:.179,held?.33:0,.033);
 v.root.visible=v.mount.visible=clear>.001;
 v.lines.clear();v.shine.clear();
 starBraid(v,clock,CALM?0:held?.821:0);
 v.lines.finish();v.shine.finish();
}
function starLinkWing(v,q,take){
 v.b.root.quaternion.identity();
 if(!take||v.join?.q!==q)return;
 const {mount,b,join}=v;
 const loc=b.root.position;
 const relative=join.p.clone().applyQuaternion(mount.quaternion.clone().invert());
 loc.lerp(relative,take);
 b.root.quaternion.slerp(join.r.clone().premultiply(mount.quaternion.clone().invert()),take);
 b.root.scale.lerp(join.size,take);
}
