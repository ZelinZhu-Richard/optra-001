/* A second articulated courier with a transparent paper edge. Its
   feet and the dashed prediction are evaluated on the current car,
   so the train cannot move out from under a proposed leap. */
let otherTicket=null;
function makeTicketGhost(){
 const root=new THREE.Group(),actor=new THREE.Group(),body=new THREE.Group(),j={};
 root.add(actor);actor.add(body);scene.add(root);root.visible=false;
 const shade=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,
    uniforms:{ink:{value:new THREE.Color()},alpha:{value:1}},
    vertexShader:`varying float rim;
       void main(){
          vec4 view=modelViewMatrix*vec4(position,1.);
          rim=abs(dot(normalize(normalMatrix*normal),normalize(view.xyz)));
          gl_Position=projectionMatrix*view;
       }`,
    fragmentShader:`varying float rim;uniform vec3 ink;uniform float alpha;
       void main(){
          float edge=pow(1.-clamp(rim,0.,1.),2.);
          float thread=smoothstep(.1,.4,abs(fract((gl_FragCoord.x+gl_FragCoord.y)*.151)-.5));
          gl_FragColor=vec4(mix(ink,vec3(1.),edge*.9),alpha*(.23+.18*thread+.44*edge));
          #include <colorspace_fragment>
       }`
 });
 const stamps=new Map([[TK.body,body]]);
 // Only duplicate the paper skeleton, never a prop, a live wing
 // simulation or a light. All parts share their source geometry.
 for(const [name,source] of Object.entries(TK.j)){
    if(!stamps.has(source.parent))continue;
    const g=j[name]=new THREE.Group();
    g.position.copy(source.position);g.rotation.copy(source.rotation);
    stamps.get(source.parent).add(g);stamps.set(source,g);
    for(const child of source.children)if(child.material===tuckMat){
       const panel=new THREE.Mesh(child.geometry,shade);
       panel.position.copy(child.position);panel.rotation.copy(child.rotation);
       panel.renderOrder=41;g.add(panel);
    }
 }
 const fan=vermCut(root,shade,vermFanPaper,0,0,0,false);
 fan.renderOrder=42;
 const ribbon=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,opacity:.94});
 const path=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),ribbon,31);
 path.frustumCulled=false;path.renderOrder=43;root.add(path);
 const pt={},object=new THREE.Object3D();
 function pose(c){
    actor.position.set(c.x,c.y,c.z);actor.rotation.y=c.yaw;
    const jump=c.motion==='air',up=c.vy>0,v=clamp(c.sp/6,0,1),swing=Math.sin(c.stride)*v;
    const w={tx:0,ty:0,hx:0,hy:0,aLz:jump?-1.34:-.12,aLx:jump?.21:-swing*.53,
       aRx:jump?.29:swing*.53,aRz:.12,eR:.32};
    vermFanPose(w,c);
    w.hy=clamp(angDiff(caravan.cam,c.yaw),-.81,.81);
    body.rotation.x=jump?-.16:-v*.125;body.position.y=.76;
    j.torso.rotation.set(w.tx,w.ty,0);j.head.rotation.set(w.hx,w.hy-w.ty,0);
    j.aL.rotation.set(w.aLx,0,w.aLz);j.aR.rotation.set(w.aRx,0,w.aRz);
    j.eL.rotation.x=.34;j.eR.rotation.x=w.eR;
    j.lL.rotation.x=jump?(up?.87:.43):swing*.85;
    j.lR.rotation.x=jump?-.12:-swing*.85;
    j.kL.rotation.x=jump?-1:-.9*v*Math.max(0,Math.cos(c.stride));
    j.kR.rotation.x=jump?-.72:-.9*v*Math.max(0,-Math.cos(c.stride));
    if(c.stun>0){body.position.y-=.329;j.torso.rotation.x=-.91;j.kL.rotation.x=j.kR.rotation.x=-1.82;}
    const a=fanGesture(c),peak=c.fan>=0?Math.sin(Math.PI*ss(.1,49,c.fan)):0;
    fan.position.set(0,-.262,0);j.eR.localToWorld(fan.position);
    fan.rotation.set(-.17-.591*peak,c.yaw-.91+1.046*a,-1.423+1.185*a,'YXZ');
    fan.scale.set(Math.max(.065,a),1,1);
    const diff=Math.hypot(c.x-P.x,c.y-P.y,c.z-P.z);
    actor.visible=diff>.091;fan.visible=actor.visible||a>.172;
    shade.uniforms.alpha.value=fan.visible&&!actor.visible?.92:ss(.09,.48,diff)*.87;
 }
 function print(s,t){
    root.visible=true;
    const trace=s.after?s.badTrace:s.goodTrace;
    const k=clamp(t-s.base,0,trace.length-1),c=trace[k];
    const ink=s.after?0xff8b68:0xa3f9ff;
    shade.uniforms.ink.value.setHex(ink);ribbon.color.setHex(ink);
    if(c){
       const mark=lineSpot(caravan.now,c.u,c.v,c.h,pt);
       pose({...c,x:mark.x,y:mark.y,z:mark.z});
    }else actor.visible=fan.visible=false;
    path.count=0;
    if(!s.after&&s.move!=='spark'){
       const m=Math.max(0,s.press-s.base-7);
       const stride=Math.max(2,Math.ceil((trace.length-m)/30));
       for(let i=m;i<trace.length&&path.count<31;i+=stride){
          const p=trace[i];if(!p)continue;
          const a=lineSpot(caravan.now,p.u,p.v,Math.max(.094,p.h+.094),pt);
          object.position.set(a.x,a.y,a.z);
          object.scale.setScalar(i===m?.164:.058+.042*ss(10,0,Math.abs(i-k)));
          object.updateMatrix();path.setMatrixAt(path.count++,object.matrix);
       }
    }
    path.instanceMatrix.needsUpdate=true;
 }
 return {root,print};
}
function ticketGhost(d){
 const s=d?.lesson;
 if(!s?.ready||!s.best||d.q.tick<s.base||s.part==='rewind'||!caravan.awake){
    if(otherTicket)otherTicket.root.visible=false;
    return;
 }
 otherTicket??=makeTicketGhost();
 otherTicket.print(s,d.q.tick);
}
