/* Blackfin at large. A deck vertex stores its distance from the stern,
   height off the deck and distance to port. Give the print the same
   two rib frames that carry the courier in ferrySpot. */
let ferryArt=null,ferrySignal=null;
function ferryPlanks(root){
 const s=new Sheet(false).at(0,0,0);
 const edge=0xec7132,lip=0xffd588,wood=0x311e36,blue=0x083354;
 const colors=[0x66404a,0x855451,0x713f43,0x77484a,0x8b5050];
 const rand=rng(7327);
 const floor=(x,z,w,l,y,c)=>s.quad([x-w,y,z-l],[x-w,y,z+l],[x+w,y,z+l],[x+w,y,z-l],c);
 for(let i=0;i<4;i++){
    const back=i?ferryGaps[i-1]+ferryHalf:-3.71;
    const fore=i<3?ferryGaps[i]-ferryHalf:ferryLength+1.624;
    const n=Math.ceil((fore-back)/.592),step=(fore-back)/n;
    for(let j=0;j<n;j++){
       const z=back+step*(j+.5);
       s.box(0,-.198,z,6.214,.396,step-.011,wood,colors[j%colors.length]);
       floor(0,z,1.625,step*.49,.013,j%3?0x0e4158:0x164963);
       for(const d of [-1,1]){
          // Stitched brass borders and painted ripple filigree.
          floor(1.63*d,z,.038,step*.5,.026,lip);
          floor(1.746*d,z,.036,step*.5,.022,edge);
          floor(1.98*d,z,.12,.036,.017,0xeca25d);
          floor(2.66*d,z,.215,.026,.017,0xb46b51);
          floor(2.13*d,z+.132,.065,.044,.017,0xeca25d);
          floor(d*(2.2+.47*rand()),z+.188,.21*rand(),.012,.019,0x502e40);
          s.box(3.04*d,-.108,z,.18,.49,step,0x9b2126,edge);
          s.box(3.12*d,-.393,z,.12,.094,step,0xf8ab42);
          s.box(2.975*d,.253,z,.096,.095,step+.013,0x85152b,0xf46b23);
          if(j%3===0||j===n-1){
             s.box(2.974*d,.124,z,.151,.69,.196,0xa82a23,lip);
             s.box(2.974*d,.38,z,.219,.093,.244,edge,lip);
             s.box(2.8*d,-.486,z,.178,.387,.387,wood);
          }
       }
       if(j%2===1){
          s.box(0,-.477,z,6.85,.229,.264,blue,0x175976);
          s.box(0,-.46,z,6.933,.049,.118,lip);
       }
       if(j%4===1&&fore-z>3.14){
          for(const d of [-1,1])s.tri([0,.064,z+.41],[d*.602,.064,z-.26],[0,.064,z-.027],0x7fbab6);
       }
    }
    for(const z of [back+.097,fore-.097]){
       s.box(0,.016,z,6.229,.086,.194,0xca4414,lip);
       s.box(0,-.269,z,6.26,.201,.191,blue,edge);
       for(const d of [-1,1]){
          const x=2.978*d;
          s.box(x,.414,z,.257,1.377,.239,0xad2625,edge);
          s.at(x,.751,z).ring(6,.172,0,.221,.169,0xffaf32,0xffdc83);
          s.ring(6,.221,.169,.118,.362,0xffed8b,0xffcb44);
          s.ring(6,.27,.369,.047,.532,edge,lip);
          s.at(0,0,0);
          s.tri([x,.666,z],[x+d*.473,-.468,z-.786],[x,.132,z],0xe73718);
       }
    }
    if(i<3){
       const a=ferryGaps[i]-2.824;
       for(const v of [-1,1]){
          floor(0,a+v*.52,2.839,.054,.06,lip);
          floor(0,a+v*.407,2.841,.029,.066,edge);
       }
       for(let j=-3;j<=3;j++){
          const x=j*.741,h=a+.025;
          for(const d of [-1,1])s.quad([x,.074,h+.344],[x+d*.315,.074,h-.061],
             [x+d*.315,.074,h-.317],[x,.074,h+.065],j===0?0xfffaca:0xffc743);
       }
    }
 }
 const u={row:{value:Array.from({length:19},()=>crewV())},rail:{value:Array.from({length:19},()=>new THREE.Vector2())},
    fold:{value:0},lamp:{value:crewV()},runner:{value:crewV()},stride:{value:ferryStep}};
 const mat=new THREE.ShaderMaterial({vertexColors:true,side:THREE.DoubleSide,uniforms:u,
    vertexShader:`uniform vec3 row[19];
       uniform vec2 rail[19];
       uniform float stride,fold;
       varying vec3 tint,deck;
       void main(){
          float rib=16.-position.z/stride;
          int i=int(clamp(floor(rib),0.,17.));
          vec3 p=mix(row[i],row[i+1],rib-float(i));
          float tuck=smoothstep(.0,.46,fold-.011*rib);
          p.xz+=(1.-tuck)*position.x*mix(rail[i],rail[i+1],rib-float(i));
          p.y+=position.y*(1.-tuck)-tuck*3.21;
          tint=color*(.702+.332*abs(normal.y));
          deck=position;
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
       }`,
    fragmentShader:`uniform vec3 runner,lamp;
       varying vec3 tint,deck;
       void main(){
          vec2 v=deck.xz;
          float dist=length((v-runner.xy)*vec2(1.,.727));
          float shadow=(1.-smoothstep(.05,.847+.17*runner.z,dist))*(1.-smoothstep(.7,3.91,runner.z));
          vec3 z=v.y-4.*vec3(1.,2.,3.)*${ferryStep.toFixed(6)};
          vec3 dx=v.x-vec3(1.18,-1.18,1.18);
          float g=dot(lamp,exp(-.214*(dx*dx+z*z)));
          float edge=exp(-2.1*abs(abs(v.x)-2.993));
          vec3 c=tint*(.971+.21*g-.68*shadow)+vec3(1.,.34,.042)*(.28*g+.183*edge);
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
       }`});
 const mesh=new THREE.Mesh(sheetGeo(s),mat);
 mesh.frustumCulled=false;root.add(mesh);
 return {mesh,u};
}
function ferrySkin(v,q,t){
 const {fin:r,deck}=v,m=r.mesh,h=q.bones[0];
 m.position.set(h.x,h.y,h.z);
 m.rotation.set(-h.pitch,h.yaw,h.roll,'YXZ');
 m.scale.setScalar(ferrySize);
 const v0=q.helm*STEP;
 finBend(r,t,.081+.066*Math.sin(t*2.481)+.36*ss(0,.913,v0)*ss(3,2,v0),.963,.1,.23);
 const inv=m.quaternion.clone().invert();
 for(let i=0;i<19;i++){
    const p=q.bones[i],b=r.j['rib'+i];
    b.position.set(p.x-h.x,p.y-h.y,p.z-h.z).applyQuaternion(inv).multiplyScalar(1/ferrySize);
    b.quaternion.setFromEuler(E3.set(-p.pitch,p.yaw,p.roll,'YXZ')).premultiply(inv);
    deck.u.row.value[i].set(p.x,p.deck,p.z);
    deck.u.rail.value[i].set(Math.cos(p.yaw),-Math.sin(p.yaw));
 }
 deck.u.fold.value=q.helm*STEP;
 deck.u.runner.value.set(-q.lane,q.s,q.phase==='deck'?Math.max(0,P.y-ferrySpot(q,q.s).y):6);
 deck.u.lamp.value.set(q.lit&1?.061:1,q.lit&2?.061:1,q.lit&4?.061:1);
 m.updateMatrixWorld(true);
}

function ferryGlass(bright=true){
 const s=new Sheet(false).at(0,0,0);
 const ink=0x531935,gold=0xffb328,red=0xcc250e;
 const light=bright?0xffffa2:0x5dede0,wax=bright?0xff9515:0x1b7990;
 const p=[[.042,-.731],[.317,-.561],[.498,-.343],[.581,.074],[.49,.401],[.263,.584],[.046,.642]];
 for(let k=1;k<p.length;k++){
    const [a,b]=p[k-1],[c,d]=p[k];
    s.ring(8,a,b,c,d,k===1?red:wax,k===1?gold:light,.181);
 }
 for(const [w,y] of [[.334,-.567],[.597,0],[.338,.508]]){
    s.ring(8,w+.026,y-.031,w+.026,y+.031,red,gold,.096);
 }
 s.ring(8,.424,.542,.209,.704,ink,red);
 s.ring(8,.14,.677,.065,.831,gold,red);
 s.ring(7,.082,-.782,.116,-.719,ink,gold);
 for(const d of [-1,1]){
    s.tri([0,-.743,0],[d*.071,-.738,0],[d*.128,-1.301,-.171],red);
    s.tri([d*.068,-.765,0],[d*.183,-1.061,-.164],[d*.141,-1.361,-.171],gold);
    const z=.594*d;
    s.quad([0,-.331,z],[.227,0,z],[0,.311,z],[-.227,0,z],ink);
    s.quad([0,-.244,z*1.013],[.163,0,z*1.013],[0,.241,z*1.013],[-.163,0,z*1.013],gold);
 }
 return s;
}
function ferryGate(root){
 const gate=branch(root),s=new Sheet(false);
 for(const d of [-1,1]){
    const x=2.319*d;
    s.at(x,0,0,0,0,-d*.071);
    s.box(0,2.12,0,.229,4.603,.226,0xc8331b,0xffac36);
    s.box(0,3.04,0,.261,.222,.258,0x661332);
    s.box(0,.542,0,.344,1.281,.353,0x1e2641,0xff9823);
    for(const y of [.098,.831,1.112,2.892,3.154,4.362])s.box(0,y,0,.352,.059,.353,0xffb535);
    s.ring(6,.236,4.483,.054,4.819,0xff4121,0xffcf54);
    s.at(0,0,0);
    const a=[d*3.447,4.893,0],b=[d*3.178,4.484,0],c=[0,4.142,0];
    s.plate(a,b,c,.314,0xb51822,0x4c1830);
    s.plate(a,c,[0,4.638,0],.35,0x182443,0xde7727);
    s.tri([d*1.567,3.412,0],[d*2.168,3.412,0],[d*2.189,1.613,-.21],0xdf2913);
    s.tri([d*1.569,3.413,0],[d*1.771,1.193,-.211],[d*1.921,2.118,-.156],0xff5914);
    s.tri([d*1.73,3.394,0],[d*1.838,3.394,0],[d*1.869,2.117,-.193],0xffb947);
 }
 s.box(0,3.688,0,6.137,.216,.187,0x7b1523,0xffb023);
 s.box(0,4.175,0,5.876,.273,.258,0xf33115,0xffb023);
 s.box(0,3.93,0,.851,.713,.347,0x0d2038,0xffb436);
 flatModel(s,gate);
 const bell=crewTailor('ferryBell',g=>g.joint(null,'root',0,0,0,finBell),0xeb7317);
 gate.add(bell.mesh);bell.mesh.position.set(0,3.91,-.182);bell.mesh.scale.setScalar(1.698);
 return {gate,bell};
}
function ferryBuild(){
 const root=branch(scene),fin=finRig(true);
 root.add(fin.mesh);
 const lamps=ferryGaps.map(()=>flatModel(ferryGlass(),root));
 return {root,fin,deck:ferryPlanks(root),...ferryGate(root),lamps,sea:root,
    birds:kindredFlight(root,1,9),lines:chaseInk(root,31,1560),shine:chaseGlows(root,32,158)};
}
function ferryHalo(v,p,r,a,col,t){
 const c=v.lines;
 let last;
 for(let j=0;j<=42;j++){
    const k=j*TAU/42+t*.782,side=r*Math.sin(k),h=r*Math.cos(k);
    const x=p.x+side*Math.cos(p.yaw),y=p.y+h,z=p.z-side*Math.sin(p.yaw);
    if(j)c.line(last.x,last.y,last.z,x,y,z,.031,.034,col,a);
    if(j%7===0&&j<42)c.star(x,y,z,.071,.171,0xffef97,a,k);
    last={x,y,z};
 }
}
function ferryLights(v,q,t){
 const {gate,bell,lines:c,shine:w}=v,helm=q.helm*STEP;
 const a=ferrySpot(q,ferryLength+1.383);
 const shrink=1-ss(.04,.492,helm);
 gate.scale.setScalar(shrink);
 gate.position.set(a.x,a.y-3.1*(1-shrink),a.z);gate.rotation.y=a.yaw;
 bell.mesh.rotation.z=.107*Math.sin(t*2.441)+.681*Math.sin(helm*10.262)*ss(2.57,0,helm);
 w.dot(a.x,a.y+2.726,a.z,4.73,0xff7613,.365*shrink);
 if(q.phase==='deck'&&ferryNear(q))ferryHalo(v,{...a,y:a.y+2.638},1.211,.76,0xffca44,t);
 for(let i=0;i<3;i++){
    const bit=1<<i,lit=!!(q.lit&bit),gold=!!(q.gold&bit),l=v.lamps[i];
    const p=ferrySpot(q,ferryGaps[i],ferryReach[i]);
    const u=lit?ss(0,27,q.tick-q.kindled[i]):1-shrink;
    const drift=u*(1-u);
    p.y+=3.201+.134*Math.sin(t*2.984+i)+u*4.68;
    p.x+=drift*Math.cos(p.yaw)*6.76;
    p.z-=drift*Math.sin(p.yaw)*6.76;
    const tint=gold?0xffb12f:0xff8e1d;
    l.position.set(p.x,p.y,p.z);l.rotation.set(.16*Math.sin(t+i),p.yaw,.14*Math.cos(t*2.284+i),'YXZ');
    l.scale.setScalar((1-u)*1.063);
    l.visible=u<1;
    if(!l.visible)continue;
    w.dot(p.x,p.y,p.z,6.567*(1+drift*3),tint,.693*(1-u));
    w.dot(p.x,p.y,p.z,2.841,0xffeca0,.891*(1-u));
    ferryHalo(v,p,1.174+drift*6.536,1-u,gold?0xfffdbd:0xffdf61,t);
    if(!q.calm){
       for(let j=0;j<12;j++){
          const h=(t*.64+j*.6463)%1,r=j*2.4+t;
          const x=p.x+Math.sin(r)*(.773+h),y=p.y+h*3.962-1.821,z=p.z+Math.cos(r)*.893;
          const k=Math.sin(h*Math.PI)*(1-u);
          c.star(x,y,z,.024,.118*(1+h),0xffcf56,k,r);
       }
    }
 }
}

function ferryFlock(v,q,t){
 const flock=v.birds,flight=q.phase!=='deck',help=!!q.reel;
 const n=flight?9:1;
 for(let i=0;i<n;i++){
    const d=i%2?1:-1;
    const p=q.phase==='deck'?ferrySpot(q,Math.min(ferryLength+.434,q.s+3.894),-1.927):
       {x:P.x,y:P.y,z:P.z,yaw:q.phase==='arrival'?ferryAxis:P.yaw+Math.PI};
    const a=p.yaw,u=i*2.436+t*1.693;
    const side=i?d*(3.377+.873*i)+Math.cos(u)*1.964:flight?2.34:0;
    const f=!flight?0:i?5.614+i*1.456+3.33*Math.sin(u*.75):3.186;
    const x=help?P.x+.813*Math.cos(u):p.x+Math.sin(a)*f+Math.cos(a)*side;
    const y=(help?P.y+4.617:p.y+(i?4.431+.691*i:2.918))+(i?2.16:.218)*Math.sin(u*1.413);
    const z=help?P.z+.731*Math.sin(u):p.z+Math.cos(a)*f-Math.sin(a)*side;
    const yaw=a+Math.PI+Math.sin(u)*.24;
    const pitch=Math.cos(u*1.413)*.18;
    const bank=(i?.374:.186)*Math.cos(u);
    const quat=Q4.setFromEuler(E3.set(pitch,yaw,bank,'YXZ'));
    const size=(i?.441:help?.738:.536)*ss(4.337,10.771,Math.hypot(x-camera.position.x,y-camera.position.y,z-camera.position.z));
    setInst(flock.flock,i,x,y,z,quat,size);
    flock.flap.setX(i,.927*Math.sin(i*4.484+t*13.81));
    if(!i){
       v.shine.dot(x,y,z,2.736,0xff5022,.291);
       if(help||q.tick<358){
          const k=help?ss(96,77,q.reel)*ss(0,16,q.reel):ss(358,196,q.tick);
          for(const wing of [-1,1]){
             const px=P.x+wing*.542*Math.cos(P.yaw),pz=P.z-wing*.542*Math.sin(P.yaw);
             v.lines.line(px,P.y+1.927,pz,x,y,z,.016,.025,0xff481b,k);
          }
       }
    }
 }
 flock.flock.count=n;flock.flock.instanceMatrix.needsUpdate=flock.flap.needsUpdate=true;
}
function ferryWater(v,q,t){
 const c=v.lines,w=v.shine,sky=q.helm*STEP;
 finBreakers(v,v.fin,t,{island:true,surge:q.calm?.11:.56+.171*Math.cos(t*2.33)});
 // The chine sheds two lines of gold foam from the cheek to the tail.
 for(const d of [-1,1]){
    let old;
    for(let i=0;i<=70;i++){
       const a=(i*.61+t*1.879)%1;
       const s=ferryLength-48*i/70;
       const width=3.741-.025*i+.26*Math.sin(.429*i+4.91*t);
       const p=ferrySpot(q,s,d*width);
       const y=waveAt(p.x,p.z,clock,SKY.u,SKY.rain,8)+.241;
       const k=ss(6,17,i)*ss(71,55,i)*ss(1.764,0,sky);
       if(old)c.line(old.x,old.y,old.z,p.x,y,p.z,.041,.14,0xaefafa,k*.681,k*.387);
       if(!q.calm){
          const x=p.x+d*a,z=p.z+.613*a;
          const h=y+Math.sin(a*Math.PI)*(.294+hash2(i,34)*1.535);
          c.star(x,h,z,.053,.14,0xffecb5,k*.711,t+i);
          c.line(x,h,z,x+d*.17,h+.253-a*.538,z+.24,.019,.071,0xe4fcff,k*.76);
          if(i%5===1)w.dot(x,h,z,1.674,0x08bafd,k*.613);
       }
       old={x:p.x,y,z:p.z};
    }
 }
}
function ferryBeckon(){
 if(ferrySignal)ferrySignal.root.visible=false;
 if(!journal.wick?.wake?.show||!canUseGifts()||!['play','pause','photo'].includes(mode)||
    P.z<134||P.z>227||unsent.crossing||paperBird.borrowed||wingGlass.active||passage||islandFlight())return;
 const p=guardiansHome[0],r=distanceTo(P,p);
 if(r>45)return;
 if(!ferrySignal){
    const root=branch(scene),lamp=flatModel(ferryGlass(),root),glow=gleam(0xff9128,4.678,.531,root);
    const bird=flatModel(kindredBird(false),root);
    bird.position.set(0,1.386,0);bird.scale.setScalar(.76);
    ferrySignal={root,lamp,glow,bird};
 }
 const {root,lamp,bird}=ferrySignal;
 root.visible=true;
 const t=CALM?0:clock;
 root.position.set(p.x-1.414,p.y+3.281+.173*Math.sin(2.693*t),p.z-.67);
 root.rotation.y=ferryAxis;
 lamp.rotation.z=.137*Math.sin(t*2.441);
 bird.rotation.set(.17*Math.cos(t*2),Math.PI,.134*Math.sin(t*4.361));
 root.scale.setScalar(ss(45,30,r)*ss(1.543,4.75,camera.position.distanceTo(root.position)));
}
function ferryDraw(){
 ferryBeckon();ferryHarbour();
 if(ferryArt)ferryArt.root.visible=false;
 const q=unsent.crossing;
 if(!q?.boat||q.isle||wingGlass.active||!['play','pause','photo'].includes(mode))return;
 const v=ferryArt??=ferryBuild(),t=q.tick*STEP;
 v.root.visible=true;v.lines.clear();v.shine.clear();
 const body=q.helm<628;
 v.deck.mesh.visible=q.helm<81;v.gate.visible=q.helm<59;v.fin.mesh.visible=body;
 if(body){
    ferrySkin(v,q,t);ferryLights(v,q,t);ferryWater(v,q,t);
 }else for(const lamp of v.lamps)lamp.visible=false;
 ferryFlock(v,q,t);
 v.lines.finish();v.shine.finish();
}
