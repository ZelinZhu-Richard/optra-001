/* The abandoned walk is a physical figure in the island. Its flight path
   is history, but its blue canopy reads the wind where it is now. The
   four strings travel from the copied wrists to their own cloth grid. */
function thoughtLeaf(actor){
 const grp=branch(actor.root,0,1.98,0);
 const geometry=new THREE.PlaneGeometry(leafWidth,leafChord,leafNX,leafNZ)
    .rotateX(-Math.PI/2).toNonIndexed();
 const material=new THREE.ShaderMaterial({
    side:THREE.DoubleSide,
    vertexShader:`varying vec2 at;
    void main(){at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 at;
    void main(){
       vec2 p=abs(at-.5);
       float d=max(p.x,p.y);
       vec3 ink=mix(vec3(.009,.059,.283),vec3(.053,.46,.69),abs(2.*p.x-.6));
       float tooth=mod(floor((at.x+at.y)*19.),2.);
       float edge=smoothstep(.467,.474,d)*(.23+.63*tooth);
       float seam=1.-smoothstep(.004,.012,abs(p.x-.247));
       float fold=1.-smoothstep(.003,.009,abs(p.x-p.y-.044));
       float ring=1.-smoothstep(.004,.009,abs(length((at-.5)*vec2(1.407,1.))-.176));
       float star=1.-smoothstep(.282,.343,sqrt(p.x)+sqrt(p.y));
       float trim=1.-smoothstep(.001,.005,abs(d-.448));
       vec3 c=mix(ink,vec3(.49,.944,.97),max(max(seam*.264,fold*.697),max(trim,edge)));
       c=mix(c,vec3(1.,.777,.289),max(ring,star));
       gl_FragColor=vec4(c,1.);
       #include <colorspace_fragment>
    }`
 });
 const mesh=new THREE.Mesh(geometry,material),p=geometry.attributes.position;
 mesh.frustumCulled=false;grp.add(mesh);grp.visible=false;
 const leaf={grp,mesh,base:letter.base,W:leafWidth,D:leafChord,open:1};
 const cable=makeBridle(leaf,actor.j,true),cloth=makeCanopy(),air={};
 let last=-1,yaw=0;
 return (a,tick)=>{
    grp.visible=actor.root.visible&&a.state==='glide';
    if(!grp.visible){cloth.initialized=false;last=-1;return;}
    const dt=last<0?0:(tick-last)*STEP;
    const bank=dt>0&&dt<.153?clamp(angDiff(a.yaw,yaw)/dt,-4,4):0;
    if(dt<0||dt>.15)cloth.initialized=false;
    if(!cloth.initialized||dt!==0){
       yaw=a.yaw;last=tick;
       airAt(a.x,a.y+1.31,a.z,air);
       const drift=(a.vx-air.x)*Math.cos(a.yaw)-(a.vz-air.z)*Math.sin(a.yaw);
       const bankTo=clamp(bank*.1+drift*.022,-.47,.47)*(CALM?.42:1);
       grp.rotation.x=clamp(.241-a.dive*.694-a.flare*.269+a.vy*.011,-.57,.492);
       grp.rotation.z=cloth.initialized?damp(grp.rotation.z,bankTo,7.87,dt):bankTo;
       grp.updateWorldMatrix(true,false);
       readCanopy(cloth,grp.matrixWorld.elements,{air,vx:a.vx,vy:a.vy,vz:a.vz,wet:a.wet},airAt,CALM);
       advanceCanopy(cloth,dt);
       pressLeaf(cloth,letter.table,p.array,1,0,0);p.needsUpdate=true;
    }
    cable();
 };
}
function thoughtMarks(root){
 const s=new Sheet(false);
 jewel(s,0,0,0,.079,.036,.167,0xffffff,0xc0f4ff,5);
 const m=new THREE.InstancedMesh(sheetGeo(s),new THREE.MeshBasicMaterial({vertexColors:true}),256);
 const tint=new THREE.Color();
 m.frustumCulled=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);root.add(m);
 return (a,t)=>{
    const w=thought,e=w.echo,active=w.active,span=active?w.count-1:e.route.length-1;
    const at=i=>active?thoughtCell(i):e.route[i];
    const mark=active?w.cursor:e.tick;
    let i=0,prior=null;
    const first=active?0:Math.max(0,mark-117),last=active?span:Math.min(span,mark+142);
    for(let n=first;n<=last;n+=4){
       const b=at(n);
       if(!prior){prior=b;continue;}
       const dx=b.x-prior.x,dy=b.y-prior.y,dz=b.z-prior.z,len=Math.hypot(dx,dy,dz);
       if(len<.388)continue;
       prior=b;
       // Do not stitch a line across a door in Facing Pages.
       if(len>2.9||distanceTo(b,P)<.426)continue;
       const past=active?n<mark:n>mark;
       const size=active?1:1-ss(58,150,Math.abs(n-mark));
       if(size<.041)continue;
       Q4.setFromUnitVectors(V3.set(0,0,1),S3.set(dx,dy,dz).normalize());
       const fleck=n%20===0;
       setInst(m,i,b.x,b.y+.253,b.z,Q4,(fleck?1.287:.878)*size);
       m.setColorAt(i++,tint.setHex(past?(fleck?0xddffff:0x00cfff):(fleck?0xfffaf0:0xffb628)));
    }
    if((w.shine>0||w.release>0)&&!active&&!CALM){
       const met=w.shine>0,k=met?1-w.shine/1.163:1-w.release/.79;
       for(let j=0;j<24;j++){
          const theta=j*2.399+k*(met?-4.27:4.44);
          const r=.3+(met?1.85*(1-k):k*2.27)*(.5+.5*hash2(j,12));
          const h=.28+k*(.478+hash2(j,73)*2.348)+.383*Math.sin(3.142*k);
          Q4.setFromEuler(E3.set(k*6.12,theta+.912,theta*2.76));
          setInst(m,i,P.x+Math.sin(theta)*r,P.y+h,P.z+Math.cos(theta)*r,Q4,
             Math.sin(k*Math.PI)*(.51+.47*hash2(j,46)));
          m.setColorAt(i++,tint.setHex(j%2?0xfff8df:met?0xffbf2a:0x28e7fa));
       }
    }
    m.count=i;m.visible=i>0;
    if(i)m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
 };
}
let thoughtTheatre=null;
function thoughtFigure(){
 const root=branch(scene);
 const r=yesterdayPuppet(root,'copy',0),leaf=thoughtLeaf(r),trace=thoughtMarks(root);
 return {root,paint:(a,t,tick,life)=>{
    const climb=a.state==='climb',fly=a.state==='glide',wet=a.state==='swim';
    const alpha=life*ss(.26,.86,distanceTo(P,a));
    const k={...a,i:0,turn:0,touch:0,foot:a.state==='ground'?0:-1,pace:a.speed};
    poseYesterdayActor(r,k,null,a.clock,alpha*.24);
    if(r.root.visible){
       const {body,j}=r;
       body.rotation.x=fly?-.51-a.dive*.45:wet?-1.06:climb?-.165:0;
       body.rotation.z=0;
       if(wet)body.position.y=.85;
       if(fly||climb||wet){
          j.head.rotation.x=fly?.49:wet?.927:.581;
          j.torso.rotation.set(0,0,0);
          for(const [b,side] of [['L',1],['R',-1]]){
             const phase=side*Math.sin(a.clock*6.876);
             j['a'+b].rotation.set(fly?3.094:climb?2.15+.79*phase:.85+phase,0,-side*(fly?.451:climb?.177:1.293));
             j['e'+b].rotation.x=fly?.26:.746;
             j['l'+b].rotation.x=fly?-.386+phase*.084:climb?.893+.44*phase:phase*.61;
             j['k'+b].rotation.x=climb?-1.176-.327*phase:-.256;
          }
       }
       r.m.userData.u.uFx.value.z=CALM?.041:.075+.041*Math.sin(t*4.1);
    }
    leaf(a,tick);trace(a,t);
 }};
}
function drawThought(t){
 const e=thought.echo,active=thought.active;
 if(!(active||e)||mode!=='play'&&mode!=='photo'){
    if(thoughtTheatre)thoughtTheatre.root.visible=false;
    return;
 }
 const g=thoughtTheatre||(thoughtTheatre=thoughtFigure());
 g.root.visible=true;
 const n=active?0:e.tick,last=active?0:e.route.length-1;
 const a=active?thoughtCell(0):e.route[Math.min(n,last)];
 g.paint(a,t,n,1-ss(last,last+93,n));
}
