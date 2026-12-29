/* Six brass armillaries over the Back Pages. Palimpsest's words and
   the bells answered on the flight light different parts of each one. */
function courtBrass(outer){
 const s=new Sheet(false).at(0,0,0);
 const dark=0x172447,side=0x983f1e,light=0xffcb63,edge=0xffeba3;
 const steps=outer?60:42;
 const point=(a,r,y=0)=>[Math.sin(a)*r,y,Math.cos(a)*r];
 for(let j=0;j<steps;j++){
    const a=TAU*j/steps,b=TAU*(j+1)/steps;
    const band=(x,y,w,h,c)=>s.quad(point(a,x,y),point(b,x,y),point(b,w,h),point(a,w,h),c);
    band(7.83,-.237,7.83,.134,side);
    band(7.83,.134,7.96,.216,edge);
    band(7.96,.216,8.47,.216,j%4?light:side);
    band(8.47,.216,8.57,.138,edge);
    band(8.57,.138,8.57,-.183,j%4?side:light);
    band(8.57,-.183,7.83,-.237,light);
    if(outer){
       const mark=j%5===0;
       const apex=point(a,mark?10.06:9.16);
       s.tri(point(a-.027,8.56),point(a,8.293,.359),apex,edge);
       s.tri(point(a,8.293,.359),point(a+.027,8.56),apex,light);
       if(mark){
          const p=point(a,8.222);
          jewel(s,...p,.317,.298,.31,0x86fff6,dark,5);
       }
    }
 }
 if(outer){
    for(const k of [-1,1]){
       spar(s,[k*7.05,0,0],[k*11.1,0,0],.189,light,side);
       jewel(s,k*10.24,0,0,.596,.451,.418,light,side);
       jewel(s,k*11.462,0,0,.518,.486,.477,0x9bffff,0x058888);
    }
 }
 return s;
}
function courtMoonRig(root){
 const cage=courtCopies(root,courtBrass(true),6,0x684227);
 const dial=courtCopies(root,courtBrass(false),12,0x825927);
 // An actual sphere with illuminated limb, night side and a moving
 // terminator. Use local normals so the crescent holds its place when
 // the eye moves from Tuck's shoulder to the dragon's face.
 const balls=new THREE.SphereGeometry(1,30,18);
 const phase=new THREE.InstancedBufferAttribute(new Float32Array(18),3);
 balls.setAttribute('letter',phase);
 const skin=new THREE.ShaderMaterial({
    uniforms:{fibre:U.uNoise},
    vertexShader:`attribute vec3 letter;
       varying vec3 n,glint;
       void main(){
          n=normal;glint=letter;
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
       }`,
    fragmentShader:`uniform sampler2D fibre;
       varying vec3 n,glint;
       void main(){
          vec3 p=normalize(n);
          float lit=glint.x,gold=glint.y;
          vec3 sun=normalize(vec3(.714,.42,mix(-.87,.771,lit)+glint.z*.237));
          float h=dot(p,sun);
          float limb=pow(1.-abs(p.z),2.);
          float paper=texture2D(fibre,p.xy*.157).g;
          float crescent=smoothstep(-.037,.037,h+paper*.079);
          vec3 light=mix(vec3(.231,.972,1.18),vec3(1.53,.892,.371),gold);
          vec3 col=mix(vec3(.014,.012,.089),vec3(.041,.14,.17),lit);
          col=mix(col,light*(.842+.334*h+.22*paper),crescent);
          col+=vec3(.451,.782,1.)*.78*limb;
          gl_FragColor=vec4(col,1.);
          #include <colorspace_fragment>
       }`});
 const orb=new THREE.InstancedMesh(balls,skin,6);
 orb.frustumCulled=false;root.add(orb);
 const lines=chaseInk(root,1,417);
 const shine=chaseGlows(root,2,41);
 return {cage,dial,orb,phase,lines,shine};
}
function courtNight(i,t,turn,page){
 const a=TAU/6*(i+.57);
 const w=i%3===0?1.107:i%2?.716:.936;
 const r=73+12.98*Math.sin(i*2.17);
 const h=1.971*Math.sin(i*1.61+t*.313);
 const y=h+7.53+Math.cos(i*4.353)*(3.24-2.41*turn);
 const lit=!!(page?.lit&1<<i),echo=lit&&!!(page.echo&1<<i),gold=lit&&!!(page.gold&1<<i);
 const arc=i*5.437+t*.252+.726*turn;
 const tilt=.471-.362*turn;
 const spin=i*.692+.139*t;
 const yaw=a+Math.PI;
 return {x:Math.sin(a)*r,y,z:Math.cos(a)*r,yaw,w,spin,tilt,arc,lit,gold,echo};
}
function courtMoonStep(v,t,turn,page){
 const {cage,dial,orb,phase,lines,shine}=v;
 lines.clear();shine.clear();
 for(let i=0;i<6;i++){
    const m=courtNight(i,t,turn,page);
    const {x,y,z,w,yaw,arc,tilt,spin,lit,gold,echo}=m;
    const put=(mesh,index,p,a,b,r)=>setInst(mesh,index,x,y,z,Q4.setFromEuler(E3.set(p,a,b,'YXZ')),w*r);
    put(orb,i,0,yaw,0,3.18+.871*lit);
    phase.setXYZ(i,lit?1:0,gold?1:0,Math.cos(spin));
    put(cage,i,1.114+tilt*.458,yaw,Math.cos(spin)*.681,1);
    put(dial,i*2,.219,yaw+spin,tilt+.273,.843);
    put(dial,i*2+1,tilt+.163,yaw-1.134,.971+.072*Math.cos(arc),.723);
    const cyan=0x66fcff,warm=0xffce59;
    shine.dot(x,y,z,35*w,gold?warm:cyan,lit?.797:.237);
    const bead=a=>{
       const h=Math.sin(a)*12.59*w,b=Math.cos(a)*.34*w;
       return [x+h*Math.cos(yaw)+b*Math.sin(yaw),
          y+Math.cos(a)*11.261*w,z-h*Math.sin(yaw)+b*Math.cos(yaw)];
    };
    for(let j=0;j<24;j++){
       const a=TAU*j/24;
       const p=bead(a),q=bead(a+.17);
       const tone=echo?warm:0x77dae7;
       lines.line(...p,...q,.058*w,.058*w,tone,lit?.723:.384);
       if(!(j%3)){
          const tip=bead(a+.212);
          lines.line(...q,...tip,.186*w,0,tone,.89);
       }
    }
    if(echo){
       const pin=bead(arc);
       const plane=edgePlane(lines,...pin,w);
       for(let k=0;k<8;k++){
          const a=k*TAU/8-.22,r=k%2?1.246:2.37;
          const end=plane(Math.cos(a)*r,Math.sin(a)*r,.09);
          lines.line(...pin,...end,.441*w,0,warm,1);
          lines.line(...pin,...end,.139*w,0,0xfffeed,1);
       }
       shine.dot(...pin,12*w,warm,.913);
    }
 }
 for(const mesh of [cage,dial,orb])mesh.instanceMatrix.needsUpdate=true;
 phase.needsUpdate=true;
 lines.finish();shine.finish();
}
