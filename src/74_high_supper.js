/* The house faces west, so the last turn brings the windows up
   directly in front of the rider. */
function makeSupperPrint(sky){
 const sceneRoot=branch(sky.root);
 const {garden,roof,house}=supperLand;
 model(garden,{crease:.174,extra:supperBounce},sceneRoot);
 model(house,{crease:.141},sceneRoot);
 const outside=branch(sceneRoot);
 model(roof,{crease:.137},outside);
 const pivot=branch(sceneRoot,supper.x,supper.y,supper.z);
 pivot.rotation.y=-Math.PI/2;
 const front=branch(outside,supper.x,supper.y,supper.z);
 front.rotation.y=-Math.PI/2;
 supperGarden(pivot);
 const room=supperInside(pivot),guests=[0,2].map(i=>supperGuest(room,i));
 return {sceneRoot,outside,pivot,room,guests,...supperFront(front)};
}
function drawNightMail(a,sky){
 const on=supperOpen()&&!!supperLand;
 if(sky.house)sky.house.sceneRoot.visible=on;
 if(!on)return;
 const place=sky.house??=makeSupperPrint(sky);
 place.outside.visible=!inSupper()||supperExterior();
 const h=trip.high,home=h?.here===4;
 const open=supperBook().open;
 const u=open&&home&&h.notice>209?ss(311,211,h.notice):+open;
 place.door.rotation.y=1.467*u;
 for(let j=0;j<3;j++){
    const strike=home&&h.knock===j+1?((j===2?118:456)-h.wait):home&&open?311-h.notice:0;
    place.bells[j].rotation.z=CALM?0:.847*Math.sin(strike*.171)*Math.exp(-strike*.029);
 }
 const r=moraMounted();
 if(r){
    const m=sky.night??=makeMora(sky.root);
    nightMoth(m,r);
    if(freeMora())roamInk(a,r,m);else nightTrackInk(a,r);
 }else if(distanceTo(P,supper)<53&&open){
    for(const guest of place.guests)supperTalk(guest,h);
    supperMora(sky.night??=makeMora(sky.root));
 }
 nightLanterns(a,r);
 supperLift(a,place,h);
 supperLights(a,h);
}
function nightLanterns(a,r){
 const {lines,shine}=a,c=moraInk;
 if(!supperBook().home)return;
 for(const lamp of nightLamps){
    const lit=supperBook().post&1<<lamp.i;
    const active=r?.back&&r.tick>=lamp.begin-269&&r.tick<=lamp.end+217;
    if(!active&&!lit)continue;
    const t=r?.back?r.tick:CALM?0:clock*120;
    const p=nightLamp(lamp,t),u=active?1:ss(192,44,distanceTo(p,lines.eye));
    if(!u)continue;
    const target=active&&nightAim(r)===lamp;
    const ready=target?nightReady(r,lamp):active&&nightLit(lamp,t);
    const color=lit?c.honey:lamp.col,light=ready||lit&&!target?c.light:c.peony;
    const size=active?1.17:.64;
    const high=p.y+2.26*size,low=p.y-2.436*size;
    for(let j=0;j<10;j++){
       const at=i=>[p.x+Math.sin(i*TAU/10)*2.41*size,p.y+.213,p.z+Math.cos(i*TAU/10)*2.41*size];
       const x=at(j),y=at(j+1);
       lines.line(...x,...y,.422,.423,light,u);
       lines.line(...x,p.x,high,p.z,.468,.083,color,.915*u);
       lines.line(...x,p.x,low,p.z,.359,.048,light,.71*u);
    }
    lines.star(p.x,p.y,p.z,.327,1.764,light,u,t*.009,3);
    shine.dot(p.x,p.y,p.z,size*11.4,color,.857*u);
    if(target||active&&r.flash&&r.last===lamp.i)nightShutter(a,r,lamp,p,ready,target);
    if(lit){
       const y=groundAt(lamp.x,lamp.z);
       lines.line(p.x,low,p.z,lamp.x,y,lamp.z,.212,.071,color,u*.814,.169*u);
       shine.dot(lamp.x,y+1.79,lamp.z,8.67,color,.726*u);
    }
 }
}

// The shutters are two brass vanes. Once a draw begins the forecast
// advances to the instant the shot would reach the lantern.
function nightShutter(a,r,lamp,p,ready,target){
 const {lines,shine}=a,c=moraInk;
 const dx=lines.eye.x-p.x,dy=lines.eye.y-p.y,dz=lines.eye.z-p.z;
 const h=Math.hypot(dx,dz)||1,d=Math.hypot(h,dy),x=dz/h,z=-dx/h;
 const size=clamp(.054*d,3.131,8.32);
 const hit=!target&&r.sent&1<<lamp.i;
 const fade=target?1:ss(hit?61:17,hit?152:85,r.flash);
 if(fade<=0)return;
 const col=hit?c.honey:!target?c.peony:ready?c.glass:c.honey;
 const radius=size*(hit&&!CALM?1+1.434*(1-fade):1);
 const ring=(u,v)=>[p.x+radius*(x*u+z*v*dy/d),p.y+radius*v*h/d,p.z+radius*(z*u-x*v*dy/d)];
 const polar=(t,k)=>ring(k*Math.sin(t),k*Math.cos(t));
 const w=.027*size;
 for(let j=0;j<4;j++){
    const t=j*TAU/4;
    for(let i=0;i<10;i++){
       const u=t+(i-5)*.124;
       const l=polar(u,1),b=polar(u+.123,1);
       lines.line(...l,...b,w*2.74,w*2.74,c.abyss,.678*fade);
       lines.line(...l,...b,w,w,col,.99*fade);
    }
    const b=polar(t,ready?1.207:1.433),l=polar(t,.811);
    lines.line(...b,...l,.012,w*2.69,c.light,fade);
 }
 if(hit){
    shine.dot(p.x,p.y,p.z,radius*4.8,c.honey,fade);
    return;
 }
 for(const s of [-1,1]){
    const spread=ready?.685:.116;
    const l=ring(-.62,s*spread),b=ring(.62,s*spread);
    lines.line(...l,...b,w*1.711,w*1.711,c.abyss,.737*fade);
    lines.line(...l,...b,w,w,ready?c.frost:c.peony,fade);
 }
}
