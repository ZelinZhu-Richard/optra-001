/* On the last leg of her night route the travelling library sails
   across the notch above the mountain. She is the same whale we can
   visit after dark, with a clock belonging to the recorded flight. */
function eddaLens(q){
 if(!q.open||q.t>5.657||CALM)return;
 const stage=q.t-eddaOffset(q);
 const up=ss(.347,1.178,q.t-q.opened)*ss(1.507,2.782,stage);
 const hold=ss(5.657,4.224,q.t)*ss(5.362,3.822,stage);
 camera.rotateX(.098*up*hold);
 camera.updateMatrixWorld();
}
function eddaDawnPath(t){
 const u=t-3.28,v=u-.62;
 const x=-48.95*u+1,z=-72.5+9*v*v;
 // Crest above the lantern. Bound the descent at both ends of
 // the arc so the tail also clears the outer islands.
 const h=u-.162,r=1/(1+.205*h*h);
 const y=137.45-8.31*h*h*r;
 const pitch=Math.atan2(-16.62*h*r*r,Math.hypot(48.95,18*v));
 const yaw=Math.atan2(-48.95,18*v);
 return {x,y,z,pitch,yaw,roll:-.017+.128*Math.sin(u*1.7-.368),scale:1.292};
}
function eddaDawnBank(a,f,q){
 const t=q.t;
 f.spray=null;
 if(a.libraryInk)a.libraryInk.root.visible=false;
 if(!q.open||t>=7.42||CALM){
    if(a.edda)a.edda.root.visible=false;
    return;
 }
 const rig=a.edda??=crewBindLibrary({sc:a.root});
 const {root,flap,illuminate,clock,veil}=rig;
 const run=f.board?.head?.run;
 const read=f.spray=eddaMoment(q,run?eddaRead(run):f.spout?.note);
 const o=eddaDawnPath(read.stage);
 const answer=ss(0,.371,read.age)*ss(1.606,.447,read.age)*(read.grade===2?1:.58);
 // Turn toward the player, then straighten before the flukes
 // sweep past the lamp house, even for a very late reply.
 const glance=answer*ss(4.563,3.782,read.stage);
 o.pitch+=.157*glance;
 o.yaw-=.203*glance;
 o.roll-=.248*answer;
 o.y+=2.83*answer;
 root.visible=true;
 root.position.set(o.x,o.y,o.z);
 root.rotation.set(-o.pitch,o.yaw,o.roll,'YXZ');
 root.scale.setScalar(o.scale);
 clock.value=t+.713*answer;
 veil.value=ss(.047,.562,t-q.opened)*ss(7.42,6.21,t);
 // Roll up the far fin as she banks over the top of the tower.
 const lift=ss(1.046,2.536,read.stage)*ss(5.077,3.541,read.stage);
 flap(clock.value+2.809,lift*(.806-o.roll));
 const n=read.grade===2?15:8;
 const count=read.grade?Math.min(n,1+Math.floor(read.age/.026)):0;
 illuminate(t,(1<<count)-1,!!read.grade,read.grade?ss(1.03,0,read.age):0);
 root.updateMatrixWorld(true);
}

function eddaFirstStar(rig,m,q){
 const stage=q.t-eddaOffset(q);
 const u=ss(2.013,2.993,stage);
 if(u>=1)return;
 const crown=rig.lights[0].parent.getWorldPosition(crewV());
 const arc=Math.sin(u*Math.PI);
 m.root.visible=u>0;
 m.root.position.lerp(crown,1-u);
 m.root.position.y+=6.34*arc;
 m.root.scale.multiplyScalar(ss(0,.96,u));
}

function eddaInk(parent){
 const root=branch(parent);
 return {root,ink:chaseInk(root,9,882),glow:chaseGlows(root,10,64)};
}
// The brass sextant swings in front of her library. Let the same
// star leave it, cross the cloud sea, and settle on its scoring plane.
function eddaCall(v,a,m,crown){
 const {ink,glow}=v;
 const star=a.marks[0].root.position;
 const split=ss(1.991,3.059,m.stage);
 if(split>0&&split<1){
    for(let j=-1;j<=1;j++){
       const knot=(u,p)=>{
          const r=Math.sin(u*Math.PI);
          const turn=6.11*u-11*m.stage;
          p.x=lerp(star.x,crown.x,u)+r*(j*2.721)*Math.cos(turn);
          p.y=lerp(star.y,crown.y,u)+r*(3.447+j*2.22*Math.sin(turn));
          p.z=lerp(star.z,crown.z,u)-r*4.263;
       };
       const weight=Math.sin(split*Math.PI);
       ink.trail(knot,18,.167*weight,j?0xff9b26:0xfffee1,weight*.926);
    }
 }
 const now=m.ready===2;
 if(m.ready){
    const wait=ss(2.196,3.125,m.stage),alpha=ss(.303,.807,split)*ss(4.121,3.95,m.stage);
    const size=5.026+4.536*(1-wait);
    const {x,y,z}=star;
    for(const d of [-1,1]){
       const start=1.03*m.stage+(d===1?0:Math.PI);
       ink.circle(x,y,z-1.492,size,.322,0x143256,alpha,start,start+2.827,34);
       ink.circle(x,y,z-1.492,size,now?.194:.129,now?0xebffff:0x46eaff,alpha,start,start+2.827,34);
       ink.star(x+size*Math.cos(start),y+size*Math.sin(start),z-1.5,.341,1.497,0xf2ffff,alpha,start);
       glow.dot(x+size*Math.cos(start),y+size*Math.sin(start),z-1.5,6.717,0x27faff,.89*alpha);
    }
    glow.dot(x,y,z-2,12.87,now?0x6afaff:0xffaa23,alpha*(now?.932:.513));
 }
}
function eddaWindows(v,rig,m){
 const {glow,ink}=v;
 const pulse=ss(1.31,0,m.age);
 for(const [i,obj] of rig.lights.entries()){
    if(!obj.visible)continue;
    const p=obj.parent.localToWorld(obj.position.clone());
    const power=rig.veil.value*obj.material.opacity;
    const w=i?ss(.103,0,Math.abs(m.age-(i-1)*.026)):ss(.71,.02,m.age);
    glow.dot(p.x,p.y,p.z,obj.size*(1.228+.72*w),obj.color,power*(1+.481*pulse));
    if(m.grade&&i&&w>.03){
       ink.star(p.x,p.y,p.z,.68,3.776,0xfff9bf,w,2.31*m.age+i);
       glow.dot(p.x,p.y,p.z,18.045,0xff8c1f,w*.937);
    }
 }
}
function eddaLift(v,a,m){
 const {ink,glow}=v;
 const gold=m.grade===2;
 const u=m.age;
 const alpha=ss(0,.117,u)*ss(.944,.429,u);
 for(let i=0;i<2;i++){
    const tip=a.ribbons[i].tip,d=i?1:-1;
    const end=a.marks[0].root.position;
    const r=ss(.008,.478,u);
    const out=(f,p)=>{
       const k=f*r,wide=Math.sin(k*Math.PI),z=Math.sin(9*k-u*12.41);
       p.x=lerp(tip.x,end.x,k)-d*(1.57+8.41*k)*wide*(1.54+.419*z);
       p.y=lerp(tip.y,end.y,k)+wide*(1.211+.68*z+7.339*k*k);
       p.z=lerp(tip.z,end.z,k);
    };
    for(let j=1;j<=26;j++){
       const h=j/26,p={},b={};out(h,p);out(h-1/26,b);
       const w=.017+.143*h*h;
       ink.line(b.x,b.y,b.z,p.x,p.y,p.z,w*1.87,w*1.98,gold?0xef6d13:0x0563c7,alpha);
       ink.line(b.x,b.y,b.z,p.x,p.y,p.z,w,w,gold?0xfffdd4:0x6dfaff,alpha);
    }
    const star={};out(1,star);
    ink.star(star.x,star.y,star.z,.066+.3*r,.36+1.724*r,0xf7ffff,alpha,u*7+d);
    glow.dot(star.x,star.y,star.z,2.383+12.633*r,gold?0xffbe23:0x28eeff,alpha);
    glow.dot(tip.x,tip.y,tip.z,1.323,gold?0xffc033:0x41ffff,alpha);
 }
}
// Draw last. A seek, a late unfold or a roll can put the real paper
// corners somewhere quite different to the nominal wingspan.
function eddaThreads(a,q,m){
 if(!m||!a.edda?.root.visible||q.next||CALM)return;
 const v=a.libraryInk??=eddaInk(a.root),{ink,glow}=v;
 v.root.visible=true;
 ink.clear();glow.clear();
 const crown=a.edda.lights[0].parent.getWorldPosition(crewV());
 eddaCall(v,a,m,crown);
 eddaWindows(v,a.edda,m);
 if(m.grade&&m.age<.944)eddaLift(v,a,m);
 eddaFolio(v,a.edda,q,m,a.marks[0].root);
 ink.finish();glow.finish();
}

/* A printed booklet from each lit window. Its peak is above the
   flight line and its descent carries it past one of the two tips.
   The line for the first star stays open between the two currents. */
function eddaFolioRig(root){
 const sheet=new Sheet(false);
 for(const d of [-1,1]){
    const page=(u,y,z=0)=>[u*d,y,.218*u+.173*ss(.46,.96,u)+z];
    const a=page(0,-.58),b=page(.72,-.49),c=page(.72,.631),g=page(0,.58);
    sheet.quad(a,b,c,g,d<0?0xffc655:0xfff9d6);
    sheet.quad(page(0,-.58,-.017),page(.72,-.49,-.017),page(.72,.631,-.017),page(0,.58,-.017),d<0?0xb22a20:0x075592);
    sheet.quad(page(.135,.108,-.035),page(.371,-.209,-.035),page(.604,.108,-.035),page(.371,.429,-.035),0xffcf64);
    sheet.quad(page(.291,.117,-.042),page(.371,-.063,-.042),page(.468,.118,-.042),page(.371,.281,-.042),0xffffd6);
    sheet.quad(a,g,page(.067,.58,.016),page(.067,-.58,.016),0x8f2c23);
    for(let k=0;k<4;k++){
       const v=.409-k*.157,w=k===3?.41:.586;
       sheet.quad(page(.169,v,.017),page(w,v,.017),page(w,v+.071,.017),page(.169,v+.071,.017),0x315784);
    }
    sheet.tri(page(.37,-.313,.039),page(.601,-.259,.038),page(.449,-.117,.035),0xe84417);
 }
 const mat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,vertexColors:true});
 const pages=new THREE.InstancedMesh(sheetGeo(sheet),mat,30);
 pages.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
 pages.frustumCulled=false;root.add(pages);
 return {pages,leaf:new THREE.Object3D()};
}
function eddaFolio(v,rig,q,m,mark){
 if(!m.grade||m.age>1.97){
    if(v.books)v.books.pages.visible=false;
    return;
 }
 const books=v.books??=eddaFolioRig(v.root);
 const {pages,leaf}=books;
 const count=m.grade===2?15:8,p=sparkPlace(q);
 const peak=Math.tan(camera.fov*DEG*.5)*Math.min(1,camera.aspect*1.36);
 const eye=camera.matrixWorldInverse.elements;
 const star=mark.position.clone().applyMatrix4(camera.matrixWorldInverse);
 if(star.z>=-.08){pages.visible=false;return;}
 let n=0;
 for(let j=0;j<count;j++){
    const pos=rig.lights[1+j].position;
    const start=rig.root.localToWorld(pos.clone());
    for(let row=0;row<2;row++){
       const i=j*2+row;
       const age=m.age-.026*j-.094*row;
       const u=age/(.894+.502*hash2(i,892));
       if(!(u>0&&u<1))continue;
       const k=1-(1-u)**1.65,up=6.75*u*(1-u)*(1-u),zeta=19.37*i;
       const d=row?1:-1;
       const turn=zeta+u*7.184;
       const span=(3.73+3.192*hash2(73,i)+Math.cos(turn)*.564)*clamp(1.68*peak,.731,1);
       const lift=3.874+9.74*hash2(47,i);
       const x=lerp(start.x,p.x+d*span,1-(1-u)**2.88)+up*(6.537+3.827*Math.sin(turn))*d;
       const y=lerp(start.y,p.y-.92+Math.sin(zeta)*3.703,k)+up*(lift+2.921*Math.cos(turn));
       const z=lerp(start.z,p.z-3.71,k);
       const depth=-(eye[2]*x+eye[6]*y+eye[10]*z+eye[14]);
       if(depth<=0)continue;
       // Keep the centre readable. While passing in front of the star
       // a booklet can only grow into the space beside its sightline.
       const dx=eye[0]*x+eye[4]*y+eye[8]*z+eye[12]+star.x*depth/star.z;
       const dy=eye[1]*x+eye[5]*y+eye[9]*z+eye[13]+star.y*depth/star.z;
       const space=Math.hypot(dx,dy)-Math.min(.147,1.72/-star.z)*depth;
       const w=Math.min(2.24-1.071*u,.097*peak*depth,.82*space)*ss(0,.141,u)*ss(.998,.881,u);
       if(w<=.004)continue;
       leaf.position.set(x,y,z);
       if(i%3){
          leaf.rotation.set(turn,zeta+3.634*u,2.19*u+zeta*.731);
       }else{
          // Every third booklet opens toward the pilot for a moment.
          const swing=(u-.797)*5.3;
          leaf.rotation.set(.388+swing,Math.PI+.562*Math.cos(turn)+swing,d*(.544*Math.sin(turn)+swing));
       }
       leaf.scale.setScalar(w);leaf.updateMatrix();pages.setMatrixAt(n++,leaf.matrix);
       v.glow.dot(x,y,z,5.6*w,j%4?0xffc341:0x69feff,.29);
    }
 }
 pages.visible=n>0;pages.count=n;pages.instanceMatrix.needsUpdate=true;
}
