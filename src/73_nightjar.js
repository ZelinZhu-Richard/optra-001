/* Night mail. Each half of the wing has a shoulder, a wrist and separate
   folded primaries. The saddle is the same red sealing wax as the satchel. */
function nightjarModel(){
 const root=branch(scene),frame=branch(root),neck=branch(frame,0,.025,-1.34);
 const dark=0x13223e,blue=0x20466a,sea=0x257977,light=0x63bbac,
    bone=0xfff0c2,red=0xcf3928,flame=0xffc353,sunrise=0xf27327;
 const card=()=>new Sheet(false).at(0,0,0);
 const skin=card(),head=card(),tail=card(),box=card();
 const feather=branch(frame,0,-.09,1.28);
 const wings=[];
 jewel(skin,0,0,0,.72,.605,2.12,dark,blue,10,.05);
 jewel(skin,0,-.19,-.36,.693,.514,1.54,bone,0xd89457,12);
 jewel(head,0,.17,-.36,.61,.55,.84,sea,dark,10);
 const beak=[0,.18,-1.44],chin=[0,.09,-1.04];
 for(const d of [-1,1]){
   // White brows, half moon cheeks and a reflective golden eye.
   const q=[.265*d,.227,-.882];
   head.tri(q,[0,.34,-.94],beak,flame).tri(q,beak,chin,sunrise);
   head.plate([.24*d,.3,-1.1],[.72*d,.44,-.42],[.76*d,.64,.43],.035,bone,flame);
   head.tri([.32*d,.03,-1],[.639*d,-.056,-.22],[.57*d,.152,-.84],bone);
   jewel(head,.472*d,.209,-.792,.13,.132,.126,flame,sunrise,8);
   jewel(head,.527*d,.193,-.865,.082,.084,.075,dark,0x110c20,7);
   paperEye(neck,.506*d,.251,-.898,0xffb744,.81);
   for(let j=0;j<3;j++){
     const u=j*.135;
     vane(head,[.12*d,.55-u*.26,-.55],[d*(.22+u),.72-u*.35,.34+u],.118,.053,blue,dark,flame);
   }
   skin.plate([.56*d,.26,-1.27],[.74*d,.34,.35],[.3*d,.26,1.67],.083,dark,sea);
   // Forked streamers and their smaller inner plumes.
   vane(tail,[.06*d,.075,-.25],[.42*d,.021,2.28],.46,.139,sea,light,flame);
   vane(tail,[.25*d,.09,-.58],[1.49*d,.092,2.94],.48,.13,blue,dark,bone);
   vane(tail,[.31*d,.17,-.18],[1.13*d,.19,2.05],.253,.098,red,sunrise,flame);
   const shoulder=branch(frame,d*.392,.19,-.39),wrist=branch(shoulder,d*2.14,.121,-.34);
   const panel=card(),tips=card(),mark=card();
   const leading=[d*2.18,.121,-.59],side=[d*2.16,.121,.88],a=[0,0,-.78],b=[0,-.14,1.72];
   panel.plate(a,leading,side,.075,sea,dark);
   panel.plate(a,side,b,.063,blue,dark);
   panel.tri([0,.035,-.69],[d*2.16,.157,-.535],[d*1.76,.169,-.193],flame);
   panel.tri([0,.038,-.497],[d*1.88,.155,-.114],[d*1.6,.152,.5],bone);
   for(let i=0;i<5;i++){
      const u=i/4;
      vane(panel,[d*(.19+u*1.38),.065,-.436+u*.25],
        [d*(1.01+u*1.55),.122,1.7-.41*u],.414,.111,i%2?sea:light,i%2?blue:sea,i===4?red:bone);
   }
   // A wax moon, set into the inside of each wing.
   mark.at(d*1.035,.26,.31).disc(16,.303,0,0x99291f).disc(16,.267,.01,red);
   stampWax(mark,'Moon',.233,.02,0xffdfa0,d<0);
   const apex=[d*2.97,.23,1.06];
   tips.plate([-.08*d,0,-.26],[d*1.49,.09,-.44],apex,.062,dark,sea);
   tips.plate([-.08*d,0,-.26],[0,.03,1.11],apex,.062,blue,dark);
   tips.tri([0,.037,-.185],[d*1.51,.124,-.416],[d*1.84,.148,.05],flame);
   for(let i=0;i<6;i++){
     const f=i/5;
     vane(tips,[d*f*1.2,.06+.077*f,-.04],
       [d*(.36+f*2.88),.035+.2*f,2.02-f*1.03],.50,.108,
       i%2?blue:dark,i%2?dark:blue,i===5?red:bone);
   }
   vane(tips,[0,.135,.14],[d*2.39,.266,.72],.297,.061,bone,flame,red);
   vane(tips,[.105*d,.15,.27],[d*1.82,.299,.907],.24,.05,red,sunrise,flame);
   jointModel(shoulder,panel,0,0,0,0x1a120b);jointModel(shoulder,mark,0,0,0,0x311503);
   jointModel(wrist,tips,0,0,0,0x141613);
   const lantern=branch(wrist,d*3.17,.23,.977);
   const star=card();
   jewel(star,0,0,0,.117,.135,.117,0xffca55,bone);
   flatModel(star,lantern);const lampGlow=gleam(0xff9e23,2.1,.86,lantern);
   wings.push({d,shoulder,wrist,lantern,light:lampGlow});
 }
 // The mail saddle is laced around the body. It stays level under Tuck.
 box.at(0,.48,.08).ring(12,.62,-.055,.59,.047,red).disc(12,.59,.047,red);
 box.ring(12,.59,.044,.58,.082,flame).disc(12,.565,.08,dark);
 box.disc(12,.446,.087,red);
 box.at(0,.047,-1.045,0,Math.PI/2).ring(14,.67,-.12,.636,.12,red,sunrise);
 box.ring(14,.667,-.12,.672,-.077,flame);
 jointModel(frame,skin,0,0,0,0x161319);jointModel(frame,box,0,0,0,0x150706);
 jointModel(neck,head,0,0,0,0x251607);jointModel(feather,tail,0,0,0,0x231816);
 const tailLight=gleam(0xff9230,2.53,.46,feather);tailLight.position.set(0,.19,1.07);
 root.visible=false;
 return {root,frame,neck,feather,wings};
}
const nightjar=nightjarModel();
function featherStream(){
 const count=25,g=new THREE.BufferGeometry(),pos=new Float32Array(count*6),indices=[];
 const spine=Array.from({length:count},()=>new THREE.Vector3());
 for(let i=1;i<count;i++){const a=2*i;indices.push(a-2,a-1,a,a,a-1,a+1);}
 g.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));
 g.setIndex(indices);
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0xffd074,transparent:true,opacity:.78,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
 scene.add(m);m.frustumCulled=m.visible=false;
 return {m,pos,spine};
}
const galeTrails=[featherStream(),featherStream()];
function traceWings(q,dt){
 for(let n=0;n<2;n++){
   const {m,pos,spine}=galeTrails[n],wing=nightjar.wings[n];
   const live=mode==='ferry'&&q.s>.45&&!CALM;
   if(!live){m.visible=false;continue;}
   wing.lantern.getWorldPosition(spine[0]);
   if(!m.visible)for(const p of spine)p.copy(spine[0]);
   m.visible=true;
   // Continuous relaxation down the thread keeps the tail length consistent
   // even if the screen alternates between 30, 60 and 120 refreshes per second.
   const a=1-Math.exp(-dt*41);
   for(let i=spine.length-1;i>0;i--)spine[i].lerp(spine[i-1],a);
   for(let i=0;i<spine.length;i++){
     const {x,y,z}=spine[i],w=.043*(1-i/spine.length);
     pos.set([x,y+w,z,x,y-w,z],i*6);
   }
   m.material.opacity=.7*ss(.45,.98,q.s);
   m.geometry.attributes.position.needsUpdate=true;
 }
}
function rideNightjar(dt){
 const N=nightjar;
 N.root.visible=mode==='ferry'&&!!voyage;
 if(!N.root.visible){for(const t of galeTrails)t.m.visible=false;return;}
 const {point:q,u,elapsed}=voyage;
 const beat=elapsed*5.3,flap=CALM?.04:Math.sin(beat),push=ss(0,.132,u)*(1-ss(.17,.309,u))+ss(.75,.9,u);
 const swell=CALM?0:Math.sin(beat-1.5)*.081*q.s;
 const pitch=CALM?.04:.235*(1-ss(.14,.35,u))-.186*ss(.71,.887,u)+swell*.54;
 const roll=CALM?0:q.bank+.041*Math.sin(beat*.43)*q.s;
 N.root.position.set(q.x,q.y+swell,q.z);
 N.root.rotation.set(pitch,q.yaw,roll,'YXZ');N.root.scale.setScalar(Math.max(.003,q.s));
 N.neck.rotation.set(-pitch*.63+.051*flap,roll*-.65,0);
 N.feather.rotation.set(.077*flap+.031,roll*.22,roll*-.42);
 for(const {d,shoulder,wrist,light} of N.wings){
    const spread=CALM?.093:.135+.048*Math.cos(elapsed*2.2);
    const flex=flap*(.11+.389*push);
    shoulder.rotation.set(0,d*(1-q.s)*-.41,d*(spread+flex+(1-q.s)*.8),'YXZ');
    wrist.rotation.set(.025,-d*.17,d*(.062+(.137+push*.21)*(CALM?0:Math.sin(beat-1.41))));
    light.material.opacity=.7+flap*.17;
 }
 const j=TK.j,s=q.s;
 TK.root.position.set(q.x,q.y+.583*s+swell,q.z);TK.root.rotation.set(pitch*.92,q.yaw,roll,'YXZ');
 TK.body.position.y=.76-s*.124+flap*.026;
 TK.body.rotation.set(-s*.08,0,-roll*.57);TK.body.scale.setScalar(1);
 j.torso.rotation.set(-.29*s,.06,-roll*.16);
 j.head.rotation.set(.22*s,roll*-.88,-roll*.21);
 const wave=Math.sin(elapsed*2.73)*.06;
 for(const [k,d] of [['L',-1],['R',1]]){
   j['l'+k].rotation.set((.41+d*.24)*s,0,.39*d*s);
   j['k'+k].rotation.x=-.79*s;
   j['a'+k].rotation.set(.42*s,0,d*(.16+1.11*s+wave));
   j['e'+k].rotation.x=.28+s*.138;
 }
 letter.grp.visible=false;tuckFoot.visible=false;
 traceWings(q,dt);
}
