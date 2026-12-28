/* Follow the flying body. A drag, stick or arrow key releases the
   chase lens, and the lens eases home after the player lets go. */
function roamSize(r){
 if(r.leg===3)return ss(.42,7.817,P.y-moraBerth(moraPorts()[r.port]).y);
 return 1-.431*r.low;
}
function roamFrame(r,dt){
 if(r.nacre)return nacreFrame(r,r.nacre);
 CAM.bearing=null;CAM.idle+=dt;
 const tall=ss(1.41,.498,camera.aspect),beat=nightLift(r);
 const open=ss(0,182,r.tick),wide=roamSize(r)*open,speed=ss(12,37,P.speed);
 const away=ss(.67,1.31,CAM.idle);
 const land=r.leg===3,up=r.leg===1;
 const height=land?P.y-moraBerth(moraPorts()[r.port]).y:0;
 let target=land?lerp(-.208,-.874,ss(1,26,height)):up?-.38:r.leg===2?-.384:-.219+r.tilt*.36;
 const follow=CALM?12:7.84;
 let survey=0;
 let wanted=P.yaw+(CALM?0:r.turn*.013+ss(0,1,r.low)*.041);
 if(moraWatching(r)&&r.leg!==1){
    const pivot=moraCircle(r.watch),d=horiz(P,pivot);
    const arc=ss(82,31,d);
    if(CALM){
       // An anchored horizon leaves the camera in the player's hands.
       if(r.leg===4)wanted=CAM.yaw;
    }else{
       const inward=Math.atan2(P.x-pivot.x,P.z-pivot.z);
       survey=arc*away;
       wanted+=angDiff(inward,wanted)*arc*(.336+.183*tall);
    }
    const h=quireFloor(r.watch.x,r.watch.z);
    target=lerp(target,-clamp(Math.atan2(P.y-h,29)+.093,.634,1.23),arc);
 }
 const step=dt>.23?1:1-Math.exp(-follow*dt);
 CAM.yaw+=angDiff(wanted,CAM.yaw)*step*away;
 CAM.pitch=lerp(CAM.pitch,target,step*away*.637);
 const distance=6.662+wide*(8.962+tall*8.18)+speed*1.28+survey*(7.238+6.111*tall);
 const yaw=CAM.yaw,pitch=CAM.pitch;
 const forward=distance*Math.cos(pitch);
 const eye={x:P.x+Math.sin(yaw)*forward,z:P.z+Math.cos(yaw)*forward,
    y:P.y+1.633-Math.sin(pitch)*distance};
 const aim={x:P.x,y:P.y+1.235,z:P.z};
 const clear=quireCast(aim,eye,.365);
 const k=clear<1?Math.max(.054,clear-.027):1;
 CAM.dist=distance*k;
 CAM.tx=P.x;CAM.ty=aim.y;CAM.tz=P.z;
 camera.position.set(lerp(aim.x,eye.x,k),lerp(aim.y,eye.y,k),lerp(aim.z,eye.z,k));
 const lean=away*wide,side=survey*(4.169-.794*tall)*k;
 camera.lookAt(P.x-3.394*lean*Math.sin(yaw)+side*Math.cos(yaw),aim.y+lean*(.21+Math.sin(pitch)*1.2),P.z-3.394*lean*Math.cos(yaw)-side*Math.sin(yaw));
 if(!CALM)camera.rotateZ(-r.turn*.0084);
 const fov=59+wide*(7.831+tall*12.672)+(CALM?0:3.893*beat+speed*2.31);
 if(Math.abs(fov-camera.fov)>.01){camera.fov=fov;camera.updateProjectionMatrix();}
}

// Gold threads drift off the outer bones. A deliberate stroke sends
// two waves outwards in the plane of the wings.
function roamInk(a,r,m){
 const {lines,shine}=a,c=moraInk;
 const speed=ss(7,33,P.speed),pearl=moraPearl(r);
 const lift=nightLift(r),wave=r.beat<0?1:sat((r.tick-r.beat)/103);
 const u=moraFlourish(wave)*ss(0,111,r.tick);
 const s=Math.sin(P.yaw),k=Math.cos(P.yaw),age=r.tick/120;
 if(!CALM&&m.actor.visible){
    for(const wing of m.wings)if(wing.fore){
       const tip=wing.bones[2].localToWorld(new THREE.Vector3(wing.d*4.116,2.263,-.59));
       const col=pearl>.07||lift>.23?c.glass:c.honey;
       if(pearl>.003)nacreWake(lines,shine,tip,r,pearl,wing.d);
       shine.dot(tip.x,tip.y,tip.z,3.179+lift*2.317,col,(.364+lift*.49)*speed);
       let prev;
       for(let i=0;i<23;i++){
          const t=i*.018,bend=r.turn*t*t*.873;
          const x=tip.x-P.vx*t+k*bend,y=tip.y-P.vy*t+.76*t*Math.sin(age*6-t*11),z=tip.z-P.vz*t-s*bend;
          const width=.043*(1-.04*i);
          if(prev)lines.line(...prev,x,y,z,width,width,col,speed*.831*(1-i/23));
          if(i%4===2)lines.star(x,y,z,.054,.24,c.light,speed*.77,age,2);
          prev=[x,y,z];
       }
    }
    if(u>.012)for(const d of [-1,1]){
       const x=P.x+5*k*d+1.1*s,z=P.z-5*s*d+1.1*k;
       const flare=(i,v=i/21)=>{
          const w=(2.717+(5.792+3*wave)*wave)*Math.sin(v*Math.PI)*d;
          const trailing=6.817*(v-.5)+3.31*wave;
          return [x+k*w+s*trailing,P.y-2.84-4.117*wave+2.41*v,z-s*w+k*trailing];
       };
       for(let i=1;i<=21;i++)lines.line(...flare(i-1),...flare(i),.042*u,.109*u,c.glass,u*.74);
    }
 }
 if(r.nacre||nacreOpen())return;
 const mark=r.leg?moraWatching(r)&&r.watch:moraMarked();
 if(mark){roamCross(a,mark,r);return;}
 if(!r.leg)return;
 const w=moraBerth(moraPorts()[r.port]),d=horiz(P,w);
 const dim=ss(6.5,22,P.y-w.y)*ss(360,246,d);
 const t=CALM?0:age;
 for(let j=0;j<4;j++){
    const zeta=.63*t+j*TAU/4;
    const band=i=>[w.x+5.78*Math.sin(zeta+i/8),w.y+.431,w.z+5.78*Math.cos(zeta+i/8)];
    for(let i=0;i<10;i++)lines.line(...band(i),...band(i+1),.202,.142,c.glass,dim);
 }
 lines.line(w.x,w.y+.28,w.z,w.x,w.y+29,w.z,.716,.202,c.honey,dim*.94,.017);
 shine.dot(w.x,w.y+1.963,w.z,11.17,c.honey,dim);
}

// Carry the red cross from the map onto the roof or water below it.
// The little air-mail pennant is still visible from the crossing.
function roamCross(a,q,r){
 const {lines,shine}=a,c=moraInk;
 const x=q.x,z=q.z,y=Math.max(quireFloor(x,z),waterAt(x,z))+.63;
 const t=CALM?0:r.tick/120;
 const u=ss(32,222,distanceTo(lines.eye,{x,y,z})),k=1+u*1.957;
 const size=1.672*k,height=(8.19+u*24.3)*ss(0,44,r.tick);
 const fade=ss(1.1,6.9,distanceTo(lines.eye,{x,y,z}));
 if(!fade)return;
 for(const sign of [-1,1]){
    for(const [w,col,h] of [[.711,c.snow,0],[.383,c.rose,.089]]){
       lines.line(x-size,y+h,z-size*sign,x+size,y+h,z+size*sign,w*k,w*k,col,.961*fade);
    }
 }
 lines.line(x,y,z,x,y+height,z,.167*k,.124*k,c.honey,fade);
 shine.dot(x,y+height,z,3.29*k,c.honey,fade*.764);
 const s=Math.sin(CAM.yaw),b=Math.cos(CAM.yaw);
 for(let i=0;i<14;i++){
    const a=i/14,l=(i+1)/14;
    const point=v=>{
       const h=Math.sin(t*3.162-v*5.7)*v;
       const back=Math.sin(t*3.116-v*4.41)*v;
       return [x+k*(v*3.57*b+back*s),y+height+k*(-.731+h*.458),z+k*(-v*3.57*s+back*b)];
    };
    lines.line(...point(a),...point(l),k*1.572*(1-a),k*1.572*(1-l),i<2||i>11?c.snow:c.rose,fade);
 }
 for(let j=0;j<4;j++){
    const b=TAU*j/4+t*.23;
    const point=i=>[x+4.62*k*Math.sin(b+i/9),y+.095,z+4.62*k*Math.cos(b+i/9)];
    for(let i=0;i<8;i++)lines.line(...point(i),...point(i+1),.158*k,.15*k,c.light,fade*.94);
 }
}
