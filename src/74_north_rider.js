/* The dragon's letter. Work in the frame of the wind, not the lens:
   brake, steer and swing the blade while keeping the incoming strokes
   over their true cross section of the flight, even in photo mode. */
let northMount=null,northStart=null,northSunset=null;
function northMotion(q){
 const n=q.tick,t=n*STEP,g=northGate(q),m=q.marks.at(-1);
 const mark=m?n-m.at:1e4,echo=n-q.follow,cut=n-q.cut;
 const hot=m?.grade?1:0;
 const guard=g?ss(153,31,g.left):0;
 const contact=ss(74,133,n)*ss(2903,2822,n);
 const parry=northInk.find(a=>q.cut>=a.at-northEarly&&q.cut<=a.at+northLate);
 const age=n-(parry?Math.max(q.cut,parry.at):q.cut+15);
 const cock=ss(0,9,cut)*ss(51,13,age),spun=ss(-17,14,age);
 const held=ss(18,52,mark)*ss(167,127,mark)*hot;
 const repeat=ss(0,9,echo)*ss(62,19,echo),swat=ss(0,15,echo);
 const miss=hot?0:ss(0,10,mark)*ss(67,16,mark);
 const push=ss(0,7,mark)*ss(47,15,mark);
 const hit=hot*push,soft=CALM?.25:1;
 const a=northRoute(q),ahead=northRoute(q,n+54);
 const follow=ss(112,347,n),banking=ss(222,421,n)*ss(2875,2703,n);
 const turn=q.dx*.097*northRoom(n),rise=q.dy*.105*northRoom(n);
 const head=a.yaw+(n>2450&&a.yaw<0?TAU:0);
 const yaw=lerp(-.49,head,follow),arc=angDiff(ahead.yaw,a.yaw);
 const pitch=lerp(.238,.608*a.pitch,ss(115,331,n))+rise*.194;
 const bank=soft*(banking*(arc*.677-.433*turn)-.112*repeat+.087*hit);
 const heave=(.081*Math.sin(4.312*t)-.073*push-.061*repeat)*soft;
 return {n,t,side:q.side,g,m,mark,echo,cut,guard,contact,age,cock,spun,held,hit,miss,push,
    repeat,swat,soft,a,turn,rise,yaw,pitch,bank,arc,heave};
}
function northAxes(h){
 const pitch=h.a.pitch*.67*ss(240,425,h.n);
 const yaw=h.yaw,f=Math.cos(pitch),k=Math.sin(pitch);
 const s=Math.sin(yaw),c=Math.cos(yaw),a=h.a;
 return (x,y,d)=>crewV(a.x+c*x+s*(k*y-f*d),a.y+f*y+k*d,a.z-s*x+c*(k*y-f*d));
}
function northTakeOff(q){
 northStart={q,yaw:CAM.yaw,pitch:CAM.pitch,dist:CAM.dist,fov:camera.fov,
    x:CAM.tx-P.x,y:CAM.ty-P.y,z:CAM.tz-P.z};
}
function northLens(q){
 const h=northMotion(q),{n,a,mark,miss,hit,repeat}=h;
 const v=northStart?.q===q?northStart:null;
 const take=ss(0,CALM?249:167,n),end=ss(2745,northEnd,n);
 const sweep=ss(115,324,n)*ss(2804,2559,n),wide=ss(1.44,.456,camera.aspect);
 const arc=CALM?0:.292*ss(0,115,n)*ss(343,120,n);
 const aim=(1-end)*(h.yaw+arc+.245*h.arc*ss(191,338,n))+3.43*end;
 const pitch=lerp(-.123+lerp(.058,a.pitch*.67,ss(202,439,n))-.103*end,-.278,end);
 const punch=CALM?0:ss(3,14,mark)*ss(48,15,mark)*(hit+.43*miss)+repeat*.723;
 const fov=CALM?58:lerp(55+6.28*sweep+wide*3.73+2.04*ss(0,46,mark)*ss(109,53,mark),58,end);
 const dist=lerp(5.914+3.226*sweep+(2.4+8.87*sweep)*wide-.767*punch,4.467,end);
 const lead=(CALM?.72:1)*sweep;
 const height=a.y-P.y;
 const rise=lead*(1.247+.32*Math.min(height,2.671))+.616*wide+.099*hit;
 const mix=(axis,x)=>v?lerp(v[axis],x,take):x;
 CAM.yaw=v&&take<1?v.yaw+(angDiff(-.49,v.yaw)+aim+.49)*take:aim;
 CAM.pitch=mix('pitch',pitch);CAM.dist=mix('dist',dist);
 CAM.dist-=ss(0,40,n)*ss(132,54,n)*Math.max(0,CAM.dist-4.39);
 CAM.fov=mix('fov',fov);
 CAM.idle=CAM.silk=CAM.castAim=CAM.cant=0;CAM.bearing=null;
 CAM.tx=P.x+mix('x',(a.x-P.x)*lead*.57-.518*Math.sin(aim));
 CAM.ty=P.y+mix('y',lerp(1.362+rise,1.37,end));
 CAM.tz=P.z+mix('z',(a.z-P.z)*lead*.57-.518*Math.cos(aim));
 const gap=CAM.dist*Math.cos(CAM.pitch);
 const x=CAM.tx+gap*Math.sin(CAM.yaw),z=CAM.tz+gap*Math.cos(CAM.yaw);
 const y=CAM.ty-CAM.dist*Math.sin(CAM.pitch);
 camera.position.set(x,Math.max(groundAt(x,z)+.864,y),z);
 camera.lookAt(CAM.tx,CAM.ty,CAM.tz);
 if(!CALM)camera.rotateZ(h.bank*.124*sweep);
 camera.fov=CAM.fov;camera.updateProjectionMatrix();
}

function northPilot(v,q,h){
 const {t,n,age,contact:k,yaw,pitch,bank,heave,turn,rise,guard,cock,spun,held,echo,
    repeat,swat,miss,hit}=h;
 const {body,root,j}=TK,blade=featherGear.blade;
 const weight=Math.max(cock,guard,held),back=cock*spun,draw=cock*(1-spun);
 const side=turn*.29+rise*.09;
 const strike=ss(-11,1,age)*ss(26,11,age)*cock;
 const bend=hit+miss*.82,late=repeat*swat;
 const load=.08*weight+.096*bend-.04*late;
 const lean=.415-.302*weight+.097*rise+.172*late-.292*miss;
 const pick=(a,b)=>lerp(a,b,k),spring=1-k;
 root.rotation.set(pitch*k,yaw-.167*turn,bank*k,'YXZ');
 body.rotation.set(-spring*.158,.038*k,-.124*spring);
 body.position.y=pick(.797,.707+heave-load);
 j.torso.rotation.set(pick(-.079,-lean),
    k*(-.24-.63*draw-.318*guard+1.06*back+.81*held-1.459*late-side),
    k*(-.061-.143*turn-.218*bend+.187*late));
 j.head.rotation.set(k*(lean*.62-.046+.047*Math.sin(t*4.6)),
    -.616*j.torso.rotation.y,-.553*j.torso.rotation.z);
 for(const d of [-1,1]){
    const s=d===-1?'L':'R',leg=j['l'+s],knee=j['k'+s];
    leg.rotation.set(pick(.391-d*.481,.683+.3*d+.343*weight+.095*bend),0,pick(.201,.393-.077*turn)*d);
    knee.rotation.x=pick(-.651,-1.262-.63*weight-.12*bend);
 }
 j.aL.rotation.set(pick(1.31,.083+.498*guard-.349*repeat+.379*miss),0,
    pick(-1.47,-1.342+.438*cock+.234*held+.154*turn));
 j.eL.rotation.set(pick(.201,.476+.358*cock+.29*guard),0,0);
 j.aR.rotation.set(pick(1.263,.196+.922*weight+.384*strike+.274*repeat),0,
    pick(1.316,1.118+.241*draw-1.049*back-.792*held+.472*late));
 j.eR.rotation.set(pick(.267,.83+.297*draw-.521*strike-.323*held-.502*late),0,0);
 blade.root.visible=k>.01;
 quillSeals(blade,journal.duels);
 const cross=back+.89*held;
 inHand(blade,TK,1.422+.603*draw-2.812*cross+.69*late,
    .057+.624*weight-.653*strike-.354*cross+.273*late,-.367+.772*draw);
 blade.root.scale.setScalar(k*(.882+.271*weight+.263*strike+.273*repeat));
 blade.glow.material.opacity=.59+.4*Math.max(repeat,weight);
 root.updateMatrixWorld(true);
 v.ribbon.sample(blade.root,t,!CALM&&k>.83&&(Math.abs(age)<22&&h.cut>=0||echo>=0&&echo<25),
    echo>=0&&echo<25?0xffe991:0x57ffff,'swift',Math.max(0,Math.min(h.cut,echo))*STEP);
 v.tip=blade.root.localToWorld(crewV(.16,.013,-1.91));
}
// A scale is fixed to the spine below Marble's dorsal fin. The middle
// cell of Lune's wing is her rigid keel. They share a removable stool.
function northBack(v,h){
 const {n,t,side,yaw,pitch,bank,heave,turn,rise,contact,hit,repeat,soft}=h;
 const start=1-ss(0,111,n),finish=ss(2808,3000,n),s=side<0?-1:1;
 const pivot=crewV(P.x,P.y+heave,P.z);
 const shell=v.seat;
 const span=side<0?6.99:6.126;
 const ride=side<0?.342:.961;
 const gap=finish*8.68;
 const offset=crewV(s*(2.772*start+gap),-ride-.91*start+gap*.616,-.093+2.198*start-gap);
 shell.rotation.set(pitch,yaw-.167*turn,bank,'YXZ');
 shell.position.copy(pivot).add(crewV(0,.09,-.027).applyQuaternion(shell.quaternion));
 shell.scale.setScalar(contact);
 const at=offset.applyQuaternion(shell.quaternion).add(pivot);
 const flare=soft*finish;
 const p=v.flying={at,side,span,t:t+v.phase,yaw:yaw-.167*turn-.957*s*flare,
    pitch:pitch+.627*flare,bank:bank-.798*s*flare};
 if(v.join&&n<=119){
    const f=ss(0,119,n),j=v.join;
    p.at.lerp(j.at,1-f);p.span=lerp(j.span,p.span,f);
    p.yaw=j.yaw+angDiff(p.yaw,j.yaw)*f;
    p.pitch=lerp(j.pitch,p.pitch,f)+Math.sin(Math.PI*f)*.289;
    p.bank=lerp(j.bank,p.bank,f);
 }
 northFly(v,p,.677+.249*rise+.522*repeat-.421*hit,.392+.418*hit+.318*repeat,turn);
}

function northBuild(){
 const root=branch(scene),seat=branch(root);
 wakeSaddle(seat);
 return {root,seat,ray:replySchool(root,-1),fish:replySchool(root,1),
    dragon:northMakeDragon(root),ribbon:courtRibbon(root),lines:chaseInk(root,13,1304),
    shine:chaseGlows(root,14,184),phase:0};
}
function northRider(live){
 const q=live&&trip.north;
 const waiting=live&&!q&&northOnPorch();
 if(!q&&!waiting&&!northMount?.root.visible&&!northMount?.drop)return;
 const v=northMount??=northBuild();
 if(!q){northOther(v,waiting,live);return;}
 v.root.visible=v.seat.visible=true;
 if(v.q!==q){
    v.q=q;v.ribbon.clear();v.drop=null;
    v.join=v.wait?.book===journal&&v.wait.side===q.side&&clock-v.wait.t<.243?v.wait:null;
    v.phase=v.join?.t??0;v.wait=null;
 }
 const h=northMotion(q);
 v.lines.clear();v.shine.clear();v.bell=v.mouth=null;
 northPilot(v,q,h);northBack(v,h);
 northDragon(v,q,h);
 northShots(v,q,h);
 v.shine.finish();v.lines.finish();
}
onNorth=(event,q)=>{
 northSound(event,q);
 if(event==='rise'){northSunset=null;northTakeOff(q);}
 if(event==='glide'||event==='land')northCastOff(northMount,q);
 if(event==='glide')northSunset={at:clock,n:q.tick,book:journal};
};
// Let the rising lanterns part around Tuck and the sight line, including
// on a tall phone where the camera starts on the other side of the post.
function northClear(x,y,z,r){
 const a=camera.position,u=P.x-a.x,v=P.y+1-a.y,w=P.z-a.z;
 const dx=x-a.x,dy=y-a.y,dz=z-a.z;
 const h=clamp((u*dx+v*dy+w*dz)/Math.max(.001,u*u+v*v+w*w),0,1);
 const d=Math.hypot(dx-u*h,dy-v*h,dz-w*h);
 return ss(.427*r,1.227*r,d);
}
