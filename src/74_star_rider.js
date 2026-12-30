/* Vesper comes out from under the last carp. Use the very same
   pivots the player has on foot, so that either coat, the satchel,
   feather and the quill keep their actual attachment points. */
let starEscort=null,starLensStart=null;
function starBird(){
 if(starEscort)return starEscort;
 const root=branch(scene),mount=branch(root),b=makeHawk(true);
 mount.add(b.root);b.root.visible=true;b.shadow.visible=false;
 const seat=branch(b.body,0,.928,.163);
 wakeSaddle(seat);
 b.root.traverse(o=>{
    if(!o.isMesh)return;
    o.castShadow=o.receiveShadow=false;
    if(o.material.emissive)o.material.emissive.setHex(0x202239);
 });
 return starEscort={root,mount,b,seat,ribbon:courtRibbon(root),
    lines:chaseInk(root,13,788),shine:chaseGlows(root,14,144),end:null};
}
function starAngle(q,n){
 const p=starRoute(q,n);
 const high=ss(92,232,n),s=ss(263,335,n);
 // The player may let go at the back of a swing. Do not point the
 // camera along a velocity that can pass through zero mid-transfer.
 p.yaw=lerp(-1.38,-2.06,high)+angDiff(p.yaw,-2.06)*s;
 p.pitch=lerp(-.07,clamp(p.pitch,-.63,.472),ss(81,245,n));
 return p;
}
function starRhythm(q,n=q.tick){
 const touch=q.beat;
 const g=starLights.find(a=>touch>=a.at-starEarly&&touch<=a.at+starLate);
 const hit=g?Math.max(g.at,touch):touch+21;
 const age=n-touch,j=n-hit;
 const wind=ss(-94,-23,n-(starLights[q.next]?.at??1e5));
 const poised=ss(0,13,age)*ss(49,14,j);
 const hold=Math.max(wind,poised);
 const slash=ss(-14,17,j)*ss(-11,5,age),force=ss(-16,-4,j)*ss(36,10,j);
 const split=ss(-47,1,j)*ss(46,8,j);
 return {wind,hold,force,slash,split,age,j};
}
function starAirframe(q,n=q.tick){
 const p=starAngle(q,n),ahead=starAngle(q,n+47);
 const low=ss(1917,2084,n);
 const dive=ss(56,148,n),contact=ss(11,127,n)*ss(2027,1954,n);
 const calm=CALM?.342:1;
 const curve=clamp(angDiff(ahead.yaw,starAngle(q,n-57).yaw),-1,1);
 p.bank=calm*(curve*.556-.399*q.turn)*ss(129,278,n)*ss(1939,1786,n);
 p.pitch=lerp(p.pitch*.711,.196,low);
 const t=n*STEP,stroke=1.34*t-.128*Math.cos(4.03*t);
 const heave=calm*(.093*Math.sin(stroke*4.03)-.068*Math.cos(stroke*8.06));
 return {...p,dive,contact,stroke,low,heave,...starRhythm(q,n)};
}
function starPose(q,h){
 const {hold,slash,split,j,contact:k}=h;
 const reach=ss(-13,1,j)*ss(32,13,j),turn=q.turn,draw=split*(1-slash),back=split*slash;
 const pick=(a,b)=>lerp(a,b,k);
 const soar=trip.hawk===q?0:ss(1942,2035,q.tick),curl=soar*ss(2154,2051,q.tick);
 const sweep=Math.sin(q.tick*.032)*(CALM?.054:.246);
 const {body,root,j:l}=TK;
 root.rotation.set(h.pitch*k,h.yaw,h.bank,'YXZ');
 body.position.y=pick(.76,.784+h.heave+.072*hold);
 body.rotation.set(-.258*curl,0,-.23*curl);
 const lean=.411+.074*Math.cos(h.stroke*4.03)-.326*hold+.108*slash;
 l.torso.rotation.set(pick(.16,-lean),k*(-.172*turn-.298*hold-.48*draw+.846*back),k*(-.167*turn-.154*reach));
 l.head.rotation.set(k*(lean*.61+.069),-.35*l.torso.rotation.y,-.64*l.torso.rotation.z);
 for(const d of [-1,1]){
    const key=d<0?'L':'R';
    l['l'+key].rotation.set(pick(.153+.487*soar-(.54-.289*soar)*d+.41*curl,1.057+.135*d*turn),0,d*pick(.123+.188*curl,.827));
    l['k'+key].rotation.x=pick(-.691-.36*curl+d*.163,-1.327);
 }
 l.aL.rotation.set(pick(-.441+.81*curl,.349+.161*turn),0,pick(-1.134-.428*curl+sweep,-.238));
 l.eL.rotation.set(pick(.185,1.113-.106*turn),0,0);
 l.aR.rotation.set(pick(1.36-.829*soar,.416+.859*hold+.45*reach),0,pick(1.956-.911*soar+.268*curl+sweep,.872+.122*hold-.893*back));
 l.eR.rotation.set(pick(.327+.55*soar,.746-.577*reach+.294*draw),0,0);
 const blade=featherGear.blade;
 blade.root.visible=k>.004;
 if(!blade.root.visible)return;
 quillSeals(blade,journal.duels);
 inHand(blade,TK,1.872-.611*hold+.468*draw-1.998*back,
         .043+.572*hold+.412*draw-1.091*back,-.381+.421*draw);
 blade.root.scale.setScalar(k*(.797+.24*hold+.147*reach));
 blade.glow.material.opacity=.58+.417*Math.max(hold,reach);
}
function starFlap(v,time,wind,attack,turn,small=0){
 const b=v.b;
 b.move({b:{phase:0,move:'stoop'}},time,{wind,attack,
    breakdown:0,charge:.07,phase:0,release:0,intro:0});
 b.body.position.y=0;
 b.body.rotation.set(.014+.07*wind-.04*attack,0,0);
 b.head.rotation.y-=.25*turn;
 b.head.rotation.x-=.137*attack;
 b.head.rotation.x+=.08*small;
 for(const {arm,wing,foot,d} of b.feathers){
    arm.rotation.z=(CALM?.168:.768)*arm.rotation.z+.125*d+.084*turn;
    wing.rotation.y-=d*(.268*attack+.053);
    if(CALM)wing.rotation.z*=.214;
    foot.rotation.x=-.848+.104*foot.rotation.x;
 }
}
function starWingRide(v,q,h){
 const {mount,b,seat,ribbon}=v,{bank,pitch,low,heave,contact:k,dive,stroke,force,age,j}=h;
 const take=1-ss(0,123,q.tick),lift=ss(1942,2072,q.tick)+ss(2056,2253,q.tick);
 const depth=CALM?.68:1;
 mount.rotation.set(pitch+.28*lift, h.yaw+.77*lift,bank+depth*(-.48*take+.59*lift),'YXZ');
 mount.position.set(P.x,P.y,P.z);
 const size=.872+.08*take;
 b.root.position.set(depth*(5.86*take-10.61*lift),-.455+heave-3.5*take+6.73*lift*lift,-.163*size-1.37*take-4.151*lift);
 b.root.scale.setScalar(size);seat.scale.setScalar(1.267);
 starFlap(v,stroke,.33*low+.168*h.hold,.321*dive*(1-low)+.44*force,q.turn);
 starLinkWing(v,q,take);
 starPose(q,h);
 ribbon.sample(featherGear.blade.root,q.tick*STEP,Math.abs(j)<19&&age>=0&&k>.18,0xff9a2f,'swift',age*STEP);
}

function starTakeOff(q){
 const v=starEscort;
 if(v?.call&&v.root.visible&&v.call.book===journal&&clock-v.call.time<.147){
    const p=v.mount.position.clone().sub(crewV(P.x,P.y,P.z));
    v.join={q,p,r:v.mount.quaternion.clone(),size:v.b.root.scale.clone()};
 }
 starLensStart={q,yaw:CAM.yaw,pitch:CAM.pitch,dist:CAM.dist,fov:camera.fov,
    x:CAM.tx-P.x,y:CAM.ty-P.y,z:CAM.tz-P.z};
}
function starLens(q){
 const n=q.tick,a=starLensStart?.q===q?starLensStart:null;
 const h=starAirframe(q,n),s=a?ss(0,185,n):1,b=ss(1918,2138,n);
 const wings=ss(1.12,.409,camera.aspect);
 const lead=starAngle(q,n+71),ahead=angDiff(lead.yaw,h.yaw);
 const arc=CALM?0:ss(28,158,n)*ss(303,174,n)*.392;
 const grove=ss(1907,2076,n);
 const yaw=h.yaw+ahead*.649+arc+.277*grove;
 const sweep=ss(88,262,n);
 const tilt=lerp(-.132,h.pitch*.831-.162,sweep);
 const pull=CALM?0:h.split;
 const fov=CALM?58:lerp(65+6.4*ss(525,759,n)*ss(1260,971,n)+3.44*pull+2*wings,58,b);
 const dist=lerp(9.12+9.827*wings-1.027*pull,4.412,b);
 const blend=(key,value)=>a?lerp(a[key],value,s):value;
 const thru=lerp(-.71-.284*wings,0,b);
 CAM.yaw=a&&s<1?a.yaw+(angDiff(-1.38,a.yaw)+yaw+1.38)*s:yaw;
 CAM.pitch=blend('pitch',lerp(tilt,-.224,b)-.315*ss(1880,2011,n)*ss(2127,2041,n));
 CAM.idle=CAM.silk=CAM.castAim=CAM.cant=0;CAM.bearing=null;
 CAM.fov=blend('fov',fov);CAM.dist=blend('dist',dist);
 CAM.tx=P.x+blend('x',thru*Math.sin(yaw));CAM.tz=P.z+blend('z',thru*Math.cos(yaw));
 CAM.ty=P.y+blend('y',lerp(1.586+wings*.556,1.45,b));
 const rear=CAM.dist*Math.cos(CAM.pitch);
 const x=CAM.tx+Math.sin(CAM.yaw)*rear,z=CAM.tz+Math.cos(CAM.yaw)*rear;
 const high=CAM.ty-CAM.dist*Math.sin(CAM.pitch);
 camera.position.set(x,Math.max(groundAt(x,z)+.67,1.04,high),z);
 camera.lookAt(CAM.tx,CAM.ty,CAM.tz);
 if(!CALM)camera.rotateZ(h.bank*.143);
 camera.fov=CAM.fov;camera.updateProjectionMatrix();
}
function starFree(q){
 const v=starEscort;
 if(!v||!v.root.visible||v.seen!==q)return;
 const at=v.b.root.getWorldPosition(crewV());
 const aim=starAirframe(q);
 v.end={at,clock,yaw:aim.yaw,stroke:aim.stroke,bank:aim.bank,book:journal,ground:q.tick>=starEnd};
}
function starDepart(v){
 const {mount,b,end:e}=v,t=clock-e.clock;
 const s=ss(0,1.78,t),side=e.ground?-1:1,yaw=e.yaw-side*(.78+.37*s);
 const scale=ss(2.108,1.284,t);
 if(e.book!==journal||scale<=0||t<0){v.end=null;return false;}
 const distance=t*(e.ground?10.448:17.212);
 mount.position.set(e.at.x-Math.sin(yaw)*distance,e.at.y+3.12*t+7.49*s,e.at.z-Math.cos(yaw)*distance);
 mount.rotation.set(.439-.28*s,yaw,e.bank-side*.59*(1-s),'YXZ');
 b.root.position.set(0,0,0);b.root.quaternion.identity();
 b.root.scale.setScalar(.872*scale*ss(1.47,4.234,camera.position.distanceTo(mount.position)));
 starFlap(v,e.stroke+t*1.484,.413,0,side);
 return true;
}
function starRideArt(live,t){
 if(live&&trip.hawk){hawkDraw(starBird(),trip.hawk);return;}
 if(starEscort?.post?.root.visible)hawkAway(starEscort);
 const q=live&&trip.star;
 if(q){
    const v=starBird();
    if(v.seen!==q){v.seen=q;v.ribbon.clear();}
    v.root.visible=v.mount.visible=true;v.end=null;v.call=null;
    const h=starAirframe(q);
    v.lines.clear();v.shine.clear();
    starWingRide(v,q,h);
    starBraid(v,clock,CALM?0:.814*ss(2019,1917,q.tick));
    starLightsDraw(v,q,h);
    v.lines.finish();v.shine.finish();
    return;
 }
 if(starEscort){
    const v=starEscort;
    if(!live||trip.tailwind>0)v.end=null;
    if(v.seen){featherGear.blade.glow.material.opacity=.38;v.seen=null;}
    v.ribbon.clear();
    if(v.gates?.q){
       v.gates.q=null;
       for(const g of v.gates)g.lamp.root.visible=g.knot.visible=false;
       v.lines.clear();v.lines.finish();v.shine.clear();v.shine.finish();
    }
    v.root.visible=v.mount.visible=!!v.end&&starDepart(v);
    if(v.root.visible)return;
 }
 if(live&&starCallOut())starCallBird();
}
onStar=(event,q)=>{
 starSound(event,q);
 if(event==='transfer')starTakeOff(q);
 if(event==='glide'||event==='land')starFree(q);
};
