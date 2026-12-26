/* On the first sheet Tuck took each letter out alone. The reverse of
   the same six dies comes home in formation, drawing a changing wheel
   of light. The fine wakes are one indexed strip per thread, in one draw. */
const WAKE_KNOTS=42;
const signColors=[0x79ffa7,0xff794d,0x44efff,0xcc89ff,0xffd53d,0xff82a7];
function stampsHome(s){
 const nest=branch(s.live);nest.visible=false;
 const lacquer=saltPaint(s,{color:'vTint.a=max(vTint.a,.51);'});
 const signs=MAIL.map((m,i)=>{
    const root=branch(nest),letter=s.impressions[i].seal.clone();
    letter.material=lacquer;root.add(letter);
    const flippers=[-1,1].map(sign=>{
       const wing=new Sheet(false);
       for(let j=0;j<4;j++){
          const w=j*.587;
          const v=2.47+(j<3?j:1.39)*.725;
          const a=[sign*.103,-1.24+w,.016*w],b=[sign*.079,-.563+w,.022*w];
          const tip=[sign*v,.247+w*1.167,.21*j];
          const crease=[sign*v*.533,-.1+w,.014+j*.164];
          wing.tri(a,tip,crease,pearlPaint(signColors[i],.956));
          wing.tri(crease,tip,b,seaGlint);
          wing.tri(a,b,crease,pearlPaint(m.color,.664));
       }
       const group=branch(root,sign*2.439,.21,0);
       bathMesh(s,wing,group,lacquer);
       return group;
    });
    return {root,flippers};
 });
 const n=WAKE_KNOTS*2*MAIL.length;
 const xyz=new THREE.BufferAttribute(new Float32Array(n*3),3);
 xyz.setUsage(THREE.DynamicDrawUsage);
 const hue=new Uint8Array(n*4),ind=[];
 for(let i=0;i<MAIL.length;i++){
    const c=signColors[i];
    for(let j=0;j<WAKE_KNOTS;j++){
       const v=(i*WAKE_KNOTS+j)*2;
       for(let side=0;side<2;side++){
          const x=4*(v+side);
          hue[x]=c>>>16;hue[x+1]=c>>>8;hue[x+2]=c;
          hue[x+3]=Math.round(255*(1-.61*j/WAKE_KNOTS));
       }
       if(j)ind.push(v-2,v-1,v,v+1,v,v-1);
    }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',xyz);geo.setAttribute('aHue',new THREE.BufferAttribute(hue,4,true));geo.setIndex(ind);
 const stream=new THREE.Mesh(geo,s.stone);
 nest.add(stream);stream.frustumCulled=false;
 s.answers={nest,signs,xyz,position:{},previous:{},tangent:new THREE.Vector3(),toward:new THREE.Vector3()};
}
function signedFlight(s,q,now,age){
 const {nest,signs,xyz,position:a,previous:b,tangent,toward}=s.answers;
 const eye=s.lens.position;
 const near=eye.distanceToSquared(overQuire)<137**2;
 const festival=age!=null;
 const ageNow=festival?age:now;
 const light=s.u.uAnswer.value;
 light.w=q.lantern&&near?festival?ss(.23,2.83,age)*(.66+.446*ss(4.31,10.831,age)):.72:0;
 nest.visible=near&&q.lantern&&(!festival||age>4.58);
 if(!nest.visible)return;
 const slow=CALM?.31:1;
 const tt=festival?ageNow:ageNow*slow;
 for(let i=0;i<signs.length;i++){
    const {root,flippers}=signs[i];
    answerFlight(i,tt,festival,a);
    const scale=a.size*ss(2.52,6.733,eye.distanceTo(a));
    root.visible=scale>.001;
    if(root.visible){
       root.position.copy(a);root.scale.setScalar(scale);
       root.lookAt(eye);root.rotateZ(a.roll*slow);
       flippers[0].rotation.z=-a.flap*slow;
       flippers[1].rotation.z=a.flap*slow;
    }
    for(let j=0;j<WAKE_KNOTS;j++){
       const idx=(i*WAKE_KNOTS+j)*2,frac=j/(WAKE_KNOTS-1);
       const t=tt-frac*(festival?1.52:2.47);
       if(j)answerFlight(i,t,festival,a);
       answerFlight(i,t-.061,festival,b);
       tangent.subVectors(a,b);toward.subVectors(eye,a);
       tangent.cross(toward).normalize().multiplyScalar(.183*(1-frac)*Math.min(a.size,scale));
       const y=a.y-.508*a.size;
       xyz.setXYZ(idx,a.x+tangent.x,y+tangent.y,a.z+tangent.z);
       xyz.setXYZ(idx+1,a.x-tangent.x,y-tangent.y,a.z-tangent.z);
    }
 }
 xyz.needsUpdate=true;
}
