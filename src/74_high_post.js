/* The small gilded kites turn above the playable landings. The eye of
   each one is the actual point the Bow of Hours intercepts. */
function highKite(root,w){
 const s=new Sheet(false),c=highInk;
 const needle=(x,y,z)=>[x,y,z];
 for(const d of [-1,1]){
    const nose=needle(0,2.02,0),elbow=needle(d*1.243,.19,0),tail=needle(0,-1.59,0);
    const keel=needle(0,.12,.64);
    s.tri(keel,elbow,nose,d>0?c.snow:w.light).tri(keel,tail,elbow,d>0?w.shade:c.sun);
    s.tri(elbow,[0,.163,-.618],nose,d<0?w.light:c.snow).tri(elbow,tail,[0,.163,-.618],d<0?c.sun:w.shade);
    spar(s,nose,elbow,.044,c.sun,c.gilt);spar(s,elbow,tail,.044,c.straw,c.gilt);
    for(let j=0;j<3;j++){
       const h=.35-.31*j,u=(j===0?2.821:j===1?2.374:2.175)*d;
       vane(s,[d*.561,h,0],[u,h+1.03-.342*j,-.659],.469,.289,j%2?w.light:w.shade,c.sun,c.cream);
    }
 }
 jewel(s,0,.159,.64,.334,.347,.231,c.sun,c.straw,6);
 jewel(s,0,.159,-.62,.334,.347,.231,c.straw,c.sun,6);
 const mesh=model(s,{crease:.083},root);mesh.castShadow=false;
 mesh.position.y=highDock(w).y-w.y;
 return mesh;
}
function makeHighPrint(parent){
 const root=branch(parent);
 const harbours=highStops.map(w=>{
    const g=branch(root,w.x,w.y,w.z);
    const base=model(highLand.worlds[w.i],{crease:.119},g);
    base.position.set(-w.x,-w.y,-w.z);
    const s=new Sheet(false),bells=[];
    highCompass(s,w);
    for(const h of highHouses[w.i]){
       const {x,z,yaw,k}=h;
       s.at(x,0,z,yaw);
       if(!w.i){
          highCounter(s);
          const place=(a,b,d,twist=0,p=0)=>s.at(x+Math.cos(yaw)*a+Math.sin(yaw)*d,b,
             z-Math.sin(yaw)*a+Math.cos(yaw)*d,yaw+twist,p);
          highClock(place(0,5.46,1.838,0,Math.PI*.5));
          for(let j=0;j<7;j++)clockEnvelope(place(-1.78,1.29+.076*j,2.432,.282*Math.sin(j*1.47),-Math.PI*.5),.621);
          clockEnvelope(place(1.723,1.734,2.331,-.193,-.412),.937);
          clockEnvelope(place(0,7.832,0),2.047);
          place(0,0,0);
          for(let d of [-1,1])for(let j=0;j<3;j++){
             vane(s,[d*.974,7.32+.23*j,0],[d*(4.22+.49*j),7.94+.824*j,-.74],.773,.314,
                highInk.melon,highInk.sun,highInk.straw);
          }
       }else if(w.i===1)highPeach(s,k);
       else if(w.i===2)highSails(s,k);
       else{
          highChapel(s,k);
          const b=new Sheet(false);
          highChime(b,k);
          const bell=model(b,{crease:.113},g);bell.position.set(x,9.584*k,z);
          bell.rotation.order='YXZ';bell.rotation.y=yaw;
          bells.push(bell);
       }
    }
    model(s,{crease:.081},g);
    const kite=highKite(g,w);
    return {g,w,bells,kite};
 });
 return {root,harbours};
}
function drawHighLand(a,target){
 const show=highLand&&highOpen();
 if(a.sky)a.sky.root.visible=!!show;
 if(!show)return;
 const sky=a.sky??=makeHighPrint(a.root);
 const t=CALM?0:clock;
 const {lines,shine}=a,c=orielInk;
 drawDawn(a,sky,trip.high?.game);
 drawQuay(a,sky,trip.high?.game);
 drawBelfry(a,trip.high?.game);
 drawMora(a,sky,trip.high?.game);
 drawNightMail(a,sky);
 drawNacre(sky);
 for(const {g,w,kite,bells} of sky.harbours){
    const q=highDock(w),d=distanceTo(q,lines.eye),f=target===w.target;
    const selected=trip.focus===w.id,glint=f?1.64:selected?1.21:1;
    const k=t*1.451+w.i;
    kite.rotation.set(.11*Math.sin(k),.357+k*.42,.112*Math.sin(k*.864));
    const pass=moraMounted()?ss(13.41,24.31,distanceTo(q,P)):1;
    kite.scale.setScalar(glint*ss(3.47,8.12,d)*pass);
    kite.visible=pass>.001&&d>3.47&&trip.high?.game?.kind!==w.i;
    for(let j=0;j<bells.length;j++)bells[j].rotation.z=highChimeAngle(w,j,trip.high?.game,k);
    if(kite.visible){
       const fade=ss(3.47,11.36,d)*pass;
       shine.dot(q.x,q.y,q.z,glint*9.412,f?c.foam:w.light,.31*fade);
       shine.dot(q.x,q.y,q.z,glint*4.2,c.ice,.42*fade);
       for(let j=0;j<2;j++){
          let p=[q.x,q.y-1.413*glint,q.z];
          for(let i=0;i<9;i++){
             const l=(j*2-1)*(i+1)*.228,theta=k*1.686+i*.436;
             const v=[q.x+l*Math.cos(theta),q.y-1.413*glint-(i+1)*.386,q.z+l*Math.sin(theta)];
             lines.line(...p,...v,.184,.158,j?c.gold:w.light,fade*(1-i*.088));p=v;
          }
       }
    }
    if(d>118)continue;
    for(let j=0;j<8;j++){
       const l=TAU*(j+.5)/8,x=w.x+Math.sin(l)*(w.r-.669),z=w.z+Math.cos(l)*(w.r-.669);
       shine.dot(x,w.y+.86,z,2.431,c.gold,.527);
    }
    for(let j=0;j<22;j++){
       const angle=j*2.39+k*.084,v=(t*.139+.61803*j)%1;
       const rad=(1-(j%5)*.101)*w.r,x=w.x+Math.sin(angle)*rad,z=w.z+Math.cos(angle)*rad;
       const y=w.y+.19+v*(5+j%5);
       lines.star(x,y,z,.039,.08+(j%4)*.057,j%2?c.white:w.light,.81*ss(1,.749,v),angle+k,2);
    }
 }
}

function highCounterCat(){
 const h=highHouses[0][0],s=Math.sin(h.yaw),c=Math.cos(h.yaw);
 const x=highPost.x+h.x+2.426*s,z=highPost.z+h.z+2.426*c;
 const ground=highPost.y+1.241,a=trip.high?.reading;
 const t=CALM?0:clock;
 const yaw=h.yaw+clamp(angDiff(Math.atan2(P.x-x,P.z-z),h.yaw),-.691,.691);
 return {x,z,ground,y:ground+.027,t,phase:t,yaw,air:0,run:0,scale:1.166,
    joy:a===0?.91:a===1?0:.161,trill:CALM?0:ss(11,5,horiz(P,{x,z}))*Math.max(0,Math.sin(t*1.143))**13,
    crouch:a===1?.59:0,look:a===2?.437:.061};
}
function highFrame(dt){
 if(trip.high?.here===4)supperFrame(dt);
 const h=trip.high;
 const tower=mode==='play'&&h?.game?.kind===3;
 if(tower||CAM.tower)belfryFrame(tower,dt);
 const orchard=mode==='play'&&!CALM&&h?.game?.kind===1;
 if(orchard||CAM.orchard){
    const a=dawnTree(),own=orchard&&Math.abs(angDiff(CAM.yaw,a.yaw))<.57&&CAM.idle>.14;
    const u=CAM.orchard=damp(CAM.orchard||0,own?1:0,4.5,dt);
    if(!own&&u<.001)CAM.orchard=0;
    if(u>.001&&!CALM&&mode==='play'){
       const k=u*Math.min(1,camera.aspect/.982);
       const p=camera.position,c=Math.cos(CAM.yaw),s=Math.sin(CAM.yaw);
       const target=camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(CAM.dist+7.32).add(p);
       const extra=2.684*ss(.974,.411,camera.aspect)*u;
       p.x+=c*2.326*k+s*extra;p.z+=c*extra-s*2.326*k;p.y+=u*.946;
       target.x+=c*k*.257;target.z-=s*k*.257;
       target.y+=u*.501;
       camera.lookAt(target);
    }
 }
 const close=mode==='play'&&h?.here===0&&highRead(h)&&!CALM&&CAM.idle>.368&&!CAM.bearing;
 if(!close&&!CAM.postShot)return;
 const shot=CAM.postShot??={k:0,camera:new THREE.Vector3(),target:new THREE.Vector3()};
 if(close){
    const cat=highCounterCat(),a=highHouses[0][0].yaw,t=h.reading;
    const s=Math.sin(a),c=Math.cos(a),d=(t===2?4.673:3.602)/Math.min(1,camera.aspect/.872);
    const shift=t===2?1.837:-.829;
    const look=t===2?.912:0;
    const q=shot.k>.018?1-Math.exp(-dt*3.41):1;
    shot.camera.lerp(new THREE.Vector3(cat.x+s*d+shift*c,cat.y+(t===2?1.877:.969),cat.z+c*d-shift*s),q);
    shot.target.lerp(new THREE.Vector3(cat.x+look*c,cat.y+.687,cat.z-look*s),q);
 }
 shot.k=damp(shot.k,close?1:0,5.792,dt);
 if(!close&&(shot.k<.007||mode!=='play'||CALM||!highOpen())){CAM.postShot=null;return;}
 const k=ss(0,1,shot.k),position=camera.position;
 const at=camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(Math.max(CAM.dist,2)).add(position);
 at.lerp(shot.target,k);position.lerp(shot.camera,k);
 camera.lookAt(at);
}
