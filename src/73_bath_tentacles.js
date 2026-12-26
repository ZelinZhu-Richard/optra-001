/* Brass sleeves ride the centreline. The red crease is one winding
   piece of paper and the gold end cap is the die of the raised seal. */
function pressSleeve(){
 const S=new Sheet(false);
 S.at(0,0,0,0,Math.PI/2);
 S.ring(5,1.046,-.24,.978,.206,typeOrange,typePlum);
 S.ring(5,.978,.206,.86,1.178,typePlum,typeNavy,.075);
 S.ring(5,1.051,-.196,1.064,.047,mGold,mOchre);
 S.ring(5,.893,.87,.922,.968,typeCoral,typeOrange);
 S.disc(10,1.036,-.237,typePlum);
 S.disc(10,.853,1.168,typePlum);
 S.at(0,.836,.565);
 S.ring(4,.415,-.156,.361,.249,mRed,typePlum);
 S.ring(4,.361,.249,.284,.295,typeHalo);
 S.disc(8,.284,.295,typeBlack);
 return S;
}
function pressStamp(){
 const S=new Sheet(false).at(0,0,0,0,Math.PI/2);
 S.ring(7,.46,-.68,.59,-.372,mGold,typeNavy);
 S.ring(7,.59,-.372,.826,.062,typeOrange,typePlum);
 S.ring(7,.826,.062,.826,.293,mGold,mOchre);
 S.disc(14,.824,.293,seaWine);
 S.ring(7,.742,.303,.564,.371,typeCoral);
 stampWax(S,'Sun',.601,.368,typeHalo);
 return S;
}
function artArm(s,sheet,count){
 const m=new THREE.InstancedMesh(wetGeometry(sheet),s.stone,count);
 m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 s.live.add(m);return m;
}
function setterArms(s){
 const joints=artArm(s,pressSleeve(),PRESS_LINKS*SETTER_ARMS);
 const caps=artArm(s,pressStamp(),SETTER_ARMS);
 const cable=new Sheet(false).at(0,0,0,0,Math.PI/2);
 cable.ring(6,.083,0,.076,.896,seaGlint,mGold);
 cable.ring(6,.092,.896,.09,1,typeAqua,mOil);
 const hook=artArm(s,cable,22);
 const writer=branch(s.press.body);
 const throat=new Sheet(false);
 // A soft mantle flows from the shell aperture down to the eyes.
 const sections=[
    [-5.18,-.762,.09,.348,1.026],[-4.721,-1.139,.563,1.186,1.644],
    [-3.415,-2.186,.875,2.175,2.316],[-2.15,-3.392,1.246,2.712,2.474],
    [-1.125,-4.082,1.51,2.816,2.46],[0,-4.79,1.324,3.328,2.221],
    [1.7,-5.012,1.442,2.855,2.198],[3.341,-4.956,1.971,1.262,1.472]
 ];
 for(let j=0;j<16;j++){
    const p=(i,k)=>{
       const [x,y,z,r,q]=sections[i],a=k*TAU/16;
       return [x,y+r*Math.cos(a),z+q*Math.sin(a)];
    };
    for(let i=1;i<sections.length;i++)throat.quad(p(i-1,j),p(i,j),p(i,j+1),p(i-1,j+1),
       j===1||j===3?mGold:j%2?typeOrange:typePlum);
 }
 bathMesh(s,throat,writer);
 return {model:new THREE.Object3D(),target:new THREE.Vector3(),joints,caps,hook,chain:blankPressArm()};
}
function stampMotion(s,d,t){
 const {arms,root,body}=s.press;
 const {model,target,joints,caps,hook,chain:p}=arms;
 const b=d.q.shell;
 hook.visible=!!b?.rope;
 const link=(mesh,k,v,u,r,ll,twist=0)=>{
    model.position.copy(v);
    target.copy(u);
    model.lookAt(target);
    if(twist)model.rotateZ(twist);
    model.scale.set(r,r,ll);model.updateMatrix();
    mesh.setMatrixAt(k,model.matrix);
 };
 joints.visible=caps.visible=root.visible;
 if(!root.visible)return;
 for(let i=0;i<SETTER_ARMS;i++){
    const size=body.scale.x;
    const len=printPose(p,i,t,root.rotation.y,size,b);
    const rise=b?.stamp?.arm===i?advanceInk(b):0;
    for(let j=0;j<PRESS_LINKS;j++){
       const k=i*PRESS_LINKS+j,h=j/PRESS_LINKS;
       const radius=(.819-.551*h)*size*(1+rise*.316);
       link(joints,k,p[j],p[j+1],radius,len,h*3.57);
    }
    const l=p[PRESS_LINKS-1],r=p[PRESS_LINKS];
    const tip={x:2*r.x-l.x,y:2*r.y-l.y,z:2*r.z-l.z};
    link(caps,i,r,tip,size*(.914+rise*1.76),size*(1+rise));
 }
 joints.instanceMatrix.needsUpdate=caps.instanceMatrix.needsUpdate=true;
 if(!hook.visible)return;
 const q=d.q,c=printPin(b);
 const sag=(1-b.rope.load)*1.37;
 let a=q.p;
 for(let i=0;i<22;i++){
    const f=(i+1)/22,v=cablePoint(q.p,c,f);
    v.y-=Math.sin(Math.PI*f)*sag;
    link(hook,i,a,v,1,Math.max(.001,distanceTo(a,v))+.023);
    a=v;
 }
 hook.instanceMatrix.needsUpdate=true;
}
