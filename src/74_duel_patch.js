/* Two torn corners of the same letter. Pinch their seam shut on
   the spending tick, then let the whole heart rise out of the gloves.
   The hands, thread and paper follow the recorded clock on a rewind. */
function courtPatchPiece(parent,d){
 const s=new Sheet(false).at(0,0,0);
 const dark=0x015350,green=0x06a37c,lime=0x37e7a2,cream=0xffeba6;
 const edge=[[0,.073,0],[d*.073,.146,0],[d*.158,.146,0],[d*.209,.094,.011],
             [d*.209,.037,0],[0,-.168,0]];
 const middle=[d*.096,.028,-.049],tone=[green,lime,cream,lime,green,dark];
 for(let k=0;k<edge.length;k++){
    const a=edge[k],b=edge[(k+1)%edge.length];
    s.plate(a,b,middle,.009,tone[k],tone[k]);
    if(k===edge.length-1)continue;
    const hem=a=>a.map((v,i)=>lerp(v,middle[i],.121));
    s.quad(a,b,hem(b),hem(a),dark);
 }
 for(let i=0;i<4;i++){
    const y=.051-.051*i;
    s.plate([0,y,-.013],[d*.039,y+.009,-.029],[d*.015,y-.012,-.026],.009,cream);
    s.plate([0,y,.013],[d*.039,y+.009,.003],[d*.015,y-.012,.001],.009,cream);
 }
 const mesh=model(s,{crease:.14},parent);
 mesh.castShadow=false;mesh.material.emissive.setHex(0x002619);
 return mesh;
}
function courtDarn(actor,p){
 const {j,body}=actor,{age,spent}=p,{wind,span}=SWORD_MOVES.mend;
 const take=ss(0,.147,age),pull=ss(.116,.319,age),knot=ss(.336,wind,age);
 const letGo=spent?ss(wind,span,age):0;
 const strength=take*ss(span,wind+.096,age);
 const fold=pull-knot;
 const shift=CALM?.382:1;
 body.position.y-=shift*(.053*take+.078*fold)*strength;
 j.torso.rotation.set(.048-.212*strength,-.26+.354*strength,.047*fold);
 j.head.rotation.set(-.17-.357*strength+.654*letGo*strength,.13-.156*strength,-.063*fold);
 const y=.959-.121*fold+.236*knot+.274*letGo;
 const z=-.327-.046*pull-.087*knot;
 const gap=.037+.164*fold-.037*knot;
 const hands=[-1,1].map(d=>crewV(d*(.189+gap+.261*letGo),y-.023-.067*letGo,z+.053+.243*letGo));
 if(hillClassic||actor!==fightingTuck){
    for(const [i,d] of [-1,1].entries()){
       const target=hands[i].clone();
       if(i===1)target.lerp(actor.root.worldToLocal(j.eR.localToWorld(crewV(0,-.258,0))),1-strength);
       courtPlainHand(actor,d,target,strength);
    }
 }
 if(actor===fightingTuck){
    const q=actor.patch??=branch(actor.root);
    if(!q.children.length)for(const d of [-1,1])courtPatchPiece(q,d);
    q.visible=age>0&&age<span;
    const up=spent?1-(1-sat((age-wind)/(span-wind)))**3:0;
    q.position.set(.932*shift*up,y+shift*.698*up,z+.523*shift*up);
    q.rotation.set(-.239+.281*knot-.215*up,0,-.238*up);
    q.scale.setScalar(Math.max(.0001,take*(1+.919*shift*up)*ss(span,span-.083,age)));
    q.children.forEach((m,i)=>{
       const d=i?1:-1;
       m.position.x=d*gap;
       m.rotation.z=-d*.243*fold;
       m.rotation.y=d*(.651*(1-pull)-.268*fold+.077*letGo);
    });
 }
 return {hands,strength,face:1-.753*ss(.282,.448,age)*ss(.569,.524,age)};
}
function courtDarnCoat(r,f){
 const inv=r.mesh.quaternion.clone().invert();
 for(const [i,d] of [-1,1].entries()){
    const pos=f.hands[i].clone().sub(r.mesh.position).applyQuaternion(inv);
    crewHillReach(r,d,pos,f.strength,crewV(d,-.623,.082),d*.472);
 }
}
/* A length of green thread from each hand loops behind the coat.
   Close the two ends only if the patch really was spent. */
function courtStitch({lines,shine},p){
 if(p.action!=='mend'||CALM)return;
 const u=sat(p.age/SWORD_MOVES.mend.wind),lift=ss(.083,.578,p.age);
 const fall=ss(.782,.55,p.age),k=ss(0,.134,p.age)*fall;
 if(k<=0)return;
 const dx=Math.cos(p.yaw),dz=-Math.sin(p.yaw);
 for(const [i,d] of [-1,1].entries()){
    const edge=fightingTuck.patch.children[i].localToWorld(crewV(d*.154,0,.013));
    const {x,y,z}=court.root.worldToLocal(edge);
    const at=(f,v)=>{
       const a=f*Math.PI;
       const l=Math.sin(a),front=f*l;
       const tx=d*l*(1.677-.425*lift);
       const tz=.837*f-.269*l;
       const mix=(1-f)**2;
       v.x=lerp(p.x+tx*dx-tz*dz,x,mix);
       v.z=lerp(p.z+tz*dx+tx*dz,z,mix);
       v.y=y-.647*front+.166*lift*f+.21*d*l;
    };
    const start=ss(.049,SWORD_MOVES.mend.wind,p.age),anchor=(f,v)=>at(f*start,v);
    lines.trail(anchor,16,.057*k,0x055644,.952*k);
    lines.trail(anchor,16,.033*k,0x83ffad,.996*k);
    for(let i=1;i<=5;i++){
       const phase=(u*1.63+i*.2)%1,v=crewV();
       anchor(phase,v);
       lines.star(v.x,v.y,v.z,k*.038,k*.15,0xffe697,k*.96,phase);
    }
 }
 if(p.spent)shine.dot(p.x,1.438,p.z,2.803,0x36ffac,.74*fall);
}
