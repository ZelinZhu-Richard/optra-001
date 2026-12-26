/* A second sheet of translucent vellum. The rival flies at the same
   time, even though the gold thread is looked up by distance. Share
   the hinges and all of the roll kinematics with the live glider. */
function racingShadow(stage){
 const paint=new THREE.ShaderMaterial({
    side:THREE.DoubleSide,depthWrite:false,transparent:true,forceSinglePass:true,
    uniforms:{opacity:{value:0},seconds:stage.u.fNow},
    vertexShader:`attribute vec4 aHue;
       varying vec4 dye;
       varying vec3 point;
       void main(){
          dye=aHue;point=position;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
       }`,
    fragmentShader:`varying vec4 dye;
       varying vec3 point;
       uniform float opacity,seconds;
       void main(){
          float line=sin(5.31*point.z-4.18*seconds);
          float vein=smoothstep(.68,.97,line);
          vec3 ink=mix(vec3(.086,.076,.51),vec3(.495,.4,.976),dye.b);
          if(dye.g<.36&&dye.r>.45)ink=vec3(1.,.456,.854);
          ink=mix(ink,vec3(.949,.873,1.),dye.a);
          gl_FragColor=vec4(ink+.124*vein,opacity*(.46+.397*dye.a+.123*vein));
       }`
 });
 const craft=surfPlane(stage,paint);
 const lines=chaseInk(stage.scene,8,96,false,stage.lens);
 const flare=chaseGlows(stage.scene,10,14);
 const tip=new THREE.Vector3(),last=[tip.clone(),tip.clone()];
 function fly(q,angle){
    const run=angle.ghost;
    craft.pivot.visible=lines.mesh.visible=false;
    flare.clear();flare.finish();
    if(!run||q.tick===0||q.tick>run.q.tick+72||(angle.orbit||0)>.22)return;
    const other=readTurn(run,q.tick);
    const gap=other.s-q.s;
    const sep=Math.hypot(gap,q.dx-other.dx,q.dh-other.dh);
    const strength=ss(2.2,9,sep)*ss(-7.5,1,gap)*(1-ss(141,268,gap))*
       (1-ss(.01,.22,angle.orbit||0))*(1-ss(0,72,q.tick-run.q.tick));
    if(strength<=.01)return;
    craft.pivot.visible=true;paint.uniforms.opacity.value=strength;
    lines.clear();flare.clear();
    const stamp=Math.floor((other.tick-1)/twinTraceStep);
    for(let i=0;i<=17;i++){
       const sample=run.track[stamp-i+1];
       if(i&&!sample)break;
       if(i)craft.fly(sample,sample.tick*TURN_TICK,true);
       else craft.fly(other,other.time);
       const k=1-i/18,w=.092+.002*Math.max(0,gap);
       for(let j=0;j<2;j++){
          const a=craft.wings[j].finger.getWorldPosition(tip),b=last[j],ink=0xe6c6ff;
          if(!i)flare.dot(a.x,a.y,a.z,4.91,ink,.87*strength);
          else lines.line(a.x,a.y,a.z,b.x,b.y,b.z,w*k,w*(k+1/18),ink,k*strength);
          b.copy(a);
       }
    }
    craft.fly(other,other.time);
    lines.finish();flare.finish();
 }
 return {fly};
}
