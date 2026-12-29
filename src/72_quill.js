/* A long, folded flight feather. Its clipped vanes and two-tone center vein
   make the weapon legible from behind the courier as well as in close-up. */
function makeQuill(parent){
 const root=branch(parent),s=new Sheet(false).at(0,0,0);
 const edge=0xffd46c,bronze=0xb5762c,night=0x16335b;
 const tip=[.16,.013,-1.91],beak=[.048,0,-1.31];
 s.at(0,0,0,0,Math.PI/2);
 s.ring(7,.044,-.21,.041,.29,0x5b352b,night);
 for(let j=-2;j<5;j++)s.ring(7,.049,j*.056,.049,j*.056+.014,edge);
 s.ring(7,.085,.28,.022,.39,bronze,edge);
 s.ring(8,.137,-.193,.137,-.123,edge,bronze,.11).disc(8,.138,-.204,edge,-1);
 s.at(0,0,0);
 for(const side of [-1,1]){
   s.plate([0,.02,-.186],[side*.316,.053,-.071],[side*.138,.019,-.25],.038,edge,bronze);
   s.plate([0,0,-.186],[side*.114,0,-1.07],tip,.041,edge,0xb35e29);
   for(let j=0;j<9;j++){
     const u=j/9,offset=.01+.114*u*u,w=.14+.099*Math.sin(u*3.86);
     const a=[offset,.022,-.239-u*1.37];
     const b=[offset+.026,.022,a[2]-.184];
     const c=[offset+side*w,.024,a[2]-.23+side*.024];
     const d=[offset+side*(w+.027),0,c[2]-.15];
     const base=j<2?0xeb922d:j===2?0x16687b:j%2?0xffecbc:0xfffdea;
     s.plate(a,b,c,.016,base,base);
     if(j<8)s.plate(c,d,b,.013,j%2?base:0xffe596,base);
   }
   s.plate([side*.065,0,-1.48],tip,[.1+side*.113,.021,-1.56],.019,0xfffbe8,0xffdc8d);
 }
 s.plate([-.032,.064,-.23],[.029,.064,-.23],tip,.032,edge,bronze);
 s.at(0,.034,-.148).lump(.101,.72,4,0x2acacb,0x186c8d);
 const blade=model(s,{crease:.16},root);
 const glow=gleam(0xffc24a,.63,.38,root);glow.position.set(.16,.015,-1.88);
 return {root,blade,glow};
}
const gripPoint=new THREE.Vector3();
function inHand(quill,actor,angle,pitch,roll){
 const node=actor.j.eR,root=actor.root;
 node.localToWorld(gripPoint.set(0,-.258,0));root.worldToLocal(gripPoint);
 quill.root.position.copy(gripPoint);quill.root.rotation.set(pitch,-angle,roll,'YXZ');
}
function ribbonTrail(parent,count,color){
 const g=new THREE.BufferGeometry(),p=[],uv=[],indices=[];
 for(let i=0;i<count;i++)for(let j=0;j<2;j++){
   p.push(0,0,0);uv.push(i/(count-1),j);
   if(i&&j){const k=i*2;indices.push(k-2,k-1,k,k,k-1,k+1);}
 }
 g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 g.setIndex(indices);
 const m=new THREE.ShaderMaterial({
   uniforms:{uTone:{value:new THREE.Color(color)},uOpacity:{value:1}},
   depthWrite:false,transparent:true,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
   vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 v;uniform vec3 uTone;uniform float uOpacity;
    void main(){
     float edge=smoothstep(.01,.74,v.y);
     float bright=smoothstep(.64,.96,v.y);
     vec3 c=mix(uTone,vec3(1.,.94,.76),bright);
     gl_FragColor=vec4(c,uOpacity*pow(1.-v.x,1.08)*edge*(.51+bright*.45));
     #include <colorspace_fragment>
    }`
 });
 const mesh=new THREE.Mesh(g,m);mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=15;parent.add(mesh);
 const a=new THREE.Vector3(),b=new THREE.Vector3(),rows=[];
 return {mesh,clear(){rows.length=0;mesh.visible=false;},sample(blade,now,live,hue){
   if(live){
     blade.localToWorld(a.set(0,0,-.25));parent.worldToLocal(a);
     blade.localToWorld(b.set(.16,0,-1.93));parent.worldToLocal(b);
     if(!rows.length||now>rows[0].at)rows.unshift({at:now,a:a.clone(),b:b.clone()});
   }
   while(rows.length>count||rows.length&&now-rows.at(-1).at>.155)rows.pop();
   mesh.visible=rows.length>1;if(!mesh.visible)return;
   m.uniforms.uTone.value.setHex(hue);
   const pos=g.attributes.position,tex=g.attributes.uv;
   for(let j=0;j<rows.length;j++){
     const {a,b,at}=rows[j],k=sat((now-at)/.155);
     pos.setXYZ(2*j,a.x,a.y,a.z);pos.setXYZ(2*j+1,b.x,b.y,b.z);
     tex.setX(2*j,k);tex.setX(2*j+1,k);
   }
   g.setDrawRange(0,(rows.length-1)*6);
   pos.needsUpdate=tex.needsUpdate=true;
 }};
}
/* Same clothes, paper folds and joint lengths as the exploring Tuck. Clone
   the joint tree so falling in a duel can never move the real save position. */
function courierDoll(parent,source=TK){
 const root=branch(parent),body=source.body.clone(true),pairs=new Map();
 body.visible=true;root.add(body);
 const pair=(a,b)=>{pairs.set(a,b);for(let i=0;i<a.children.length;i++)pair(a.children[i],b.children[i]);};
 pair(source.body,body);
 const j=Object.fromEntries(Object.entries(source.j).map(([name,obj])=>[name,pairs.get(obj)]));
 const cloth=paper({crease:.75});
 root.traverse(m=>{if(m.material===(source.cloth||tuckMat))m.material=cloth;});
 const scarf=new THREE.Mesh(new THREE.PlaneGeometry(1,1,22,1),ribbonMat());
 scarf.frustumCulled=false;scarf.castShadow=true;root.add(scarf);
 return {root,body,j,scarf,cloth};
}
function courtCourier(parent,source=TK){
 const doll=courierDoll(parent,source);
 const {root}=doll;
 const foot=contact(parent,2.34,1.76,.89);
 const blade=makeQuill(root),arc=ribbonTrail(parent,30,0xffc733);
 const light=gleam(0xffbd36,2.68,.7,root);light.position.y=1.16;
 return {...doll,foot,blade,arc,light};
}
const fightingTuck=courtCourier(court.root);
function liftHem(actor,flow,t){
 const o=actor.scarf.geometry.attributes.position;
 const pin=gripPoint.set(-.08,.444,.19);
 actor.j.torso.localToWorld(pin);actor.root.worldToLocal(pin);
 let {x,y,z}=pin;
 for(let i=0;i<=22;i++){
   const u=i/22,phase=5.4*t-7.2*u,w=.091;
   if(i){
     const dx=-.63+.3*Math.sin(phase*1.3)-.35*flow,dz=.69+.48*flow,dy=-.65+.7*flow+.29*Math.sin(phase);
     const length=(1.62+.4*flow)/22/Math.hypot(dx,dy,dz);
     x+=dx*length;y+=dy*length;z+=dz*length;
   }
   const a=.5+.39*Math.sin(phase);
   o.setXYZ(i,x+w*Math.sin(a),y+w*Math.cos(a),z+.012);
   o.setXYZ(i+23,x-w*Math.sin(a),y-w*Math.cos(a),z-.012);
 }
 o.needsUpdate=true;actor.scarf.geometry.computeVertexNormals();
}
function cutPose(key,u){
 // Torso windup, cut and follow-through use their own fractions of the swing.
 const k=SWORD_MOVES[key],hit=k.wind/k.span;
 const sweep=ss(hit-.23,hit+.25,u),weight=ss(0,.15,u)*(1-ss(.69,1,u));
 const wheel=key==='wheel',over=key==='heavy'||key==='finish';
 const side=key==='second'?-1:1;
 return {
   sweep,weight,
   reach:over?1.11:1.27,
   waist:(over?-.47+.89*sweep:side*(-.43+.97*sweep))*weight,
   tilt:(over?-.21+.83*sweep:.11+.21*Math.sin(sweep*Math.PI))*weight,
   angle:(over?.19-.39*sweep:side*lerp(1.37,-1.38,sweep)),
   pitch:over?lerp(1.65,-.27,sweep):wheel?.04:lerp(.46,-.18,sweep),
   spin:wheel?ss(0,.84,u)*TAU:0,
   roll:over?1.5:.25*side
 };
}
function poseFencer(d,t,actor=fightingTuck){
 const {p}=d,{root,body,j,cloth,blade,foot,light,arc}=actor;
 const progress=p.action?sat(p.age/SWORD_MOVES[p.action].span):0;
 const bob=Math.sin(t*3.72),step=p.moved*2.18,walk=sat(p.speed/5.6);
 const move=p.action,roll=move==='roll',cut=move&&move!=='mend'&&!roll;
 root.position.set(p.x,0,p.z);root.rotation.set(0,p.yaw,0);
 foot.position.set(p.x,.036,p.z);
 const hurt=ss(0,.28,p.hurt),ended=d.outcome==='lost';
 body.position.set(0,.727+.013*bob+.035*Math.abs(Math.sin(step))*walk,0);
 body.rotation.set(-.07+hurt*.52,0,0);body.scale.set(1,1,1);
 j.head.rotation.set(-.17+.032*bob,.13,.023);
 j.torso.rotation.set(.04+.17*walk,-.26,0);
 j.aL.rotation.set(.67-.53*walk*Math.sin(step),0,-.31);
 j.aR.rotation.set(.36+.24*walk*Math.sin(step),0,.46);
 j.eL.rotation.set(.69,0,.02);j.eR.rotation.set(.84,0,.22);
 for(const side of [-1,1]){
    const leg=j[side<0?'lL':'lR'],knee=j[side<0?'kL':'kR'];
    const lift=.74*side*Math.sin(step)*walk;
    leg.rotation.set(.28+side*.22+lift,0,.21*side);
    knee.rotation.set(-.48+.16*side-.44*Math.max(0,Math.cos(step)*side)*walk,0,0);
 }
 let angle=1.26,pitch=.12+bob*.039,twist=.36;
 let trail=false,flow=Math.min(1,.38+.56*walk),tint=0xffbe43;
 if(roll){
   const curve=Math.sin(Math.PI*progress);
   body.rotation.x=ss(0,.86,progress)*TAU;
   root.rotation.y=Math.atan2(-p.rollX,-p.rollZ);
   body.position.y=.72+.29*curve;
   j.head.rotation.x=.75*curve;
   j.lL.rotation.x=j.lR.rotation.x=1.27*curve;j.kL.rotation.x=j.kR.rotation.x=-1.47*curve;
   j.aR.rotation.x=j.aL.rotation.x=1.34*curve;
   angle=1.71;pitch=-.05;flow=1;
 }else if(move==='mend'){
   const k=Math.sin(progress*Math.PI);
   j.aL.rotation.set(.82,0,.33);j.aR.rotation.set(.68,0,-.28);
   j.eL.rotation.x=1.84;j.eR.rotation.x=1.56;
   j.head.rotation.x+=k*.46;body.position.y-=.076*k;
 }else if(cut){
   const q=cutPose(move,progress);
   j.torso.rotation.set(q.tilt,q.waist,-.16*(1-q.sweep));
   j.head.rotation.y=-q.waist*.61;
   j.aL.rotation.set(.88-.65*q.sweep,0,-.99);
   j.aR.rotation.set(q.reach+.22*q.weight,0,.43-.98*q.sweep);
   j.eR.rotation.set(.5,0,-.05);
   root.rotation.y+=q.spin;body.position.y-=.075*q.weight;
   angle=lerp(1.26,q.angle,q.weight);
   pitch=lerp(.11,q.pitch,q.weight);twist=q.roll;
   trail=q.sweep>.02&&progress<.79;flow=.94;
   tint=move==='gale'?0x22fafd:move==='finish'?0xff6b18:0xffad1d;
   if(move==='heavy'||move==='finish'){
     j.aL.rotation.set(1.43+.61*q.weight,0,.23);j.eL.rotation.x=.94;
     j.aR.rotation.x=1.38+.91*(1-q.sweep);
   }
 }
 if(cut&&!CALM){
   const spec=SWORD_MOVES[move],side=move==='second'?-1:1;
   const force=move==='finish'?1.25:move==='heavy'?1:move==='wheel'?.757:.556;
   const before=ss(0,spec.wind,p.age)*ss(spec.wind+.037,spec.wind-.096,p.age);
   const plant=ss(spec.wind-.071,spec.wind+.038,p.age)*ss(spec.span,spec.wind+.09,p.age);
   const pull=force*(before-plant);
   // The near foot takes the weight while the torso uncoils. Keep the
   // hit pose readable through the existing simulation stop.
   body.position.y-=force*(.067*before+.089*plant);
   body.position.z+=pull*.183;
   j.torso.rotation.z+=side*pull*.236;
   j.head.rotation.z-=side*pull*.164;
   j.lL.rotation.x+=force*(.349*before+.61*plant);
   j.kL.rotation.x-=force*(.368*before+.579*plant);
   j.lR.rotation.x-=force*.407*plant;
   twist+=side*.173*pull;
 }
 if(ended){
   body.position.y=.43;j.torso.rotation.set(.73,0,0);j.head.rotation.x=.3;
   j.lL.rotation.x=1.5;j.kL.rotation.x=-1.47;j.kR.rotation.x=-1.71;
   j.aR.rotation.x=.3;pitch=-.072;flow=.13;
 }
 cloth.emissive.setRGB((CALM?.078:.42)*hurt,.047*hurt,.012*hurt);
 blade.root.visible=move!=='mend'&&!roll;
 inHand(blade,actor,angle,pitch,twist);
 blade.root.scale.setScalar(move==='finish'?1.54:move==='heavy'?1.25:1);
 blade.blade.material.emissive.setHex(p.reward>0?0x994015:cut?0x5f290c:0x261905);
 blade.glow.material.opacity=p.reward>0?1:cut?.86:.4;
 blade.glow.scale.setScalar(p.reward>0?1.91:cut?1.05:.52);
 light.visible=!!(p.hurt>0||p.reward>0||move==='mend'||move==='gale');
 light.material.color.setHex(p.hurt>0?0xe03215:move==='mend'?0x62e48e:move==='gale'?0x21ecfd:0xffb53e);
 light.material.opacity=.54+.11*bob;
 liftHem(actor,flow,t);
 if(actor===fightingTuck)courtCoat(d,t,actor);
 arc.sample(blade.root,t,trail&&!CALM,tint);
}
