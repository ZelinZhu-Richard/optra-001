/* CPU checks use the game's actual r160, Blackfin and rendering functions.
   Browser checks still matter for shader linkage, cost and colour. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {rigBoot} from './crew-riglib.mjs';
const read=file=>fs.readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8');
const woods=read('62_woods');
const scene=()=>rigBoot({source:[
 read('73_blackfin'),read('74_blackfin'),read('22_tide'),
 read('63_sea_glass'),read('63_sea_spray'),read('63_sea_touch'),read('70_sea'),
 woods.slice(woods.indexOf('function renderWorld(')),`
 const N=10,NV=N+1,VX=[],VY=[],VZ=[],tintData=new Uint8Array(N*N*4).fill(122);
 for(let i=0;i<NV*NV;i++){VX.push(i%NV);VZ.push(i/NV|0);VY.push(Math.sin(i)*3);}
 const canvas={width:1040,height:480},camera=new THREE.PerspectiveCamera(58,2,.15,1400);
 const Q={preferred:'auto',far:1},TOUCHY=true,mode='play';
 const U={uSun:{},uSunCol:{},uDusk:{value:0},uTideClock:{},uTideScale:{}};
 const seaMat={uniforms:{uSaltPlate:{value:null},uSaltLens:{value:new THREE.Vector3()},
    uOars:{value:new THREE.Vector4()},uWakeLine:{value:new THREE.Vector4()},uWakePulse:{value:new THREE.Vector4()},
    uBreach:{value:new THREE.Vector4()},uSpine:{value:new THREE.Vector4()}}};
 const tideSheet={visible:true,material:seaMat};
 const scene=new THREE.Scene(),cliffFaces=[],distantIsles={visible:true};
 scene.fog=new THREE.Fog(0,7,450);
 const boat=new THREE.Group(),skiffArt={hull:new THREE.Mesh(),sail:new THREE.Mesh()};
 boat.add(skiffArt.hull,skiffArt.sail);boat.position.set(8,.91,319);
 boat.rotation.set(.37,.26,-.53);skiffArt.sail.position.set(-.2,.71,1.5);
 const clock=0,SKY={u:2,rain:0},groundAt=()=>-12,saltWater=(x,z)=>x*x+z*z>160*160;
 const pageTex=new THREE.Texture(),P={state:'ground'},TK={root:new THREE.Group(),j:{}};
 const hillRig={worn:false},letter={open:0},emberMargins={row:[{4:0},{4:3}]},knowsSkip=()=>P.skip;
 const placeTrees=()=>{},placeIsles=()=>{},pastThroughWatch=()=>false;
 const throughDaybreak=()=>false,renderPages=()=>false;
 const wakeSwimmer=null,ferryArt=null;
 let dawnCost=null;
 const renderer={
    info:{render:{calls:4,triangles:544}},shadowMap:{autoUpdate:true},autoClear:false,
    target:new THREE.WebGLRenderTarget(1040,480),alpha:.63,clear:new THREE.Color(0x19ea3b),
    getClearColor(c){return c.copy(this.clear);},getClearAlpha(){return this.alpha;},
    setClearColor(c,a){this.clear.set(c);this.alpha=a;},
    getRenderTarget(){return this.target;},setRenderTarget(t){this.target=t;}
 };
 const status=()=>({disabled:seaPrintOff,plate:seaPrint,cost:dawnCost});
 `].join('\n'),exports:['renderer','camera','canvas','tideSheet','seaMat','scene','Q','U','boat','skiffArt',
    'seaPrintStrength','seaPrintSize','seaPrintPlate','renderWorld','laySeaPrint','status','finRig','finBend',
    'finSurface','finBreakers','setSeaPressure','clearSeaPressure','floatCoat','seaStroke','seaLevel',
    'P','TK','hillRig','letter','pageTex','shoreSound','beachWash','tideHeave','SKY']});
function lens(s,x,y,z,yaw=0){
 const c=s.camera;
 c.position.set(x,y,z);c.rotation.set(0,yaw,0);c.updateMatrixWorld();
 return s.seaPrintStrength(c,s.Q);
}
test('the reflection plate is bounded in either orientation and never drawn inland or in Speed',()=>{
 const s=scene();
 for(const [w,h] of [[1920,1080],[844,390],[123,366],[720,1080],[1,1],[60,30],[8120,4320]]){
    for(const phone of [true,false]){
       const [x,y]=s.seaPrintSize(w,h,phone);
       assert.ok(x>0&&y>0&&x<=w&&y<=h&&Math.max(x,y)<=(phone?320:544));
       assert.ok(Math.abs(x*h-y*w)<=Math.max(w,h)*.5);
    }
 }
 assert.equal(lens(s,0,2,0),0);
 assert.equal(lens(s,0,3,193),0,'inland opening view');
 assert.equal(lens(s,0,3,193,Math.PI),1,'turned to face South Bell');
 assert.equal(lens(s,-26,104,316),0);
 assert.equal(lens(s,0,-3,240),0);
 assert.equal(lens(s,0,5,240),1);
 s.Q.preferred='speed';assert.equal(lens(s,0,5,240),0);
 s.Q.preferred='auto';s.Q.far=.71;assert.equal(lens(s,0,5,240),0);
});
test('the mirror borrows the moving bones and sail without reparenting or advancing either',()=>{
 const s=scene(),{renderer:r,THREE:T}=s;
 lens(s,0,5,273);
 const fin=s.finRig(),root=new T.Group();
 root.add(fin.mesh);root.position.set(3,16,230);root.rotation.y=-.45;
 s.finBend(fin,1.53,.7,.8,.34,1.1);root.updateMatrixWorld(true);
 const base=fin.mesh.skeleton.bones.map(b=>b.matrixWorld.toArray());
 const old=r.target,colour=r.clear.clone();
 let actor,plateTarget,frames=0;
 r.render=(world,camera)=>{
    assert.equal(camera,s.camera);
    if(world===s.scene){
       assert.equal(r.target,old);assert.equal(r.autoClear,false);assert.equal(r.shadowMap.autoUpdate,true);
       assert.equal(r.alpha,.63);assert.ok(r.clear.equals(colour));
       assert.equal(s.seaMat.uniforms.uSaltPlate.value,plateTarget.texture);
       assert.equal(s.seaMat.uniforms.uSaltLens.value.x,1);
       frames++;return;
    }
    world.updateMatrixWorld(true);
    assert.equal(r.autoClear,true);assert.equal(r.shadowMap.autoUpdate,false);
    assert.equal(r.alpha,0);assert.notEqual(r.target,old);
    if(plateTarget)assert.equal(r.target,plateTarget);
    plateTarget=r.target;
    assert.equal(Math.max(r.target.width,r.target.height),320);
    actor=world.children.find(o=>o.isSkinnedMesh);
    assert.equal(actor.skeleton,fin.mesh.skeleton);
    assert.equal(actor.geometry,fin.mesh.geometry);
    const pos=new T.Vector3(),p=fin.mesh.geometry.attributes.position,m=new T.Vector3();
    for(let i=0;i<p.count;i+=193){
       fin.mesh.applyBoneTransform(i,pos.fromBufferAttribute(p,i)).applyMatrix4(fin.mesh.matrixWorld);
       actor.applyBoneTransform(i,m.fromBufferAttribute(p,i)).applyMatrix4(actor.matrixWorld);
       pos.y*=-1;assert.ok(pos.distanceTo(m)<1e-5);
    }
    const sail=world.children.find(o=>o.geometry===s.skiffArt.sail.geometry);
    const at=s.skiffArt.sail.getWorldPosition(new T.Vector3());at.y*=-1;
    assert.ok(at.distanceTo(sail.getWorldPosition(new T.Vector3()))<1e-6);
 };
 for(let j=0;j<3;j++){
    s.boat.rotation.y+=.39;
    s.renderWorld(7,null,null,fin);
    assert.equal(s.seaMat.uniforms.uSaltLens.value.x,0);
    assert.equal(s.seaMat.uniforms.uSaltPlate.value,null);
    assert.equal(actor.skeleton,null);assert.equal(fin.mesh.parent,root);
    assert.deepEqual(fin.mesh.skeleton.bones.map(b=>b.matrixWorld.toArray()),base);
    assert.equal(s.status().cost.calls,8);assert.equal(s.status().cost.tris,1088);
 }
 assert.equal(frames,3);
 let disposed=false;plateTarget.addEventListener('dispose',()=>{disposed=true});
 s.Q.preferred='speed';assert.equal(s.laySeaPrint(fin),null);assert.ok(disposed);
 assert.equal(s.status().plate,null);
});
test('interrupted reflections restore the target, shadow settings, clear colour and opacity',()=>{
 const s=scene(),r=s.renderer,old=r.target,c=r.clear.clone();
 lens(s,0,5,278);
 const plate=s.seaPrintPlate();
 r.render=()=>{throw new Error('no attachment')};
 assert.throws(()=>plate.expose(null,1),/no attachment/);
 assert.equal(r.target,old);assert.equal(r.autoClear,false);assert.equal(r.shadowMap.autoUpdate,true);
 assert.equal(r.alpha,.63);assert.ok(r.clear.equals(c));
 plate.dispose();
});
test('a camera exit or a failed main exposure cannot tint a later portal or the sundial',()=>{
 const s=scene();lens(s,0,5,278);
 const u=s.seaMat.uniforms;
 let shots=0;
 s.renderer.render=()=>shots++;
 s.renderWorld(null,null,()=>true);
 assert.equal(shots,1);assert.equal(u.uSaltLens.value.x,0);
 assert.throws(()=>s.renderWorld(null,null,()=>{throw new Error('stopped')}),/stopped/);
 assert.equal(u.uSaltPlate.value,null);assert.equal(u.uSaltLens.value.x,0);
 s.tideSheet.material={};s.renderWorld();
 assert.equal(shots,3);assert.equal(u.uSaltPlate.value,null);
});
test('the elliptical wave follows a tilted rib even when the stage moves or the film seeks backwards',()=>{
 const s=scene(),r=s.finRig(),u=s.seaMat.uniforms,stage=new s.THREE.Group();
 const v={lines:{line(){},star(){}},shine:{dot(){}},sea:stage};
 stage.add(r.mesh);r.mesh.scale.setScalar(2);
 r.j.rib0.position.set(-.5,1,0);r.j.rib1.position.set(.5,-1,0);
 function at(x,z,yaw,t){
    stage.position.set(x,0,z);stage.rotation.y=yaw;stage.updateMatrixWorld(true);
    s.finBreakers(v,r,t,{surge:.8});
    const ring=r.waterline;
    assert.ok(ring.center.distanceTo(stage.position)<1e-9);
    assert.ok(Math.abs(ring.axis.length()-1)<1e-10);
    assert.ok(s.setSeaPressure(r,u,false));
    const a=u.uSpine.value,p=u.uBreach.value;
    assert.equal(p.z,ring.radius);assert.equal(a.z,t);
    assert.ok(Math.abs(1-(a.x*a.x+a.y*a.y)-ring.axis.y)<1e-9);
    const sample=[...p.toArray(),...a.toArray()];
    s.clearSeaPressure();assert.equal(p.z,0);
    return sample;
 }
 const near=at(-148,292,1.1,26.4);
 assert.notDeepEqual(near,at(4,238,-1.3,28));
 assert.deepEqual(near,at(-148,292,1.1,26.4));
 assert.ok(s.setSeaPressure(r,u,true));
 assert.equal(u.uSpine.value.z,0);
 assert.ok(u.uBreach.value.w<near[3]);
 assert.ok(Math.abs(u.uSpine.value.w)<Math.abs(near[7]));
 stage.position.y=-32;stage.updateMatrixWorld(true);
 s.finBreakers(v,r,29,{surge:1});
 assert.equal(s.setSeaPressure(r,u,false),false);
 assert.equal(u.uBreach.value.z,0);
});
test('the spray stays finite when the contact is vertical or nearly horizontal',()=>{
 const s=scene(),u=s.seaMat.uniforms;
 for(const y of [0,1e-9,.05,.4,.6,.99,1]){
    const ring={axis:{x:Math.sqrt(1-y*y),y,z:0},radius:2.7,center:{x:8,z:256},time:12,surge:1};
    assert.ok(s.setSeaPressure({waterline:ring,free:true},u,false));
    const a=u.uSpine.value;
    assert.ok(a.toArray().every(Number.isFinite));
    assert.ok(1-a.x*a.x>=.54-1e-10);
    assert.ok(a.w>0);
 }
});
test('the salt swell moves only the swimming pose and the gloves draw at their own depths',()=>{
 const s=scene(),{THREE:T,TK,letter}=s,u=s.seaMat.uniforms;
 const p=Object.freeze({state:'swim',x:229,z:220,y:-1,speed:3.1,yaw:.377,stam:22});
 const wave={},h=s.seaLevel(p.x,p.z,wave);
 const body=new T.Group(),place=calm=>{
    body.position.set(0,1.06,0);body.rotation.x=-1.12;
    s.floatCoat(p,body,calm);
 };
 place(false);
 assert.ok(Math.abs(body.position.y-(1.06+h-.126))<1e-10);
 assert.ok(Math.abs(body.rotation.x+1.12)>1e-4);
 place(true);assert.equal(body.rotation.x,-1.12);
 const wet=body.position.y;
 s.floatCoat({...p,x:25,z:38},body,false);assert.equal(body.position.y,wet);
 const arm=(x,depth)=>{
    const g=new T.Group();g.position.set(x,s.seaLevel(x,p.z)+depth+.255,p.z);return g;
 };
 TK.j.eL=arm(228.8,0);TK.j.eR=arm(229.3,.57);
 const pulse=u.uWakePulse.value;
 s.seaStroke(p,u,TK,null,letter,false);
 assert.deepEqual(u.uOars.value.toArray(),[228.8,p.z,229.3,p.z]);
 assert.equal(pulse.x,1);assert.equal(pulse.z,1);assert.equal(pulse.w,0);
 const rig={worn:true,j:{'hand-1':arm(228.7,.16),hand1:arm(229.4,-.255)}};
 s.seaStroke(p,u,TK,rig,letter,true);
 assert.deepEqual(u.uOars.value.toArray(),[228.7,p.z,229.4,p.z]);
 assert.ok(pulse.x>0&&pulse.x<1);assert.equal(pulse.z,0);assert.equal(pulse.w,1);
 for(const off of [{x:5,z:18},{state:'air'},{y:.7}]){
    s.seaStroke({...p,...off},u,TK,rig,letter,false);
    assert.equal(pulse.x,0);
 }
});
test('a banking letter leaves two distinct trails, tracks the beat and yields to the Glass gift',()=>{
 const s=scene(),{THREE:T,letter,P,TK}=s,u=s.seaMat.uniforms;
 const mesh=new T.Mesh();
 const tips=new T.Float32BufferAttribute([-1.6,0,0,1.6,0,0],3);
 mesh.geometry.setAttribute('position',tips);
 mesh.position.set(213,2.24,228);mesh.rotation.z=.39;
 Object.assign(letter,{open:1,foldWing:0,mesh});
 Object.assign(P,{state:'glide',x:213,y:.46,z:228,yaw:0,speed:15});
 const before={...P},read=(p,calm=false)=>{
    s.seaStroke(p,u,TK,null,letter,calm);
    return u.uWakePulse.value.clone();
 };
 const a=read(P);assert.ok(a.x<0&&a.z>a.w);
 const pos=new T.Vector3().fromBufferAttribute(tips,0).applyMatrix4(mesh.matrixWorld);
 assert.ok(Math.abs(pos.x-u.uOars.value.x)<1e-12);
 letter.foldWing=-.78;
 assert.ok(read(P).z>a.z);assert.ok(read(P,true).z<=a.z);
 for(const off of [{speed:0},{y:4.5},{state:'climb'},{x:13,z:-2}]){
    assert.equal(read({...P,...off}).x,0);
 }
 lens(s,P.x,2,P.z+4);
 const plates=[];
 s.renderer.render=world=>{
    if(world===s.scene)return;
    const copy=world.children.find(o=>o.geometry===mesh.geometry);
    if(copy)assert.equal(copy.material.map,s.pageTex);
    plates.push(!!copy?.visible);
 };
 s.renderWorld();assert.deepEqual(P,before);assert.equal(u.uWakePulse.value.x,0);
 P.skip=true;s.renderWorld();assert.deepEqual(plates,[true,false]);
 letter.open=.2;assert.equal(read(P).x,0);
});
test('the borrowed coat mirrors at the local crest without leaving a pose in a second camera',()=>{
 const s=scene(),{P,hillRig:r,THREE:T}=s;
 Object.assign(r,s.crewHillRig(),{worn:true});
 Object.assign(P,{state:'swim',x:213,y:-1,z:228,yaw:.42,speed:3});
 const h=s.seaLevel(P.x,P.z);
 r.mesh.position.set(P.x,h+.086,P.z);r.mesh.rotation.x=-1.13;
 lens(s,P.x,1.9,P.z+3);
 let mirror;
 s.renderer.render=world=>{
    if(world===s.scene)return;
    world.updateMatrixWorld(true);
    mirror=world.children.find(o=>o.isSkinnedMesh);
    assert.equal(mirror.skeleton,r.mesh.skeleton);
    assert.equal(mirror.position.y,2*h);
    const dot=mesh=>{
       const v=new T.Vector3().fromBufferAttribute(mesh.geometry.attributes.position,78);
       return mesh.applyBoneTransform(78,v).applyMatrix4(mesh.matrixWorld);
    };
    r.mesh.updateMatrixWorld(true);
    const a=dot(r.mesh);a.y=2*h-a.y;
    assert.ok(a.distanceTo(dot(mirror))<1e-5);
 };
 s.renderWorld();
 assert.equal(mirror.skeleton,null);
 assert.equal(s.seaMat.uniforms.uWakePulse.value.x,0);
 assert.equal(s.status().disabled,false);
});
test('the wash heard from shore follows the visible foam and falls silent inland or aloft',()=>{
 const s=scene(),out={},p=Object.freeze({x:0,y:2,z:193,state:'ground'});
 s.shoreSound(p,197,out);
 const wave=s.beachWash(0,197,0,s.tideHeave(s.SKY.u,s.SKY.rain));
 const a=Math.min(1,Math.max(0,(wave-.009)/.309));
 assert.ok(Math.abs(out.gain-.9*(.042+.086*a*a*(3-2*a)))<1e-10);
 const aWing={...p,state:'glide',y:.1,z:303,vx:0,vz:15,speed:15};
 s.shoreSound(aWing,197,out);assert.ok(out.gain>0&&out.hz>810);
 for(const pose of [{...aWing,y:8},{...aWing,speed:0},{...p,z:12},{...aWing,z:12,state:'swim'}]){
    s.shoreSound(pose,197,out);assert.equal(out.gain,0);
 }
});
test('the skiff is louder going up the face of a swell, with bounded gain for all bearings',()=>{
 const s=scene(),out={},a={x:229,z:220,y:0,speed:18,state:'sail'},wave={};
 s.seaLevel(a.x,a.z,wave);
 const k=a.speed/Math.hypot(wave.dx,wave.dz);
 const read=k=>{
    s.shoreSound(Object.freeze({...a,vx:k*wave.dx,vz:k*wave.dz}),197,out);
    return [out.gain,out.hz];
 };
 const up=read(k),down=read(-k);
 assert.ok(up[0]>down[0]&&up[1]>down[1]);
 assert.deepEqual(up,read(k));
 for(const state of ['glide','sail','swim']){
    for(let i=0;i<60;i++){
       const t=i*.11,p={...a,state,x:310*Math.cos(t),z:310*Math.sin(t),vx:30*Math.cos(5*t),vz:30*Math.sin(5*t),speed:30};
       s.shoreSound(p,197,out);
       assert.ok(out.gain>=0&&out.gain<=.161);
       assert.ok(out.hz>=300&&out.hz<=1400);
    }
 }
});

