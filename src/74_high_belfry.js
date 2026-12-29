/* A brass minute hand removed from the face of the Last Belfry.
   Fasten the hilt to the existing glove so it follows both the throw
   and the landing pose, even half way through a direction change. */
let bellSteel=null;
function makeMinuteHand(){
 const root=branch(TK.root),s=new Sheet(false),c=orielInk;
 s.at(0,0,0,0,Math.PI*.5);
 s.ring(8,.069,-.247,.061,.264,c.night,c.umber);
 for(let i=0;i<6;i++)s.ring(8,.071,-.221+i*.08,.071,-.191+i*.08,c.honey,c.copper);
 jewel(s,0,.339,0,.133,.17,.139,c.light,c.honey,6);
 s.at(0,0,0);
 for(const d of [-1,1]){
    const tip=[.046,.021,-2.067],point=[d*.276,.032,-1.219];
    const base=[d*.142,.018,-.637],edge=[d*.114,.026,-1.129];
    const spine=[.038,.106,-1.462],end=[.033,.064,-.36];
    s.tri(end,base,edge,c.lapis).tri(edge,spine,end,c.teal);
    s.tri(spine,edge,point,c.gold).tri(point,spine,tip,c.foam);
    s.tri(edge,point,[d*.308,.018,-.961],c.honey);
    s.tri(base,end,[d*.562,.039,-.119],c.copper);
    s.tri([d*.562,.039,-.119],end,[d*.257,.087,-.074],c.honey);
    s.tri([d*.562,.039,-.119],[d*.257,.087,-.074],[d*.67,.066,.024],c.light);
    spar(s,edge,base,.021,c.light);spar(s,tip,point,.026,c.ice,c.gold);
 }
 s.at(0,.068,-.404);
 formHoop(s,12,.258,0,.041,.086,c.gold,c.honey);
 jewel(s,0,.082,0,.136,.126,.138,c.sea,c.foam,7);
 const mesh=model(s,{crease:.1},root);
 mesh.castShadow=false;
 return {root,trail:ribbonTrail(scene,24,c.gold),mesh};
}
function minuteGrip(){
 const air=nacreFight();
 if(air&&(air.guard||air.state==='back'&&air.age<49)){
    const u=air.guard?.816+.184*air.guard/nacreMoves.hook.window:.816*(1-air.age/49);
    const weight=ss(0,.21,u)*ss(1,.883,u);
    return {u,weight,angle:1.714-3.352*ss(.15,.781,u),high:true,air:true};
 }
 const g=trip.high?.game;
 if(!g||g.kind!==3&&g.kind!==0||P.carry||P.state==='glide')return null;
 if(g.kind===0&&(!['battle','open'].includes(g.state)||trip.road&&(trip.road.held||trip.road.kick>0)))return null;
 // On a parry that exposes the knot the active swing is already over.
 // Follow through with the same hand during the first frames of the fall.
 if(g.kind===0&&g.state==='open'&&g.last===8&&!g.cut&&g.age<34){
    const v=ss(34,1,g.age);
    return {u:.51+.49*(1-v),weight:v,angle:-1.073-.65*v,high:true};
 }
 const u=g.cut/57;
 const weight=ss(0,.178,u)*ss(1,.563,u);
 const angle=1.525-3.283*ss(.021,.571,u);
 return {u,weight,angle,high:g.kind===0||highKnocks[g.next].high};
}
function minutePose(w,a){
 const {weight,angle}=a;
 w.ty+=weight*angle*.416;
 w.tx+=.093*weight;
 w.aRz=.318+.4*weight*angle;w.aRx=.79+1.192*weight;
 w.aLx=.291-.748*weight;w.aLz=-.47-.541*weight;
 w.eR=.641-.578*weight;
 w.by-=.112*weight;w.hx+=.104*weight;w.hy-=weight*angle*.261;
}
function drawMinuteHand(){
 const a=['play','pause','photo'].includes(mode)&&!islandCompany&&minuteGrip();
 if(!a){
    if(bellSteel){bellSteel.root.visible=false;bellSteel.trail.clear();}
    return;
 }
 const gear=bellSteel??=makeMinuteHand();
 gear.root.visible=true;
 const k=a.weight;
 inHand(gear,TK,lerp(.766,a.angle,k),lerp(-.36,.512-a.u*.74,k),.184+k*.57);
 gear.root.scale.setScalar(a.air?1.16+k*1.079:.739+k*.69);
 gear.trail.sample(gear.root,clock,!CALM&&a.u>.039&&a.u<.62,0x9fffe3);
}
function highChimeAngle(w,j,g,t){
 if(w!==highBelfry()||g?.kind!==3)return .238*Math.cos(t+j*.54);
 const a=belfryWave(g);
 if(a.q.bell!==j)return .092*Math.sin(t*1.2+j*.376);
 if(CALM)return -.327;
 const pull=ss(2,a.q.wind-2,g.age);
 let angle=-.743*pull;
 if(g.age>a.q.wind-9){
    const k=(g.age-a.q.wind+9)/120;
    angle=-.768*Math.exp(-k*1.726)*Math.cos(k*10.91);
 }
 if(g.wait&&g.passed){
    const h=(g.tick-g.returning.tick)/120;
    angle+=.436*Math.sin(h*16.37)*Math.exp(-h*1.703);
 }
 return angle;
}
function drawBelfry(a,g){
 if(g?.kind!==3)return;
 const {lines,shine}=a,c=orielInk,fire=belfryWave(g),q=fire.q;
 const post=fire.start,w=highBelfry(),k=fire.h.k;
 const bright=q.high?c.foam:c.gold,col=q.high?c.teal:c.red;
 const end=[post.x,w.y+7.648*k,post.z],angle=fire.yaw;
 const t=CALM?0:g.tick/120;
 const warm=ss(0,q.wind,g.age);
 const focus=g.wait?ss(0,29,g.wait):1;
 shine.dot(...end,5.43*k,bright,.47*focus);
 for(let j=0;j<8;j++){
    const h=TAU*j/8+4.24*t;
    const x=post.x+2.16*k*Math.cos(h),y=end[1]+(1.697+.26*warm)*k*Math.sin(h);
    lines.star(x,y,end[2]+k*1.329,.104*k,.341*k,bright,focus,h,3);
 }
 const point=(a,r,y)=>[post.x+Math.sin(a)*r,y,post.z+Math.cos(a)*r];
 const ink=(x,z)=>ss(w.r+.13,w.r-1,Math.hypot(x-w.x,z-w.z));
 const floor=w.y+.043;
 if(!g.wait&&fire.r>.045){
    // One low, saw-toothed sheet to jump. Two raised lines joined
    // with diamonds to parry. Shape and height repeat the HUD cue.
    const n=86,r=fire.r;
    for(let i=0;i<n;i++){
       const a=TAU*i/n,b=TAU*(i+1)/n;
       const A=point(a,r,post.y),B=point(b,r,post.y);
       const e=ink(A[0],A[2]),f=ink(B[0],B[2]);
       if(!e&&!f)continue;
       lines.line(...A,...B,.235,.235,col,e,f);
       lines.line(...A,...B,.079,.079,bright,e,f);
       lines.line(...point(a,r,floor),...point(b,r,floor),.054,.054,col,.72*e,.72*f);
       const y=post.y+(q.high?.367:.32);
       if(q.high){
          lines.line(...point(a,r,y),...point(b,r,y),.051,.051,c.ice,e,f);
          if(!(i%2))lines.star(A[0],post.y+.16,A[2],.121,.342,bright,e,.785,2);
       }else{
          const v=point((a+b)*.5,r+.08,y);
          lines.line(...A,...v,.073,.036,c.honey,e,f);
          lines.line(...v,...B,.037,.073,c.honey,e,f);
       }
       if(i%4===0)shine.dot(...A,1.84,bright,.33*e);
    }
 }else if(!g.wait){
    for(let i=0;i<3;i++){
       const h=angle+(i-1)*.319;
       const p=point(h,fire.dist,floor),b=point(h,2.126,floor);
       lines.line(...p,...b,.026,.077,bright,warm*.361,warm*.827);
    }
 }
 if(q.high&&!g.wait&&fire.until<69){
    const k=ss(69,32,fire.until);
    edgeGuard(a,P.x,P.y+1.13,P.z,.894,k*(fire.guard?1:.512),fire.ready&&!fire.guard);
 }
 if(g.wait&&g.returning){
    const v=g.returning;
    edgeBlow(a,v.x,v.y+.12,v.z,(g.tick-v.tick)/120,q.high?.824:.587,
       !g.passed?edgeRose:g.perfect?edgeGold:edgePearl,q.high?.577:-.124,q.high&&g.passed);
 }
 if(g.wait&&g.passed){
    const u=ss(0,39,g.tick-g.returning.tick),v=g.returning;
    const burst=Math.sin(u*Math.PI);
    const x=lerp(v.x,end[0],u),y=lerp(v.y+.21,end[1],u)+2.11*burst,z=lerp(v.z,end[2],u);
    if(!CALM)for(let i=0;i<7;i++){
       const b=t*5+i*TAU/7;
       lines.star(x+.39*Math.cos(b),y+.368*Math.sin(b),z,.124,.431,bright,burst,b,2);
    }
    shine.dot(x,y,z,4.27,bright,.991*focus);
    lines.star(x,y,z,.184,.946,bright,focus,t,3);
 }
 if(fire.ready&&!g.wait||g.cut&&g.cut<=37)for(let j=0;j<26;j++){
    const p=i=>[P.x+Math.sin(TAU*i/26)*1.306,w.y+.07,P.z+Math.cos(TAU*i/26)*1.306];
    lines.line(...p(j),...p(j+1),.049,.049,bright,1);
 }
}

function belfryFrame(active,dt){
 const facing=Math.abs(angDiff(0,CAM.yaw));
 const help=active?ss(.986,.379,facing)*ss(.282,.052,Math.abs(CAM.pitch+.228)):0;
 const u=CAM.tower=CALM?help:damp(CAM.tower||0,help,5.64,dt);
 if(!active&&u<.003)CAM.tower=0;
 if(u<.002||mode!=='play')return;
 const p=camera.position;
 const aim=camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(CAM.dist+5.64).add(p);
 const c=Math.cos(CAM.yaw),s=Math.sin(CAM.yaw),slim=ss(.979,.442,camera.aspect);
 const extra=2.637+slim*5.82;
 p.x+=u*s*extra;
 p.z+=u*c*extra;
 p.y+=u*(1.386+slim*1.83);
 aim.y=lerp(aim.y,highBelfry().y+2.457,u);
 camera.lookAt(aim);
 camera.fov=lerp(camera.fov,68.21+8.43*slim,u);
 camera.updateProjectionMatrix();
}
