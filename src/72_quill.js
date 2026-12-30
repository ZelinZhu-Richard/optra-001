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
 const blade=makeQuill(root),arc=courtRibbon(parent);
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
function poseFencer(d,t,actor=fightingTuck,oath=null){
 const {p}=d,{root,body,j,cloth,blade,foot,light,arc}=actor;
 const progress=p.action?sat(p.age/SWORD_MOVES[p.action].span):0;
 const bob=Math.sin(t*3.72),step=p.moved*2.18,walk=sat(p.speed/5.6);
 const move=p.action,roll=move==='roll',cut=move&&move!=='mend'&&!roll;
 root.position.set(p.x,0,p.z);root.rotation.set(0,p.yaw,0);
 foot.position.set(p.x,.036,p.z);
 const hurt=ss(0,.28,p.hurt),ended=d.outcome==='lost';
 body.position.set(0,.727+.013*bob+.035*Math.abs(Math.sin(step))*walk,0);
 body.rotation.set(-.07,0,0);body.scale.set(1,1,1);
 j.head.rotation.set(-.17+.032*bob,.13,.023);
 j.torso.rotation.set(.04+.17*walk,-.26,0);
 j.aL.rotation.set(.67-.53*walk*Math.sin(step),0,-.31);
 j.aR.rotation.set(.36+.24*walk*Math.sin(step),0,.46);
 j.eL.rotation.set(.69,0,.02);j.eR.rotation.set(.84,0,.22);
 for(const joint of [j.aL,j.aR,j.eL,j.eR])joint.scale.setScalar(1);
 for(const side of [-1,1]){
    const leg=j[side<0?'lL':'lR'],knee=j[side<0?'kL':'kR'];
    const lift=.74*side*Math.sin(step)*walk;
    leg.rotation.set(.28+side*.22+lift,0,.21*side);
    knee.rotation.set(-.48+.16*side-.44*Math.max(0,Math.cos(step)*side)*walk,0,0);
 }
 let angle=1.26,pitch=.12+bob*.039,twist=.36;
 if(actor.patch)actor.patch.visible=false;
 let mend=null,form=null,trail=false,flow=Math.min(1,.38+.56*walk),tint=0xffbe43;
 if(roll){
   root.rotation.y=Math.atan2(-p.rollX,-p.rollZ);
   courtTuck(body,j,progress);
   angle=1.71;pitch=-.05;flow=1;
 }else if(move==='mend'){
   mend=courtDarn(actor,p);
 }else if(move==='parry'){
   form=courtParryPose(actor,d);
   trail=form.sweep>.32&&form.sweep<.975&&!CALM;
   flow=.87;tint=0x59fff2;
 }else if(cut){
   const q=form=cutPose(move,progress);
   if(move==='dive'&&d.dive?.jump)courtDiveShape(d,q);
   courtFollow(actor,d,q);
   if(q.dive)courtDivePose(actor,d,q);
   angle=lerp(1.26,q.angle,q.weight);
   pitch=lerp(pitch,q.pitch,q.weight);
   twist=lerp(.36,q.roll,q.weight);
   trail=q.sweep>.015&&progress<(move==='wheel'?.94:.79);flow=.94;
   tint=move==='gale'?0x22fafd:move==='finish'?0xff6b18:0xffad1d;
   if(q.dive){
      trail=!!d.dive.stroke&&p.age>.388&&p.age<.912;
      tint=q.dive.gold?0xffda36:q.dive.slam?0xff7846:0x55f4ff;
   }
 }
 if(p.stun>0&&!ended)courtStumble(actor,p);
 if(ended){
   body.position.y=.43;j.torso.rotation.set(.73,0,0);j.head.rotation.x=.3;
   j.lL.rotation.x=1.5;j.kL.rotation.x=-1.47;j.kR.rotation.x=-1.71;
   j.aR.rotation.x=.3;pitch=-.072;flow=.13;
 }
 cloth.emissive.setRGB((CALM?.078:.42)*hurt,.047*hurt,.012*hurt);
 blade.root.visible=move!=='mend'&&!roll;
 inHand(blade,actor,angle,pitch,twist);
 const reach=form?.dive?.gold?.087+.423*ss(.462,.695,p.age):move==='finish'?.54:move==='heavy'?.25:move==='wheel'?.143:0;
 const extension=reach*(form?.weight||0);
 blade.root.scale.setScalar(1+extension);
 if(move==='partner'&&d.partner)partnerQuill(actor,d,form);
 else if(form?.parry)courtParryGrip(actor,form);
 else if(form)courtGrip(actor,d,form);
 if(oath?.thanks)courtReceive(actor,oath);
 else if(oath?.weight)courtSalute(actor,oath);
 blade.blade.material.emissive.setHex(p.reward>0?0x994015:cut?0x5f290c:0x261905);
 blade.glow.material.opacity=p.reward>0?1:cut?.86:.4;
 blade.glow.scale.setScalar(form?.dive?.high>.02?.784:p.reward>0?1.91:cut?1.05:.52);
 light.visible=!!(p.hurt>0||p.reward>0||move==='mend'||move==='gale');
 light.material.color.setHex(p.hurt>0?0xe03215:move==='mend'?0x62e48e:move==='gale'?0x21ecfd:0xffb53e);
 light.material.opacity=.54+.11*bob;
 liftHem(actor,flow,t);
 if(actor===fightingTuck){
    courtCoat(d,t,actor,form||oath||mend);
    quillSeals(blade,journal.duels,oath?.pending);
 }
 arc.sample(blade.root,t,trail,tint,move,p.age);
}
