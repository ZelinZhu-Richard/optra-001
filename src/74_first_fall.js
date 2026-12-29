/* Break the Fall. The first nip of the shears happens on the same
   fold that opens the letter. The bird under the blades returns
   later to the hand that released it. No second scoring clock. */
function firstShears(parent){
 const root=branch(parent);
 return {root,foe:redShears(root),bird:crossBird(root),lines:chaseInk(root,12,417),
    shine:chaseGlows(root,13,66),turn:new THREE.Quaternion(),
    angles:new THREE.Euler(0,0,0,'YXZ')};
}
function firstFallSpot(lens,x,y,depth){
 const half=depth*Math.tan(lens.fov*.5*DEG);
 return crewV(x*half*Math.min(1.824,lens.aspect),y*half,-depth).applyMatrix4(lens.matrixWorld);
}
function firstFallFace(v,lens,body,yaw,pitch,bank){
 v.turn.setFromEuler(v.angles.set(pitch,yaw,bank,'YXZ'));
 body.quaternion.copy(lens.quaternion).multiply(v.turn);
}
function firstDescent(v,q,lens,age,slim){
 const {root:b,wings}=v.foe,t=q.t;
 const dive=ss(-.109,.521,t),chase=ss(.416,2.482,t);
 const spring=ss(.03,.419,age),strike=ss(.431,.892,age);
 const miss=q.manual?0:ss(.32,1.114,age);
 const life=q.manual?ss(.791,.534,age):1-miss;
 const wave=6.13*t+.691;
 // Come over the courier's left shoulder. The closing tips are
 // safely to the right of both the little flame and the reaching hand.
 const x=.599+.391*(1-dive)+.082*Math.sin(wave*.42)-.087*chase+.096*slim;
 const y=.369+.335*(1-dive)-.132*chase+.09*Math.cos(wave*.766);
 const depth=11.824-dive*4.335-chase*1.726-.686*spring+miss*4.682;
 const at=firstFallSpot(lens,x-.103*spring+.283*miss,y+.064*spring+.316*miss,depth);
 const radius=Math.tan(lens.fov*DEG*.5)*Math.min(1.612,lens.aspect)*depth;
 const scale=radius*(.044+.051*dive+.051*chase+.039*spring);
 b.visible=life>.002;b.position.copy(at);
 b.scale.setScalar(Math.max(.00001,scale*life));
 firstFallFace(v,lens,b,2.037+.323*dive+.184*spring-.981*miss,
    -.33+.113*chase-.095*dive+.573*strike,-.449+.324*Math.sin(wave*.715)-.941*strike);
 const pulse=Math.cos(wave);
 for(const {arm,hinge,d} of wings){
    const rise=.423+.376*pulse+.404*spring;
    arm.rotation.z=d*(rise+.612*strike);
    hinge.rotation.z=d*(-.616+.371*Math.sin(wave+.473)+.796*strike);
    hinge.rotation.y=-d*(.269+.381*spring+.213*pulse);
    const rivet=hinge.localToWorld(crewV(0,.171,0));
    v.shine.dot(rivet.x,rivet.y,rivet.z,2.13*scale,0xff461e,life*.767);
 }
 const jaw=b.localToWorld(crewV(0,-.133,-1.486));
 v.shine.dot(jaw.x,jaw.y,jaw.z,4.132*scale,0xff490e,.718*life);
 return {jaw,at,radius,scale,life};
}
function firstInkBarbs(v,q,lens,g,age){
 const {wings}=v.foe;
 const strength=ss(-.049,.253,q.t)*g.life,slip=ss(.455,.714,age);
 if(strength<.003)return;
 // Feed the strips from the two actual hinge pins. Each is cut back
 // from the pin toward the trailing end on a successful unfold.
 for(const {hinge,d} of wings){
    const rivet=hinge.localToWorld(crewV(0,.173,.04));
    const wind=firstFallSpot(lens,.761+.197*d,1.395-.181*d,-rivet.clone().applyMatrix4(lens.matrixWorldInverse).z+4.9);
    let last;
    for(let i=0;i<=28;i++){
       const t=i/28;
       const k=Math.sin(Math.PI*t);
       const f=t*9.217-q.t*5.133+d*.414;
       const a=rivet.clone().lerp(wind,t);
       const sideways=crewV(k*(.153*Math.sin(f)-.108*d),-.182*k,.075*Math.cos(f));
       a.add(sideways.multiplyScalar(g.radius).applyQuaternion(lens.quaternion));
       const alpha=strength*(1-t)*ss(slip-.097,slip+.069,t);
       if(i&&alpha>.002){
          const w=g.scale*(.085+.037*Math.cos(t*21.44))*(1-.674*t);
          wickStitch(v,last,a,w*1.216,w,0x130c27,alpha);
          wickStitch(v,last,a,.419*w,.206*w,i%3===1?0xffb72e:0xff3b18,.959*alpha);
       }
       last=a;
    }
 }
}
function firstFoldCut(v,q,lens,lace,g,age){
 const flow=ss(.134,.443,age),alive=ss(.759,.459,age);
 if(!flow||!alive||!lace?.root.visible||!lace.verts)return;
 // The gold stitch reaches the left corner at .449 s. Follow the
 // deformed paper as the camera moves through the fold.
 const a=lace.root.localToWorld(lacePaper(lace,0,0,crewV()));
 const {jaw}=g;
 const b=jaw.clone().lerp(a,.272*(1-flow));
 const axis=lens.quaternion;
 const ink=q.manual?0xffda58:0xd66c28;
 const alpha=alive*(q.manual?.987:.361);
 const arc=Math.min(g.radius*.24,a.distanceTo(b)*.389);
 for(let j=-1;j<=1;j++){
    let p=a;
    for(let i=1;i<=22;i++){
       const f=i*flow/22,r=Math.sin(Math.PI*f);
       const offset=crewV(.329*j,-.69+.487*j+.19*Math.sin(6.528*f),.289*j);
       const next=a.clone().lerp(b,f).add(offset.multiplyScalar(arc*r).applyQuaternion(axis));
       const width=g.scale*(j?.017:.043)*(.591+.63*f);
       wickStitch(v,p,next,width,width*.934,j?ink:0xfffadc,alpha*ss(-.01,.228,flow));
       p=next;
    }
    if(!j)v.shine.dot(p.x,p.y,p.z,1.721*g.scale,ink,alpha);
 }
}
function firstLoose(v,q,lens,g,age,slim){
 const b=v.bird;
 if(!q.manual||age<.435)return;
 const caught=ss(.435,.691,age),out=ss(.517,1.533,age),slip=ss(1.938,1.321,age);
 const roll=ss(.527,1.37,age),twist=Math.sin(Math.PI*roll);
 const x=.538+.124*twist-.943*out;
 const y=.414+.241*twist-.531*out+.142*slim;
 const depth=6.789+out*6.817;
 const p=g.at.clone().lerp(firstFallSpot(lens,x,y,depth),caught);
 const s=Math.tan(lens.fov*DEG*.5)*Math.min(lens.aspect,1.389)*depth;
 b.position.copy(p);b.scale.setScalar(s*slip*caught*(.211-.132*out));
 b.visible=b.scale.x>.0001;
 firstFallFace(v,lens,b,2.04-1.81*roll,.42-.54*roll,-.147-.517*twist-TAU*roll);
 const flap=.312+.714*Math.cos(age*15.33);
 for(const {s,leaf} of b.wings)leaf.rotation.z=s*flap;
 redBurst(v,g.at,(age-.435)/.463,0xffc64a,g.radius*.246);
 v.shine.dot(p.x,p.y,p.z,b.scale.x*4.66,0xff6e13,.718);
}
function firstFall(stage,f,lens){
 if(stage.fall)stage.fall.root.visible=false;
 const q=f.q,age=q.open?q.t-q.opened:-1;
 if(CALM||q.t<0||age>=1.938||f.drill||f.board)return;
 const v=stage.fall??=firstShears(stage.root);
 v.root.visible=true;v.bird.visible=false;
 v.lines.clear();v.shine.clear();
 const slim=ss(1.098,.416,lens.aspect);
 const g=firstDescent(v,q,lens,age,slim);
 firstInkBarbs(v,q,lens,g,age);
 firstFoldCut(v,q,lens,stage.lace,g,age);
 firstLoose(v,q,lens,g,age,slim);
 v.lines.finish();v.shine.finish();
}
