/* Return the swallow to the same open palm. On a late save let it
   arrive from Vesper's beak. The glider pulls on the sleeve as the
   wrist turns to take the weight. No camera, fabric or pose writes into the flight. */
function sparkCupAge(q){
 const assist=q.save<0;
 const t=q.saveAge-(assist?.534:0);
 return {t,reach:(assist?ss(.33,.846,q.saveAge):1)*ss(1.471,1.014,t),
    touch:(assist?ss(.572,1.01,q.saveAge):1)*ss(1.395,.831,t)};
}
// Slide up the actual two sleeve bones, never through the corner
// at the elbow. The line stays inside the seam as the arm unfolds.
function sparkSleeve(a,hand,reach){
 const u=reach*1.408;
 if(u<=1)return hand.localToWorld(a.set(0,-.255*(1-u),0));
 return hand.parent.localToWorld(a.copy(hand.position).multiplyScalar(2-u));
}
function sparkCupPose(w,q){
 const {t,reach}=sparkCupAge(q),d=q.side,key=d>0?'R':'L';
 const lift=ss(.334,.683,t),surprise=ss(.866,1.314,t);
 // Empty hand first. Twist from the ribs to see what Vesper saved.
 if(q.save<0){
    const look=ss(.237,.647,q.saveAge);
    const glance=ss(.896,.497,q.saveAge);
    w.bx=lerp(w.bx,-.469-.132*look,glance);
    w.bz=lerp(w.bz,d*(.156-.112*look),glance);
    w.ty=lerp(w.ty,-d*(.247-.067*look),glance);
    w.hy=lerp(w.hy,-d*(.911-.297*look),glance);
    w.hx=lerp(w.hx,.513+.128*look,glance);
    w['k'+key]=lerp(w['k'+key],-.781,glance);
 }
 const blend=(name,b)=>{w[name]=lerp(w[name],b,reach);};
 blend('bx',-.214-.036*lift);blend('bz',d*.09);
 blend('ty',-.148*d);blend('hy',-d*(.495+.219*lift));
 blend('hx',.26+.153*lift+.148*surprise);
 blend('a'+key+'x',1.342+.244*lift);
 blend('a'+key+'z',d*(.742+.157*lift));
 blend('e'+key,.868-.169*lift);
 blend('l'+key+'x',-.744);
 blend('k'+key,-.818);
}
// On a hand-off the beak can be ten metres farther away than the
// glove. Move along the line in screen space to keep the trip readable.
function sparkPass(from,to,u,lens){
 const m=lens.matrixWorldInverse.elements;
 const depth=p=>Math.max(.08,-(m[2]*p.x+m[6]*p.y+m[10]*p.z+m[14]));
 const z=depth(from);
 return u*z/lerp(depth(to),z,u);
}
// Two strokes of gold leaf peel off the letter. Keep the six mail
// stars on their own paths, each timed from the actual catch.
function sparkOrbit(e,age,silver,side){
 const {ink,light}=e,f=age/.58,k=1-(1-f)**3;
 const energy=1-f*f,scale=silver?1.147:.66;
 const radius=(.061+.193*k)*scale,turn=side*(1.26-1.728*f);
 const tint=silver?0xbaffff:0xffea7b,lamp=silver?0x79edff:0xffac23;
 light.dot(0,-.018,-.217,scale*(.66+.37*f),0xffb334,energy*.48);
 for(let i=0;i<2;i++){
    const phase=turn+i*Math.PI;
    ink.trail((u,p)=>{
       const a=phase+u*side*2.417;
       const r=radius*(1+.041*Math.sin(a*3+f*4.63));
       p.x=Math.cos(a)*r;
       p.y=Math.sin(a)*r-.018;
       p.z=r*(.19+.227*Math.cos(a)*Math.sin(a-.91));
       if(!u){
          const h=.037*scale*energy*(1+.27*Math.cos(f*4.7+i*2.6));
          ink.star(p.x,p.y,p.z,h*.169,h,0xfffadd,energy,a*.387);
          light.dot(p.x,p.y,p.z,h*6.87,lamp,.718*energy);
       }
    },36,.0032*scale*energy,tint,energy);
 }
 for(let i=0;i<6;i++){
    const a=i*TAU/6+side*(.19-.879*k);
    const r=radius*(.843+.39*Math.sin(a*2+f*4.7));
    const h=scale*(.008+.013*Math.sin(i*7.42+f*5.144)**4)*energy;
    const x=Math.cos(a)*r,y=Math.sin(a)*r-.018;
    ink.star(x,y,r*.264,h*.209,h,0xfff7af,energy,i+.65*f);
    light.dot(x,y,r*.264,h*6.27,lamp,.467*energy);
 }
}
function sparkCup(r,q,s,stage){
 const {t,touch,reach}=sparkCupAge(q);
 if(!reach){crewHillGaze(r,stage.hawk.body.getWorldPosition(crewV()),1);return;}
 const {j}=r,d=q.side,p=r.plunge||(r.plunge=plungeRig(r));
 const palm=p.j['palm'+d],hand=j['hand'+d],elbow=j['fore'+d];
 p.mesh.visible=true;
 p.j.breath.scale.setScalar(.0001);
 p.j['palm'+(-d)].scale.setScalar(.0001);
 palm.scale.setScalar(.481);
 const back=elbow.position.clone().sub(hand.position).normalize();
 const anchor=hand.position.clone().addScaledVector(back,.059);
 palm.quaternion.setFromEuler(new THREE.Euler(-1.41+.14*ss(.621,1.072,t),-.994*d,.047*d,'YXZ'));
 palm.rotateY(d*(Math.PI-.292));
 palm.position.set(.078*d,-.122,.012).multiplyScalar(-.481).applyQuaternion(palm.quaternion).add(anchor);
 packetFingers(p,d,crewV(),t,1,.13+.463*ss(.446,.971,t));
 hand.scale.setScalar(.0001);
 const {bird,wings}=s;
 const pass=q.save<0&&t<.534;
 const seat=palm.localToWorld(crewV(.067*d,.128,-.197));
 const settle=ss(.183,.427,t);
 seat.y+=.176*(1-settle)+.004*Math.cos(t*17);
 if(pass)bird.position.copy(sparkBeak(stage.hawk));
 const handoff=pass?sparkPass(bird.position,seat,touch,camera):touch;
 bird.position.lerp(seat,handoff);
 const arc=Math.sin(touch*Math.PI);
 bird.position.y+=(pass?-.128:.293)*arc;
 const angle=new THREE.Quaternion().setFromEuler(new THREE.Euler(-.036-.132*Math.cos(t*9),
    P.yaw+d*(2.269-.603*ss(.66,.963,t)),.044*d,'YXZ'));
 bird.quaternion.slerp(angle,touch);
 bird.scale.setScalar(lerp(bird.scale.x,.29+.052*(1-settle),handoff));
 const flap=.353+.511*Math.sin(t*18.62)+.43*settle;
 for(let i=0;i<2;i++)wings[i].rotation.z=lerp(wings[i].rotation.z,(2*i-1)*flap,touch);
 s.halo.material.opacity=lerp(s.halo.material.opacity,.064,touch);
 const glow=stage.flare;
 // Keep the glow centred on the bird, but move the luminous card
 // behind the glove along the view ray. Compensate for perspective
 // so the halo holds its size while the fingertips cover the light.
 const bias=.231*touch/Math.max(.24,bird.position.distanceTo(camera.position));
 glow.position.copy(bird.position).lerp(camera.position,-bias);
 glow.scale.setScalar(lerp(glow.scale.x,.986,handoff)*(1+bias));
 glow.material.opacity=lerp(glow.material.opacity,.622,touch);
 if(t>.346&&t<.926){
    const e=crescentMount(bird,true);
    sparkOrbit(e,t-.346,q.save===2,d);
    crescentFinish(e);
 }
 sparkNest(stage.hawk,q,bird.position);
 const blink=ss(.066,.009,Math.abs(t-.495));
 for(const side of [-1,1]){
    j['eye'+side].scale.y=1-blink*.933;
    j['brow'+side].position.y=.033+.009*ss(.963,.351,t);
 }
 j.mouth.scale.y=1.481-.762*ss(.63,1.174,t);
 const eye=bird.position.clone().lerp(stage.hawk.body.getWorldPosition(crewV()),ss(.76,1.213,t));
 crewHillGaze(r,eye,1);
}
