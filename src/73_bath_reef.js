/* Botanical plates. A garden consists of a few hand-cut profiles grouped
   into inflorescences. They all bend in the same current, bending most
   near the tips. The sub pushes the soft leaves out of its path. */
function reefKelp(k){
 const S=new Sheet(false),random=rng(1043+k*92);
 const palettes=[
    [0x155d48,0x389459,0x78c368,0xb9ed83],
    [0x086261,0x0c897a,0x18bd90,0x75ffba],
    [0x3f3776,0x824da4,0xb064b1,0xe4a6dc]
 ];
 const [basal,mid,rim,tips]=palettes[k];
 for(let i=0;i<6;i++){
    const a=TAU*i/6+.63*random();
    const h=1.34+random()*3.36;
    const w=.142+random()*.223;
    const k=.13+random()*.98;
    const phase=random()*4.36;
    S.at(.18*Math.cos(a),0,-.18*Math.sin(a),a);
    const leaf=(u,t)=>{
       const v=u*.65+.35*Math.sin(2.36*u);
       const radius=Math.pow(Math.max(0,Math.sin(Math.PI*u)),.56)*w;
       const turn=phase+u*1.79;
       return [k*v+Math.sin(phase+u*6.7)*.227+t*radius*Math.cos(turn),
          h*u-.09*t*t,.16*Math.sin(phase+u*7.9)+t*radius*Math.sin(turn)];
    };
    let A=leaf(0,-1),B=leaf(0,1);
    for(let j=1;j<=6;j++){
       const p=leaf(j/6,-1),q=leaf(j/6,1);
       const hue=j===1?basal:j<4?mid:j<6?rim:pearlPaint(tips,.215);
       if(j===1)S.tri(A,p,q,hue);
       else if(j===6)S.tri(A,B,p,hue);
       else S.quad(A,p,q,B,hue);
       A=p;B=q;
    }
 }
 return S;
}
function reefFan(k){
 const S=new Sheet(false),rand=rng(888+k);
 const [root,arm,tip,mouth]=[
    [0x962957,0xe6424f,0xff6362,0xffb457],
    [0x7f4057,0xe66a26,0xff9e47,0xffe48c],
    [0x63326f,0xc14d93,0xff66ae,0xffbadc]
 ][k];
 // Each segment is an open triangular tube. The soft lips glow.
 function polyp(base,a,b,length,width,n){
    const x=base[0]+length*Math.sin(a),y=base[1]+length*Math.cos(a),z=base[2]+length*Math.sin(b);
    const end=[x,y,z];
    const spread=(p,r,i)=>{
       const t=i*TAU/3+.42,w=Math.cos(t)*r;
       return [p[0]+Math.cos(a)*w,p[1]-Math.sin(a)*w,p[2]+Math.sin(t)*r];
    };
    const rgb=n>2?root:n>1?arm:n?tip:pearlPaint(mouth,.86);
    for(let i=0;i<3;i++){
       const p=spread(base,width,i),q=spread(base,width,i+1);
       const r=spread(end,width*.74,i),s=spread(end,width*.74,i+1);
       S.quad(p,q,s,r,rgb);
       if(!n)S.tri(r,s,[x+.095*Math.sin(a),y+.095*Math.cos(a),z],pearlPaint(mouth));
    }
    if(!n)return;
    const t=(rand()-.48)*.57,fan=rand()*.62+.31;
    const rep=n>2?3:2;
    for(let i=0;i<rep;i++){
       const u=i/(rep-1)*2-1;
       polyp(end,clamp(a*.743+t+fan*u,-1.37,1.37),b*.58+.56*(rand()-.51),length*(.67+.26*rand()),width*.684,n-1);
    }
 }
 polyp([0,-.17,0],0,0,.69,.177,3);
 return S;
}
function reefFungus(k){
 const S=new Sheet(false),random=rng(3141+k);
 const [base,face,fillet]=[
    [0x485278,0xeb6749,0xffb86d],[0x43596b,0x169e83,0x52ffcb],[0x544368,0x8772f4,0xa4e6ff]
 ][k];
 S.lump(.86,.533,856,base);
 for(let i=0;i<5;i++){
    const a=TAU*i/5,h=.19+random()*.67,r=.338+random()*.43;
    S.at(.49*Math.cos(a),h,-.49*Math.sin(a),a,0,-.25);
    const v=(t,g,y)=>[Math.cos(t)*g*r,y+(.081*Math.sin(t*2+.43*i)+.045*Math.sin(5*t))*g,Math.sin(t)*g*r];
    for(let l=0;l<8;l++){
       const p=TAU*l/8,q=TAU*(l+1)/8;
       S.tri([0,-.34,0],v(p,1,-.07),v(q,1,-.07),base);
       S.quad(v(p,1,-.07),v(q,1,-.07),v(q,1,.01),v(p,1,.01),pearlPaint(fillet,.78));
       S.tri([0,.11,0],v(p,1,.01),v(q,1,.01),face);
    }
 }
 return S;
}
function pressColony(s,art,transforms,material,range=83){
 if(!transforms.length)return;
 const m=new THREE.InstancedMesh(wetGeometry(art),material,transforms.length);
 m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 m.frustumCulled=false;
 s.live.add(m);
 s.banks.push({transforms,m,range});
}
function thinReef(s){
 const eye=s.lens.position;
 if(s.reefEye&&eye.distanceToSquared(s.reefEye)<12&&s.reefLow===s.u.uSmall.value)return;
 if(!s.reefEye)s.reefEye=eye.clone();else s.reefEye.copy(eye);
 s.reefLow=s.u.uSmall.value;
 for(const {m,transforms,range} of s.banks){
    let n=0;
    const r=range*(s.reefLow ? .742 : 1);
    for(const t of transforms){
       const v=t.elements;
       if((eye.x-v[12])**2+(eye.y-v[13])**2+(eye.z-v[14])**2<r*r)m.setMatrixAt(n++,t);
    }
    m.count=n;m.visible=n>0;
    m.instanceMatrix.needsUpdate=true;
 }
}
function drawSeaGarden(s){
 const {map}=s,random=rng(290941),m=new THREE.Object3D();
 s.banks=[];
 const plants=Array.from({length:10},()=>[]);
 const place=(i,x,y,z,r,yaw,roll=0)=>{
    m.position.set(x,y,z);m.scale.setScalar(r);
    m.rotation.set(0,yaw,roll,'YXZ');
    m.updateMatrix();
    plants[i].push(m.matrix.clone());
 };
 // Reef gardens cluster on folds and masonry. Leave the approach,
 // interiors and the resonating core of the Glass Choir open.
 function clump(x,z,wet=false,w=1){
    const y=basinFloor(map,x,z),tall=y< -58,style=tall?2:x>58?0:z< -76?2:1;
    if(y>-8)return;
    const n=wet?10:5;
    place(9,x,y-.046,z,w*(1.24+random()*1.21),random()*TAU);
    for(let j=0;j<n;j++){
       const a=TAU*j/n+random()*.81,r=.78+random()*2.383;
       const u=x+Math.sin(a)*r,v=z+Math.cos(a)*r,b=basinFloor(map,u,v);
       const pick=random();
       const type=j===0||pick<.57?0:pick<.83?3:6;
       const pigment=type===3?(random()<.62?(style===2?2:0):1):style;
       const h=type===0?1.22:type===3?1.53:1.48;
       place(type+pigment,u,b-.046,v,w*(.42+random()*.82)*h,random()*TAU);
    }
 }
 for(let i=0;i<1628;i++){
    const x=random()*416-208,z=random()*416-208;
    if(Math.hypot(x,z)>216||deepside({x,z},NAUTILUS_HOME)<24)continue;
    if(fbm(x*.056,z*.056)<.529&&random()<.7)continue;
    clump(x,z,false,.77+random()*.562);
 }
 for(const o of map.walls){
    for(const side of [-1,1]){
       const v=submergedFrame(o,o.u*side,o.v,o.w*side*.762);
       clump(v.x,v.z,true,o.kind==='arch'?1.85:1.18);
       if(o.kind==='house'){
          const a=submergedFrame(o,side*(o.u+.18),o.v-o.roof,side*o.w*.42);
          for(let i=0;i<4;i++){
             const p=submergedFrame(o,(o.u+.19)*side,o.v-o.roof-3.56*i,side*o.w*.42);
             if(p.y>o.floor+.38)place(6+(o.theme+1)%3,p.x,p.y-.16,p.z,.61+random()*.72,o.yaw,-side*.17);
          }
          if(o.variant%3===0){
             place(o.theme%2?1:0,a.x,a.y,a.z,.74+random()*.756,o.yaw);
             place(3+o.theme%3,a.x,a.y,a.z,.704+random()*.823,o.yaw);
          }
       }else if(o.kind==='arch'||o.kind==='watch'){
          for(let i=0;i<8;i++){
             const angle=random()*TAU,r=o.u-.042;
             const x=o.x+Math.cos(angle)*r,z=o.z-Math.sin(angle)*r,y=o.y+o.v*(random()*1.8-.921);
             place(i%3===0?3+(i%2):7,x,y,z,.76+random(),angle,-.716);
          }
       }
    }
 }
 for(let i=0;i<26;i++){
    const a=i*2.3999,r=5.07+14.93*random();
    clump(-6+Math.cos(a)*r,184+Math.sin(a)*r,true,1.16+random());
 }
 const reef=saltPaint(s,{color:`
    float h=max(0.,local.y);
    float ph=vPoint.x*.216+vPoint.z*.152-vPoint.y*.325+uTime*1.46;
    vec3 push=vPoint-uHull;
    float k=1./(1.+.35*dot(push,push));
    vPoint.xz+=(vec2(sin(ph)+.4,sin(1.37*ph)*.48)*.124+push.xz*k*(.77+.29*uJet))*h;
    vPoint.y-=.286*k*h;
    vTint.rgb*=1.+.086*sin(ph+1.71);
 `});
 for(let k=0;k<3;k++){
    pressColony(s,reefKelp(k),plants[k],reef,102);
    pressColony(s,reefFan(k),plants[3+k],reef,83);
    pressColony(s,reefFungus(k),plants[6+k],s.stone,75);
 }
 const rock=new Sheet(false);
 rock.lump(1,.61,130,0x4d6980,0x444361);
 pressColony(s,rock,plants[9],s.stone,123);
}
