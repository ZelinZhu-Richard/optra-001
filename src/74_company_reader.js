/* The coat is built into the courier. Loose pages belong to the
   current stage, so a character can still change weapons mid-scene. */
function crewHandmadePage(S,d){
 const outer=0xffd88e,edge=0xb56d47,ink=0x732e42;
 S.box(.124*d,0,0,.247,.328,.006,crewPaper);
 S.box(.124*d,0,-.004,.226,.302,.002,outer);
 S.box(.124*d,0,-.006,.22,.297,.002,crewShine);
 S.box(.124*d,0,.005,.226,.299,.002,outer);
 S.box(.124*d,0,.007,.222,.295,.002,crewShine);
 S.box(.107*d,-.088,.009,.132,.011,.002,ink);
 for(let i=0;i<6;i++){
    const w=.141+.059*hash2(d+3,i);
    const a=d*.024+(d===1?0:-.194+w);
    S.box(a+d*w*.5,.102-.023*i,.009,w,.005,.002,i%3?ink:edge);
 }
 S.tri([0,.133,-.011],[.194*d,.133,-.011],[0,-.026,-.011],crewSalt);
 S.rod([0,-.021,-.012],[.199*d,.134,-.012],.005,.004,edge,5);
 S.rod([.012*d,-.113,-.012],[.206*d,.04,-.012],.002,.002,crewOld,5);
 if(d===1){
    S.rod([0,-.021,-.009],[0,-.021,-.024],.052,.051,crewWax,12);
    S.badge(0,-.021,-.024,.02,.034,-.005,crewGold);
 }
}
function crewHoldPage(v,a,page){
 if(!v.script){
    const root=new THREE.Group();
    v.sc.add(root);
    const leaves=[];
    for(const d of [-1,1]){
       const S=new CrewMason();
       crewHandmadePage(S,d);
       const piece=v.coast?crewStack(v,S):crewTownMesh(v,S,'In a child’s hand');
       root.add(piece);leaves.push(piece);
    }
    v.script={root,leaves};
 }
 const {root,leaves}=v.script;
 root.visible=true;
 root.position.copy(crewPoint(a,0,page.rise,-page.z));
 root.rotation.set(page.pitch,a.yaw,0,'YXZ');
 root.scale.setScalar(page.reach);
 leaves[0].rotation.y=-page.angle;
 leaves[1].rotation.y=page.angle;
}

function crewReadAngle(q,a,size,facing,k,gift,read,aspect){
 const zoom=gift?clamp(Math.pow(.927/aspect,.719),1,1.609):1;
 const at=crewV(a.x,a.y+size*(gift?.629:read?.756:.807),a.z);
 const fov=gift?44:39;
 const side=read?.866-.543*k:(gift?1.38:.63)*(.646-k);
 const height=size*(gift?.683:read?.883:.777);
 const depth=gift?(4.477-k*.664)*zoom:read?2.596-.557*k:2.33-.416*k;
 // Pick a single clear track for the full shot. Choosing it from the
 // current frame alone can make the camera jump to a new axis halfway.
 let best=0,yaw=facing;
 for(const j of [0,-1,1,-2,2,-3,3,4]){
    const u=facing+j*.784;
    const origin={x:a.x,y:a.y,z:a.z,yaw:u};
    const d=gift?4.477*zoom:read?2.596:2.33;
    const left=crewPoint(origin,read?.866:gift?.891:.407,height,d);
    const right=crewPoint(origin,read?.323:gift?-.489:-.224,height,d);
    const free=Math.min(q.field.clip(at,left,.196),q.field.clip(at,right,.196));
    if(free>best){best=free;yaw=u;}
    if(best>=1)break;
 }
 const from=crewVec(crewPoint({...a,yaw},side,height,depth));
 if(best<1){
    const fraction=q.field.clip(at,from,.176);
    if(fraction<1)from.lerp(at,1-Math.max(.217,.942*fraction));
 }
 return {at,from,yaw,fov};
}
