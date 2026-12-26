/* The rival is a second impression on very thin paper. It shares
   untouched geometry with Minnow. All poses are read only and the race
   clock itself is the playhead, including after leaving and resuming. */
function glassRacer(s){
 const copy=s.minnow.root.clone(true);
 const ink=new THREE.ShaderMaterial({
    uniforms:{uTime:s.u.uTime,uEye:s.u.uEye,uGlass:{value:0}},
    transparent:true,side:THREE.DoubleSide,depthWrite:false,
    vertexShader:`
       varying vec3 vSea;
       void main(){
          vSea=(modelMatrix*vec4(position,1.)).xyz;
          gl_Position=projectionMatrix*viewMatrix*vec4(vSea,1.);
       }`,
    fragmentShader:`
       varying vec3 vSea;
       uniform vec3 uEye;
       uniform float uTime,uGlass;
       void main(){
          vec3 d=normalize(vSea-uEye);
          vec3 n=normalize(cross(dFdx(vSea),dFdy(vSea)));
          float edge=1.-abs(dot(n,d));
          float scan=fract(vSea.y*7.3+uTime*.87);
          float v=smoothstep(.7,.9,scan);
          float alpha=.102+.56*edge*edge+.134*v;
          vec3 a=mix(vec3(.13,.77,.97),vec3(.968,1.,.94),edge*edge);
          gl_FragColor=vec4(a,alpha*uGlass);
       }`
 });
 copy.traverse(a=>{if(a.isMesh)a.material=ink;});
 s.live.add(copy);copy.visible=false;
 const twins=[s.minnow.prop,...s.minnow.fins].map(a=>copy.children[s.minnow.root.children.indexOf(a)]);
 return {copy,ink,twins};
}
function showGlassRacer(s,q,t){
 const best=q.ribbon;
 const {copy,ink,twins}=s.metal.racer;
 const clock=q.run?reefClock(q):-1;
 const ghost=best&&clock>=0&&clock<=q.best&&ghostStroke(best.ink,clock);
 copy.visible=!!ghost;
 if(!ghost)return;
 const p=ghost;
 const dist=distanceTo(ghost,q.p);
 const fade=ss(.216,2.76,dist)*ss(67,43,distanceTo(ghost,s.lens.position));
 if(fade<.006){copy.visible=false;return;}
 ink.uniforms.uGlass.value=fade;
 copy.position.copy(p);copy.rotation.set(p.pitch,-p.yaw,p.bank,'YXZ');
 twins[0].rotation.z=t*19;
 twins[1].rotation.z=-.154*Math.sin(.026*clock)-p.bank*.62;
 twins[2].rotation.z=.154*Math.sin(.026*clock)-p.bank*.62;
}
