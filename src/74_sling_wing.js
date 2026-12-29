/* Vesper sweeps her primaries past the lens as we cross the seal.
   The beach and the court have different focal lengths and offsets.
   Fit to the projected glass so the same pleats cross in one stroke. */
let slingCurtain=null;
function slingPrimaries(){
 const root=branch(scene),feathers=[];
 const base=new Sheet(false).at(0,0,0);
 const paper=(shape)=>{
    const mesh=new THREE.Mesh(sheetGeo(shape),new THREE.MeshBasicMaterial({
       side:THREE.DoubleSide,fog:false,vertexColors:true
    }));
    root.add(mesh);
    return mesh;
 };
 base.quad([-1.55,-2.14,-.134],[1.36,-1.754,-.134],[1.198,1.859,-.134],[-1.55,2.362,-.134],0x181e43);
 paper(base);
 for(let j=-5;j<=5;j++){
    const k=j/5,S=new Sheet(false).at(0,0,0);
    const red=j===-3||j===2||j===4;
    const ink=red?0x922617:0x141a3d,night=red?0xb73c23:0x1e2c54;
    const blue=red?0xf05622:j%2?0x394c7a:0x334883;
    const tip=-2.923+.283*k*k+.26*k+.145*Math.sin(j*1.88);
    const a=[2.68-.87*k*k+.228*Math.sin(j*1.78),-.14*k,-.031],b=[tip,.021,0],c=[-.927,.442,0],d=[-.793,-.419,0],e=[-.291,0,.091];
    S.tri(a,c,e,night);S.tri(a,e,d,ink);S.tri(b,c,e,blue);S.tri(b,e,d,night);
    const face=(u,v,z=.002)=>{
       const left=b.map((n,i)=>lerp(n,e[i],u)),right=v>0?c:d;
       return left.map((n,i)=>lerp(n,right[i],Math.abs(v))+(i===2?z:0));
    };
    for(const side of [-1,1]){
       for(let i=0;i<8;i++){
          const u=.076+i*.108;
          const col=i===1||i===6?0xffbf48:side<0?ink:night;
          S.tri(face(u,side*.047),face(u+.016,side*.061),face(u-.043,side*.882),col);
       }
       const mark=red?0xffdc82:0xf4ab3f;
       S.tri(face(.036,0),face(.619,side*.312),face(.671,side*.321),mark);
       S.tri(face(.68,side*.221),face(.776,side*.495),face(.553,side*.42),0xffe099);
       S.tri(b,face(.673,side*.046,.003),face(1,0,.004),side===1?0xffda78:0xf89b38);
    }
    S.tri(e,a,[.744,-.052,.061],0xf3aa3c);
    S.tri(e,[.474,.062,.064],[.814,.013,.068],0xffea9f);
    S.tri(e,a,[.884,.032,.06],0xffdd82);
    const mesh=paper(S);feathers.push({mesh,k});
 }
 root.visible=false;
 return {root,feathers};
}
function slingCross(t,lens=camera){
 if(CALM||Math.abs(t)>.312){
    if(slingCurtain)slingCurtain.root.visible=false;
    return;
 }
 const {root,feathers}=slingCurtain??=slingPrimaries();
 const u=ss(-.316,.316,t);
 const deep=1.17+1.23*(1-ss(-.31,-.087,t))+.732*ss(.083,.311,t);
 const angle=-.236+.233*(u-.5);
 lens.updateMatrixWorld(true);
 const m=lens.projectionMatrix.elements;
 const w=deep/m[0],h=deep/m[5];
 const span=Math.max(h*.724,w);
 const center=crewV(m[8]*w+(5.767-11.534*u)*span,h*(m[9]+.122-.27*u),-deep);
 root.position.copy(center.applyMatrix4(lens.matrixWorld));
 root.quaternion.copy(lens.quaternion);root.rotateZ(angle);
 root.scale.set(span,Math.max(h,w*.647),Math.min(.832,h));
 root.visible=true;
 for(const {mesh,k} of feathers){
    const rise=.395+k*.216+u*.843;
    mesh.position.set(.253*Math.sin(5.11*rise),1.921*k,.085*k);
    mesh.rotation.set(.041*Math.sin(6.73*rise),-.029*k,.052*k+.089*Math.sin(6.31*rise),'ZYX');
 }
}
