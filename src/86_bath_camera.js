function waterAspect(){
 return Math.max(.32,canvas.clientWidth/Math.max(1,canvas.clientHeight));
}
function poseBasin(w,take){
 const {s}=w,{eye,target,fov,roll,fade}=take;
 w.lensState=take;
 s.lens.position.copy(eye);s.lens.lookAt(target.x,target.y,target.z);
 s.lens.rotateZ(roll);
 s.lens.fov=fov;s.u.uFadeBoat.value=fade;s.minnow.root.visible=fade>.012;
 const mark=s.u.uSightRay.value,lock=take.windowPin;
 if(lock){
    const r=Math.max(.01,distanceTo(lock,eye));
    mark.set((lock.x-eye.x)/r,(lock.y-eye.y)/r,(lock.z-eye.z)/r,clamp(1.328/r,.049,.089));
 }else mark.w=0;
}
function placeDiveLens(w,dt){
 const {d}=w;
 const aspect=waterAspect();
 if(w.part==='ready'){
    const p=d.q.p,v=CALM?0:w.elapsed;
    const angle=p.yaw-1.056+Math.sin(v*.302)*.158;
    const narrow=innerWidth<=660&&innerHeight>459;
    const r=narrow?8.68:Math.min(10.27,5.759+Math.max(0,1.8-aspect)*3.27);
    const right=narrow?0:r*(.232+.02*ss(1.2,1.76,aspect))*aspect;
    const eye={x:p.x-r*Math.sin(angle),y:Math.min(-1.52,p.y+2.02+.451*Math.cos(v*.412)),z:p.z+r*Math.cos(angle)};
    const target={x:p.x-right*Math.cos(angle),y:p.y+(narrow?-2.387:.043),z:p.z-right*Math.sin(angle)};
    const f=clearWater(d.map,p,eye,.573);
    if(f<.63){
       const take=diveView(d,w.aim,dt,aspect,CALM);
       poseBasin(w,take);
    }else poseBasin(w,{eye:cablePoint(p,eye,f),target,fov:narrow?62:49,roll:CALM?0:-.058+.016*Math.cos(.23*v),fade:1});
    return;
 }
 if(w.paused&&w.back==='cut'){
    const frame=sceneBelow(w.cut,w.backTime,CALM);
    if(frame)poseBasin(w,directedLens(w.d,frame.take,frame.age,aspect,CALM));
    return;
 }
 const photo=w.part==='photo';
 const aim=photo?w.photo:w.aim;
 if(photo&&aim.job)return;
 if(aim){
    if(photo&&Math.abs(angDiff(aim.dx,aim.yaw))<.0005&&Math.abs(aim.dy-aim.pitch)<.0005){
       aim.yaw=aim.dx;aim.pitch=aim.dy;
    }
    poseBasin(w,diveView(d,aim,dt,aspect,CALM,photo));
 }
}
function darkWater(alpha){
 const e=$('bathCut');
 e.hidden=alpha<.0001;
 if(!e.hidden)e.style.opacity=String(alpha);
}
function playDiveCut(w,name){
 w.cut=name;w.cues=null;
 waterLayer(w,'cut');
 $('bathVerse').textContent='';
 watchDiveCut(w,0);
}
function watchDiveCut(w,dt){
 const frame=sceneBelow(w.cut,w.elapsed,CALM);
 if(!frame){finishDiveCut(w);return;}
 const {take,age,index,show,shade}=frame;
 const el=$('bathVerse');
 if(index!==w.cues){
    w.cues=index;
    el.innerHTML=take.label?
       '<small>'+take.line+'</small><b>'+take.label+'</b>':take.line;
    scoreWater(w.cut,index);
 }
 el.style.opacity=String(show);
 poseBasin(w,directedLens(w.d,take,age,waterAspect(),CALM));
 darkWater(shade);
 w.activity+=dt;
 while(w.activity>=1/30){
    w.activity-=1/30;swimFry(w.d,w.time+w.elapsed-w.activity);
 }
}
function finishDiveCut(w){
 const film=w.cut;
 w.cut=null;w.cues=null;w.fade=.74;
 w.aim=flatDiveAim(w.d.q.p);
 w.time+=w.elapsed;
 if(film==='unbound'||film==='reply'){
    w.page=film;w.fade=0;waterLayer(w,'report');
 }else{
    waterLayer(w,'helm');
    floatNotice(w,film==='dawn'?'Make the brass bell sing.':'Six locks bind the press.',3.88);
 }
 darkWater(w.fade);
}
function photoDive(w){
 const {p}=w.d.q;
 w.photo={...flatDiveAim(p),dx:w.aim.yaw,dy:clamp(w.aim.pitch-.316,-1.346,1.246),dist:10.95,
    mode:1,focus:0,job:null,plate:null,until:0};
 w.photo.yaw=w.photo.dx;w.photo.pitch=w.photo.dy;
 w.previous=w.part==='pause'?'pause':'helm';
 saveWater(w);waterLayer(w,'photo');
 photoHelp();
}
