/* A still and the live rewind use the very same frame of the duel.
   In particular, use the eyes after the guardian has folded its neck,
   not the centre of its hit circle. */
// Each win leaves the hand on a different side of the face. Scout
// from both sides of the quill once, before the first Tuck portrait.
// Use the real posed blade and the two glove centres. Keep that angle
// throughout the take so the camera never hunts between exposures.
function lastCutPortrait(q,at=q.hero){
 const d=q.tape[at],actor=fightingTuck;
 poseFencer(d,d.time);
 if(duel.score?.first)quillSeals(actor.blade,journal.duels,d.index);
 const {blade,root,j}=actor;
 root.updateWorldMatrix(true,true);
 const skin=!hillClassic&&actor.coat?.j;
 const head=court.root.worldToLocal(j.head.getWorldPosition(crewV()));
 const eyes=[-1,1].map(s=>skin?skin['eye'+s].getWorldPosition(crewV()):
    j.head.localToWorld(crewV(s*.055,.105,-.14)));
 const sleeves=[-1,1].map(s=>{
    const wrist=skin?skin['hand'+s].getWorldPosition(crewV()):j[s>0?'eR':'eL'].localToWorld(crewV(0,-.255,0));
    const elbow=(skin?skin['fore'+s]:j[s>0?'eR':'eL']).getWorldPosition(crewV());
    return {wrist,elbow};
 });
 const steel=blade.root.children.filter(o=>o.isMesh&&o.visible);
 const guard=blade.root.localToWorld(crewV(0,.014,-.18));
 const handle=blade.root.localToWorld(crewV(0,0,.344));
 const tip=blade.root.localToWorld(crewV(.16,.013,-1.91));
 const ray=new THREE.Raycaster(),dir=crewV();
 const front=(skin||j).head.getWorldDirection(crewV()).negate();
 const frame={...q,at,subject:1,zoom:1,rise:0,angle:0};
 const bearing=q.still?q.axis:q.path[at].yaw;
 let best=-Infinity,choice;
 for(const turn of [.64,.84,1.05,.434,-.39,-.78,1.235,-1.22])for(const tilt of [-.338,-.161,.068,.253]){
    frame.portrait={turn:angDiff(d.p.yaw,bearing)-Math.PI+turn,tilt};
    const {eye}=lastCutShot(frame,camera.aspect,0,null,head);
    const lens=court.root.localToWorld(crewV().copy(eye));
    let score=-Math.abs(turn-.643)*.212-Math.abs(tilt+.242)*.71;
    for(const point of eyes){
       dir.subVectors(lens,point);ray.far=dir.length();ray.set(point,dir.normalize());
       score+=dir.dot(front);
       for(const {wrist,elbow} of sleeves){
          const reach=ray.ray.distanceSqToSegment(wrist,elbow);
          score-=2.09*ss(.179,.079,Math.sqrt(reach));
       }
       if(blade.root.visible){
          score-=1.63*ss(.3,.061,ray.ray.distanceToPoint(guard));
          score-=1.76*ss(.201,.057,Math.sqrt(ray.ray.distanceSqToSegment(handle,guard)));
          score-=.74*ss(1.18,.17,ray.ray.distanceToPoint(tip));
          if(ray.intersectObjects(steel,false).length)score-=2.55;
       }
    }
    if(score>best){best=score;choice=frame.portrait;}
 }
 return {...choice,at,score:best};
}
function lastCutFind(q){
 // A wheel cut can put the guard directly across the face. Look
 // back into this swing for a clearer frame. Never move a joint.
 const end=q.tape[q.hero];
 let pose;
 for(const back of [2,4,6,8,10,13,16,20]){
    const at=Math.max(0,q.hero-back),d=q.tape[at];
    if(pose&&(end.p.action!==d.p.action||d.p.age>end.p.age))break;
    const view=lastCutPortrait(q,at);
    view.score-=Math.abs(end.real-d.real-.1)*1.67;
    if(!pose||view.score>pose.score)pose=view;
    if(!at)break;
 }
 return pose;
}
function lastCutLens(q,d){
 const eyes=guardians[d.index].eyes,face=crewV();
 const [a,b]=eyes.map(eye=>eye.getWorldPosition(crewV()));
 court.root.worldToLocal(face.lerpVectors(a,b,.5));
 face.yaw=Math.atan2(a.z-b.z,b.x-a.x)+Math.PI;
 const head=q.subject===1?court.root.worldToLocal(fightingTuck.j.head.getWorldPosition(courtLook)):null;
 const air=d.p.action==='dive'&&d.dive?.jump?courtDiveAir(d.p.age):0;
 const shot=lastCutShot(q,camera.aspect,air,face,head);
 courtEye.copy(shot.eye);courtLook.copy(shot.target);
 courtFraming(0,0);
 const tuck=fightingTuck.j.head;
 if(q.subject===1){
    const coat=!hillClassic&&fightingTuck.coat?.j;
    const eyes=coat?[coat['eye-1'],coat.eye1]:[tuck];
    const target=crewV();
    for(const eye of eyes)target.add(eye.getWorldPosition(crewV()));
    court.root.worldToLocal(target.divideScalar(eyes.length));
    q.photo.subjects=eyes;
    const axis=crewV().subVectors(courtLook,courtEye).normalize();
    q.photo.focus=Math.max(.3,target.sub(courtEye).dot(axis));
 }else{
    q.photo.subjects=q.subject===2?eyes:[tuck,...eyes];
    q.photo.focus=courtEye.distanceTo(courtLook);
 }
 return shot.fov;
}
// Frame the two silhouettes at the starting bell. Only the still uses
// the print lens. The chase camera is already aimed for the first input.
function cupLens(d,full){
 const q=lastCutBook([d],true);
 const wide=camera.aspect>=1;
 const pads=wide&&touchUI&&innerHeight<=540;
 const [turn,rise,zoom]=full?
    [[.421,.024,1.02],[-.385,-.131,.993],[.387,.027,1.01]][d.index]:
    [[1.225,.043,1.036],[-.425,-.112,1.039],[-1.086,.503,.873]][d.index];
 // In landscape put the courier between the clock and the touch pad.
 const tight=pads&&(full||d.index===1);
 q.angle=turn*(tight?.43:1)-(d.index===1?.422:1.198);
 q.rise=rise;
 q.zoom=zoom*(pads?.906:wide?1:.935);
 q.photo={};
 const fov=lastCutLens(q,d);
 if(pads)courtFraming(tight?Math.sign(-turn)*.056:0,.047);
 return fov;
}
function lastCutDraw(q,print=false){
 const frame=q.tape[q.at],was=liveT;
 try{
    liveT=q.epoch+frame.time;
    if(q.subject===1&&!q.portrait)q.portrait=lastCutPortrait(q);
    // Rebuild the short nib trail even on a backwards seek. Never
    // draw a line from a different shot into the held picture.
    fightingTuck.arc.clear();inkLayer.at=-1;
    if(q.subject!==2&&!CALM&&frame.p.action){
       for(let i=Math.max(q.at-17,0);i<q.at;i++){
          const old=q.tape[i];
          if(old.p.action===frame.p.action&&frame.time-old.time<=.2)poseFencer(old,old.time);
       }
    }
    drawCourt(frame,0,0,print?q:null);
 }finally{liveT=was;}
}
