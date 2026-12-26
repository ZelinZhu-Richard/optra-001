/* The two live couriers and up to two carbon copies share Tuck's cut
   paper geometry. Each has its own joints, hem, scarf and shadow. */
function yesterdayRibbon(parent,shade){
 const g=new THREE.BufferGeometry(),n=21,triangles=[],ink=[];
 const p=new THREE.BufferAttribute(new Float32Array((n+1)*9),3).setUsage(THREE.DynamicDrawUsage);
 const red=lin(shade),gold=lin(0xffc856);
 for(let i=0;i<=n;i++){
    const border=i===n-1;
    for(let j=0;j<3;j++){
       const c=border?gold:red;
       for(const x of c)ink.push(x*(j===1?1.04:j===0?.73:.59));
    }
    if(i===n)continue;
    for(let j=0;j<2;j++){
       const v=i*3+j;triangles.push(v,v+1,v+3,v+1,v+4,v+3);
    }
 }
 g.setIndex(triangles);g.setAttribute('position',p);g.setAttribute('color',new THREE.Float32BufferAttribute(ink,3));
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:true}));
 m.frustumCulled=false;parent.add(m);
 return (t,a)=>{
    const speed=sat(a.pace/7),length=a.child?.647+.374*speed:1.002+.593*speed;
    for(let i=0;i<=n;i++){
       const k=i/n,flutter=CALM?0:Math.sin(k*5.16-t*4.99+a.i);
       const dx=a.child?-.527+.092*flutter:.613+.256*flutter-1.04*k*a.turn;
       const x=.124+k*dx;
       const y=.455+(CALM?0:.081*k*Math.sin(7*k-4.2*t))-k*(.381-.417*speed);
       const z=.149+length*k;
       const twist=CALM?.33:.44*Math.cos(t*3.87-3*k),width=(a.child?.088:.127)-.031*k;
       p.setXYZ(i*3,x-width*twist,y-width,z);
       p.setXYZ(i*3+1,x+.012,y,z-(i===n?.137:.014));
       p.setXYZ(i*3+2,x+width*twist,y+width,z);
    }
    p.needsUpdate=true;
 };
}
function yesterdayPuppet(parent,role,i){
 const root=branch(parent),j={};
 const live=role==='now',guest=role==='friend';
 const colour=live?0xe82b19:guest?0xffb117:i?0xa463ff:0x15deef;
 const mid=guest?'vec3(1.,.47,.021)':i?'vec3(.272,.059,.684)':'vec3(.004,.224,.811)';
 const light=guest?'vec3(1.,.87,.24)':i?'vec3(.98,.69,1.)':'vec3(.422,.952,1.)';
 const m=live?paper({crease:.41,extra:'glow+=c*.046;'}):
  paper({crease:.263,extra:`
    float lum=dot(c,vec3(.278,.62,.102));
    vec3 tone=mix(${mid}*.561,${light},pow(lum,1.173));
    c=mix(c,tone,.918);
    glow+=tone*.149+${mid}*.036;
  `});
 // The island rig can hold a bobbin or wear a ceremonial sash.
 // Copy only the joints and the original paper attached to them.
 const parts=new Map(Object.entries(TK.j).map(([name,node])=>[node,name]));
 function visit(src,parent){
    const dst=src.clone(false);parent.add(dst);
    if(parts.has(src))j[parts.get(src)]=dst;
    dst.visible=true;
    if(src.isMesh){dst.material=m;dst.castShadow=true;}
    for(const child of src.children)
       if(parts.has(child)||TK.pieces.has(child))visit(child,dst);
    return dst;
 }
 const body=visit(TK.body,root);
 body.visible=true;body.scale.setScalar(1);body.rotation.set(0,0,0);
 const ribbon=yesterdayRibbon(j.torso,colour);
 const shade=contact(parent,2.76,2.17,.86);
 const thread=new Sheet(false);
 clockRing(thread,0,0,0,.782,.096,colour,36);
 thread.tri([-.23,0,-.816],[.23,0,-.816],[0,0,-1.169],colour);
 const ring=flatModel(thread,parent);
 const tip=new Sheet(false);
 jewel(tip,0,0,0,.171,.301,.171,0xffffff,colour);
 const marker=flatModel(tip,parent);
 return {root,body,j,ring,marker,ribbon,shade,m,role,i};
}
function poseYesterdayActor(r,a,q,t,alpha=1){
 const {root,body,j,ring,shade,marker}=r;
 const sp=sat(a.pace/YDAY_SPEED),leap=a.foot<0,k=ss(0,10,a.touch);
 const tiny=a.fell?0:ss(0,.24,alpha);
 root.visible=marker.visible=tiny>.003;
 shade.visible=ring.visible=false;
 if(!root.visible)return;
 const other=q?q.actors.slice(q.copies.length):[];
 const overlap=r.role==='copy'&&other.some(p=>yesterdayDist(a,p)<.792&&Math.abs(a.y-p.y)<.71);
 const size=(!q?1:r.role==='copy'?1.28:1.347)*tiny*(overlap?.68:1);
 root.position.set(a.x,a.y,a.z);
 root.scale.setScalar(size);root.rotation.y=a.yaw;
 const step=Math.sin(a.stride),hop=leap?1:0;
 const sway=Math.sin(t*2.76+a.i)*.026;
 body.position.set(0,.758+(leap?0:.071*Math.abs(step)*sp+sway)-k*.077,0);
 j.torso.rotation.set(-sp*.184+.093*hop+.067*sway,step*.19*sp,-.16*a.turn);
 j.head.rotation.set(.043+.19*hop-.053*step*sp,a.turn*.28,.066*step*sp);
 for(const [name,s] of [['L',1],['R',-1]]){
    const x=step*sp*s;
    j['a'+name].rotation.set(leap?-.49:-x*.817,0,-s*(leap?1.176:.179+.171*sp));
    j['e'+name].rotation.set(.253+.372*sp,0,0);
    j['l'+name].rotation.set(leap?.61+.391*s:.852*x,0,0);
    j['k'+name].rotation.x=leap?-.866-.152*s:-.082-.652*Math.max(0,-x)-.211*k;
 }
 r.ribbon(t,a);
 if(!q){marker.visible=false;return;}
 const floor=yesterdayUnder(q,a,a.y+.331,-10);
 if(floor.i>=0){
    const height=a.y-floor.y;
    ring.visible=shade.visible=!overlap;
    ring.position.set(a.x,floor.y+.101,a.z);ring.rotation.y=a.yaw;
    ring.scale.setScalar(size*.913);
    shade.position.set(a.x,floor.y+.088,a.z);shade.material.opacity=.798*(1-ss(0,4,height));
    shade.scale.setScalar(size);
 }
 marker.visible=!overlap&&(r.role==='copy'||q.duo);
 marker.position.set(a.x,a.y+2.911+.064*Math.sin(4.47*t),a.z);
 marker.rotation.y=t;
}
