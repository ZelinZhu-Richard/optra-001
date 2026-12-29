import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';

const read=key=>fs.readFileSync(new URL('../src/'+key+'.js',import.meta.url),'utf8');
const game=boot('2026-12-29');
const kit=rigBoot({
 terrain:game,source:[
    'const {sparkHome,sparkLight,sparkLand,sparkBeachLens}=terrain,scene=new THREE.Scene(),paper=()=>new THREE.MeshBasicMaterial();',
    read('12_solids').split('const SX =')[0],read('66_courier').split('/* A narrow silk')[0],
    read('72_court').split('function flatModel')[0],read('68_afterflight').split('function dispatchBirth')[0],
    read('73_first_packet'),read('73_first_dive'),read('73_first_plume'),
    read('74_first_light'),read('74_first_catch'),read('74_first_ink'),read('74_storm_ink'),read('74_first_plume'),
    read('71_first_light'),
    `const camera=new THREE.PerspectiveCamera(58,1,.08,1000);
     const hillRig=crewHillRig(),J=TK.j;
     TK.body.add(hillRig.mesh);
     const P={x:0,y:2.66732,z:187,state:'ground',speed:0},trip={tailwind:0};
     const roundFilm={bird:new THREE.Group(),home:crewV(.01,5.647,192.816),back:new THREE.Quaternion()};
     const journal={duels:{}},wingGlass={active:false},isHeronZone=()=>false,inQuayGlass=()=>false,canUseGifts=()=>trip.trial==null;
     sparkStage={hawk:{root:new THREE.Group(),feathers:[{wing:new THREE.Group()},{wing:new THREE.Group()}]}};
     let hillClassic=false,mode='play',passage=null,sparkFlight=null;
     function mount(t,aspect,view='firstLight',old=false,flight=null){
       mode=view;hillClassic=old;hillRig.worn=!old;
       camera.aspect=aspect;
       const r=hillRig;
       if(r.plunge)plungeStow(r);
       const q=flight||{t:t+sparkLand,save:1,side:1,saveAge:7+t};
       sparkFlight=view==='firstLight'?{q}:null;
       const w={by:0,tx:0,ty:0,hx:0,hy:0,tz:0,aLx:0,aRx:0,aLz:-.12,aRz:.12,eL:.25,eR:.25,
          kL:0,kR:0,lLx:0,lRx:0};
       if(plumeLanding()){
          plumePose(w,t);
          plumeOrbit(sparkBeachLens(q.t),roundFilm,camera,P);
          plumeSwallow(t/(sparkHome-sparkLand),P,roundFilm.bird.position);
       }
       camera.updateProjectionMatrix();camera.updateMatrixWorld();
       TK.root.position.copy(P);TK.root.position.y-=.02;
       TK.body.position.y=.76+w.by;
       J.torso.rotation.set(w.tx,w.ty,w.tz);J.head.rotation.set(w.hx,w.hy-w.ty,0);
       for(const d of ['L','R']){
          J['a'+d].rotation.set(w['a'+d+'x'],0,w['a'+d+'z']);
          J['e'+d].rotation.set(w['e'+d],0,0);
       }
       crewHillPose(r,J,t,0,0);
       if(plumeLanding())r.j.head.rotation.z+=.155*Math.sin(t*6.17)*ss(1.217,.541,t);
       plumeWear(t);scene.updateMatrixWorld(true);
       return plumePiece;
     }
     const heard=[];
     const hillVoices=f=>f(),tone=()=>heard.push('tone'),noise=()=>heard.push('noise'),
        tine=()=>heard.push('tine'),paperVoice=()=>heard.push('paper'),scaleFor=()=>n=>n;
     function calm(t){
        const CALM=true;
        ${read('74_first_plume')}
        plumeWear(t);return plumePiece;
     }`
 ].join('\n'),
 exports:['plumeRig','plumeFlex','plumeBand','plumeDrop','plumeCut','plumeSound','mount','calm','camera',
    'plumeSwallow','dispatchSweep','P','TK','trip','journal','wingGlass','roundFilm','hillRig','heard']
});
const {crewV:V,plumeRig,plumeFlex,camera,mount,hillRig,plumeBand,roundFilm,P,journal,trip}=kit;
const close=(a,b,tol=1e-7)=>assert.ok(a.distanceTo(b)<tol,`${a.toArray()} != ${b.toArray()}`);
const at=n=>n.getWorldPosition(V());
const screens=[.342,.392,.453,.721,1,1.15,1.829,2.593];
test('the nine folds meet exactly on both feathers, in the wind or flat against the hat',()=>{
 for(const free of [false,true]){
    const r=plumeRig(free);
    assert.equal(r.mesh.skeleton.bones.length,10);
    for(let i=0;i<233;i++){
       const end=plumeFlex(r,i*.151,i%9/9,(i%11)/11);
       let base=V();
       for(let j=0;j<9;j++){
          const bone=r.j['vane'+j];
          close(at(bone),base);base=bone.localToWorld(V(0,.042,0));
       }
       close(end,base);
    }
 }
});
test('the stud meets the pinch, the palm meets the sleeve and the quill stays on the hat',()=>{
 for(const aspect of screens){
    for(let i=0;i<323;i++){
       const t=i/120,v=mount(t,aspect),r=v.plumes[0],glove=hillRig.plunge;
       assert.ok(r.mesh.visible&&v.root.visible&&r.mesh.scale.x>.59);
       if(t>.024&&t<1.61){
          assert.ok(glove.mesh.visible);
          close(at(hillRig.j.hand1),glove.j.palm1.localToWorld(V(.078,-.122,.012)));
          if(t>=.327&&t<=1.24)close(at(r.mesh),glove.j.palm1.localToWorld(V(-.084,.137,-.017)));
          if(t>=.399&&t<1.119){
             for(const k of [0,4]){
                const tip=glove.j['part1/'+k+'/2'].localToWorld(V(0,-.1,0));
                close(tip,at(r.mesh),.012);
             }
          }
       }
       if(t>1.144)close(at(r.mesh),plumeBand(hillRig.j.hat,false));
       if(t>1.611)assert.ok(!glove.mesh.visible);
       if(t>=game.sparkLight-game.sparkLand){
          close(camera.position,roundFilm.home);
          assert.ok(camera.quaternion.angleTo(roundFilm.back)<1e-7);
          assert.equal(camera.fov,58);
          const f=t/(game.sparkHome-game.sparkLand);
          close(kit.plumeSwallow(f,P,V()),kit.dispatchSweep(f,P,V()));
       }
    }
 }
});

test('a match cut carries both ends of the feather through the changes in lens',()=>{
 const ends=r=>[at(r.mesh),at(r.j.vane8)].map(v=>v.project(camera).setZ(0));
 for(const aspect of screens)for(const side of [-1,1])for(const save of [-1,1,2]){
    const jump=(age,t,fov)=>{
       camera.fov=fov;
       camera.position.set(Math.sin(fov),2*fov,-20);
       camera.rotation.set(.242,-fov*side,.127);
       return ends(mount(0,aspect,'firstLight',false,{t,save,side,saveAge:age}).plumes[0]);
    };
    const u=jump(2.184-1e-8,29.01,49),v=jump(2.184,29.01,64);
    const a=jump(7.182,game.sparkLand-1e-8,58),b=ends(mount(0,aspect).plumes[0]);
    for(let i=0;i<2;i++){
       close(u[i],v[i],.039);close(a[i],b[i],.043);
       assert.ok(Math.max(...[a[i],u[i]].flatMap(p=>[Math.abs(p.x),Math.abs(p.y)]))<.895);
    }
 }
});
test('the camera stays on the beach and the feather and eyes fit through the pin, even on a thin phone',()=>{
 for(const aspect of screens){
    let prev=null,look=null;
    for(let i=0;i<291;i++){
       const t=i/120,v=mount(t,aspect),r=v.plumes[0];
       if(t<1.217){
          for(const item of [r.mesh,r.j.vane8,hillRig.j.eye1,hillRig.j['eye-1']]){
             const p=at(item).project(camera);
             assert.ok(Math.abs(p.x)<.958&&Math.abs(p.y)<.891,
                `${item.name} aspect ${aspect} after ${t} at ${p.toArray()}`);
          }
       }
       if(prev){
          assert.ok(prev.distanceTo(camera.position)<.205);
          assert.ok(look.angleTo(camera.quaternion)<.044);
       }
       if(t<.481)assert.ok(camera.position.z>P.z-4.202);
       assert.ok(camera.position.y>game.groundAt(camera.position.x,camera.position.z)+.359);
       prev=camera.position.clone();look=camera.quaternion.clone();
    }
 }
});
test('wear the keepsake only after the descent, turn it blue on a victory and stow it on a retry',()=>{
 const old=JSON.stringify([journal,trip,P]);
 assert.equal(mount(3,1,'play').root.visible,false);
 assert.equal(mount(3,1,'firstLight',true).root.visible,false);
 assert.equal(kit.calm(3),null);
 assert.equal(JSON.stringify([journal,trip,P]),old);
 journal.wick={fall:{side:1,save:-1,caught:1,perfect:0}};
 try{
    for(const oldCoat of [false,true])for(const mode of ['play','photo','pause','ignite']){
       const v=mount(5,1,mode,oldCoat);
       assert.ok(v.root.visible&&v.plumes[0].mesh.visible);
       const hat=oldCoat?kit.TK.j.hat:hillRig.j.hat;
       close(at(v.plumes[0].mesh),plumeBand(hat,oldCoat));
    }
    for(const mode of ['firstLight','title','duel','dispatch','ticket','company']){
       const v=mount(0,1,mode,false,game.sparkNew());
       assert.equal(v.root.visible,false,mode);
    }
    journal.duels.kite=1;trip.tailwind=4;
    const v=mount(7,1,'play');
    assert.ok(!v.plumes[0].mesh.visible&&v.plumes[1].mesh.visible);
    assert.ok(v.lines.used()>0);
    const muted=kit.calm(2),still=at(muted.plumes[1].j.vane8);
    assert.equal(muted.lines.used(),0);
    close(still,at(kit.calm(70).plumes[1].j.vane8));
    trip.trial=1;
    assert.equal(mount(6,1,'play').root.visible,false);
    delete trip.trial;
    kit.wingGlass.active=true;
    assert.equal(mount(6,1,'play').root.visible,false);
 }finally{
    delete journal.duels.kite;delete journal.wick;delete trip.trial;
    trip.tailwind=0;kit.wingGlass.active=false;
 }
 assert.equal(JSON.stringify([journal,trip,P]),old);
});
test('each touch of the sand, glove and pin sounds once and a late seek stays quiet',()=>{
 const {heard,plumeSound}=kit;
 for(const rate of [10,30,90,144]){
    const f={};
    heard.length=0;
    for(let i=0;i<rate*3;i++)plumeSound(f,i/rate);
    assert.deepEqual(heard,['tone','noise','noise','tone','tine','paper']);
    heard.length=0;
    plumeSound({},2.75);plumeSound(f,.32);
    assert.deepEqual(heard,[]);
 }
});
