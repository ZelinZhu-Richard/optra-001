/* Dry assembly of the pop-ups with the real island height field,
   ink masks, Three math, rigs and streamers. Only the paper texture
   and unused beam image are stand-ins, so this runs without a GPU. */
import fs from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {rigBoot} from './crew-riglib.mjs';
import {boot} from './core.mjs';
const read=name=>fs.readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const fn=(file,name)=>{
 const s=read(file),i=s.indexOf('function '+name+'(');
 assert.ok(i>=0);
 return s.slice(i,s.indexOf('\n}',i)+2);
};
const source=[
  'const {groundAt,waterAt,SEA_STOPS,P}=terrain,beamTex=null;',
  read('10_terrain').split('const LOWPATH')[0],
  read('60_look').split('\n').find(s=>s.startsWith('const fxAttr =')),
  fn('61_horizon','gleam'),fn('72_court','branch'),fn('73_guardians','jewel'),
  ...['27_endless','29_lantern_path','43_rayflight','73_lantern_print','73_lantern_dragon',
      '73_lantern_tassels','73_lantern_cars','73_lantern_tail','73_ravel_shell',
      '73_ravel_face','73_ravel_wakes','58_folio_motion','58_folio_card',
      '74_folio_binding','74_folio_stage','74_folio_desk','74_folio_cutouts',
      '74_folio_quire','74_folio_bellwater','74_folio_octavo','74_folio_train',
      '74_folio_tide','74_folio_strip','74_folio_needle','74_folio_sound','74_folio_pleat'].map(read),
  'function folioPrint(i){const t=new THREE.Texture();t.page=i;return t;}'
].join('\n');
const C=rigBoot({source,terrain:boot(),exports:['folioStage','folioState','folioStep','folioLift',
  'folioAsk','folioTurnSheet','folioAssembly','folioCamera','folioDispose','folioFoldFrame',
  'folioFoldPoint','FOLIO_LEAVES','TURN_SPAN','TURN_LENGTH','folioRail','lineSkeleton','lineLength','linePose']});
const T=C.THREE;
const near=(a,b,e=1e-6)=>assert.ok(Math.abs(a-b)<e,a+' ≠ '+b);
test('Nine plates share a single board and spring from the page',()=>{
 const v=C.folioStage();
 for(let page=0;page<C.FOLIO_LEAVES;page++){
   C.folioAssembly(v,page);C.folioLift(v,.02,0,false);
   assert.equal(v.mount.visible,false);C.folioLift(v,2.841,1,false);
   assert.equal(v.mount.visible,true);assert.ok(v.lifts.length>0);
 }
 C.folioDispose(v);
});

// Visit actual card instances too. A Box3 around all possible times
// would give the wings and the cards a large amount of empty room.
function limits(root,cam){
 const p=new T.Vector3(),m=new T.Matrix4(),inst=new T.Matrix4();
 const low=new T.Vector3(Infinity,Infinity,Infinity),high=new T.Vector3(-Infinity,-Infinity,-Infinity);
 let count=0,tri=0;
 root.traverseVisible(o=>{
   if(!o.isMesh)return;
   const geo=o.geometry,a=geo.attributes.position;
   const n=o.isInstancedMesh?o.count:1;
   count++;tri+=n*(geo.index?.count||a.count)/3;
   for(let i=0;i<n;i++){
      m.copy(o.matrixWorld);
      if(o.isInstancedMesh){o.getMatrixAt(i,inst);m.multiply(inst);}
      if(cam)m.premultiply(cam.matrixWorldInverse).premultiply(cam.projectionMatrix);
      for(let j=0;j<a.count;j++){
         p.fromBufferAttribute(a,j);
         if(o.isSkinnedMesh)o.applyBoneTransform(j,p);
         p.applyMatrix4(m);
         low.min(p);high.max(p);
      }
   }
 });
 return {low,high,tri,count};
}
test('The full models, including the 57 moving cards, fit desktop, phone, landscape and print',()=>{
 const v=C.folioStage();
 v.data={lit:true,bells:255,birthday:true,thread:true};
 const formats=[[1310,824,92,294],[390,844,79,304],[905,382,54,103],[2400,1500,50,50]];
 let cards=false;
 for(let page=0;page<C.FOLIO_LEAVES;page++){
   const s=C.folioState(page);s.open=1;
   C.folioAssembly(v,page);
   if(page===2)v.mount.traverse(o=>{if(o.isInstancedMesh&&o.count===57)cards=true;});
   for(let i=0;i<8;i++){
      s.time=i*1.871;s.yaw=i*Math.PI/4;
      C.folioLift(v,s.time,1,false);v.sc.updateMatrixWorld(true);
      for(const [w,h,y,foot] of formats){
        const slot={width:w-34,height:h-y-foot,y};
        C.folioCamera(v,s,w,h,slot,false);
        const {low:a,high:b,count,tri}=limits(v.mount,v.cam);
        assert.ok(count>=3&&count<=42&&tri>=12500&&tri<59000,[page,count,tri].join('/'));
        const reason=[page,i,w,...a.toArray(),...b.toArray()].join(' ');
        assert.ok(a.x>=-slot.width/w&&b.x<=slot.width/w,reason);
        assert.ok(a.y>=2*foot/h-1&&b.y<=1-2*y/h,reason);
        assert.ok(a.z>0&&b.z<1,reason);
      }
   }
 }
 assert.equal(cards,true);C.folioDispose(v);
});
test('A leaf has two readable faces and at most two resident paper textures',()=>{
 const v=C.folioStage(true),s=C.folioState();
 let disposed=0;const prints=new Set(),free=new Set();
 for(let i=0;i<18;i++){
   const direction=i<11?1:-1;
   const wanted=(s.page+direction+C.FOLIO_LEAVES)%C.FOLIO_LEAVES;
   if(i)C.folioAsk(s,wanted,direction);
   for(let time=0;time<28;time++){
     const f=C.folioStep(s,.05);
     C.folioTurnSheet(v,s,f);
     assert.ok(v.prints.size<=2);
     for(const t of v.prints.values())if(!prints.has(t)){
       prints.add(t);
       t.addEventListener('dispose',()=>{free.add(t);disposed++;});
     }
     for(const [index,{fixed,turn}] of v.leaves.entries()){
       assert.ok(!free.has(fixed.material.map));
       if(!turn.visible){assert.equal(fixed.material.map.page,s.page);continue;}
       const lifts=2*index-1===direction;
       assert.equal(fixed.material.map.page,lifts?f.turn.to:f.turn.from);
       assert.equal(turn.material.map.page,lifts?f.turn.from:f.turn.to);
       assert.equal(turn.castShadow,lifts);
       assert.ok(turn.geometry.attributes.normal.array.every(Number.isFinite));
     }
   }
   if(i)assert.equal(s.page,wanted);
 }
 C.folioDispose(v);
 assert.ok(prints.size>=15);
 assert.equal(free.size,prints.size);assert.equal(free.size,disposed);
});

test('Page changes free the old solids, keep the common paper and preserve the city rig',()=>{
 const v=C.folioStage(),stag=C.crewEnemyRig('aster');
 const city=stag.mesh.geometry;let common=0,freed=0;
 city.addEventListener('dispose',()=>freed++);
 v.stock.addEventListener('dispose',()=>common++);
 for(let page=0;page<C.FOLIO_LEAVES;page++){
   C.folioAssembly(v,page);C.folioLift(v,3.15,1,false);
   const owned=new Set(),events=new Map();
   v.mount.traverse(o=>{
      if(o.geometry&&!o.isSprite)owned.add(o.geometry);
      if(o.material&&o.material!==v.stock)owned.add(o.material);
      if(o.skeleton)assert.ok(o.geometry!==city);
   });
   for(const res of owned)res.addEventListener('dispose',()=>events.set(res,(events.get(res)||0)+1));
   C.folioAssembly(v,(page+1)%C.FOLIO_LEAVES);
   assert.ok(owned.size>1);assert.equal(events.size,owned.size);
   assert.ok([...events.values()].every(n=>n===1));
   assert.equal(common,0);
 }
 C.folioDispose(v);assert.equal(common,1);assert.equal(freed,0);
 const again=C.crewEnemyRig('aster');
 assert.ok(again.mesh.geometry===city);
});
test('The little train keeps all nine cars coupled through the seam, backwards too',()=>{
 const {route}=C.folioRail(),run=C.lineSkeleton();
 for(let i=-720;i<=720;i++){
    C.linePose(run,i*route.length/720,route);
    const joints=run.joints;
    assert.equal(joints.length,10);
    for(let j=1;j<joints.length;j++){
       const a=joints[j-1],b=joints[j];
       near(Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z),C.lineLength,2e-9);
    }
 }
});
test('The flying letter returns to its own face only after the second lap',()=>{
 const point=C.folioFoldPoint;
 for(let i=-128;i<=256;i++){
   const t=i*C.TURN_SPAN/128,a=C.folioFoldFrame(t),b=C.folioFoldFrame(t+C.TURN_LENGTH);
   near(point(t,35.2,8).distanceTo(point(t+C.TURN_SPAN,-35.2,-8)),0,1e-9);
   assert.ok(point(t,35.2,8).distanceTo(point(t+C.TURN_SPAN,35.2,8))>.4);
   for(const key of ['right','up','ahead','p'])near(a[key].distanceTo(b[key]),0,1e-8);
   near(a.right.length(),1);near(a.up.length(),1);near(a.ahead.length(),1);
   near(a.up.dot(a.ahead),0);near(a.right.clone().cross(a.up).dot(a.ahead),1);
 }
});

test('Both Piper miniatures carry a rider through a full turn without leaving the phone frame',()=>{
 const v=C.folioStage(true),s=C.folioState(7),w=360,h=740,slot={width:326,height:376,y:62};
 for(const wing of [1,2]){
    v.data={wing};s.open=1;C.folioAssembly(v,7);
    const rig=[];
    v.mount.traverse(o=>{if(o.isSkinnedMesh)rig.push(o);});
    assert.equal(rig.length,5);
    for(let i=0;i<12;i++){
       s.time=i*.981;s.yaw=i*Math.PI/6;
       C.folioLift(v,s.time,1,false);v.sc.updateMatrixWorld(true);
       C.folioCamera(v,s,w,h,slot,false);
       const {low,high,tri,count}=limits(v.mount,v.cam);
       assert.ok(low.x>=-slot.width/w&&high.x<=slot.width/w);
       assert.ok(low.y>=1-2*(slot.y+slot.height)/h&&high.y<=1-2*slot.y/h);
       assert.ok(tri<59000&&count<=42);
    }
 }
 C.folioDispose(v);
});

test('Pleat keeps all sixteen hinges joined and its final miniature separate from the rescue rig',()=>{
 const full=C.crewTailor('mother-of-pearl',C.crewLumiPattern,0xc4e9ff);
 const v=C.folioStage(),s=C.folioState(8);
 const stock=full.mesh.geometry;
 let released=0;stock.addEventListener('dispose',()=>released++);
 v.data={lamps:15,mother:true,reply:true};
 s.open=1;C.folioAssembly(v,8);
 let miniature;
 v.mount.traverse(o=>{if(o.name==='mother-of-pearl')miniature=o;});
 assert.ok(miniature&&miniature.isSkinnedMesh&&miniature.geometry!==stock);
 const spokes=v.lifts[0].node.children.filter(g=>g.isGroup);
 assert.equal(spokes.length,4);
 const slots=[[390,720,65,327],[1412,663,69,212],[2440,1440,40,45]];
 let seams=0;
 for(let j=0;j<96;j++){
    s.time=j*.189;s.yaw=j*2*Math.PI/96;
    C.folioLift(v,s.time,1,false);v.sc.updateMatrixWorld(true);
    for(const group of spokes){
       const [port,...pieces]=group.children;
       const leaves=pieces.slice(0,4);
       let x=.712,y=.262;
       const width=Math.abs(leaves[0].position.x-x)*2/Math.cos(leaves[0].rotation.z);
       for(const leaf of leaves){
          const {position,rotation}=leaf;
          const dx=width*.5*Math.cos(rotation.z),dy=width*.5*Math.sin(rotation.z);
          near(position.x-dx,x);near(position.y-dy,y);
          x+=dx*2;y+=dy*2;seams++;
       }
       near(y,.262);near(x,port.position.x-(width>.4?.717:.458));
    }
    const [w,h,top,bottom]=slots[j%3];
    const slot={width:w-39,height:h-top-bottom,y:top};
    C.folioCamera(v,s,w,h,slot,false);
    const {low,high,tri,count}=limits(v.mount,v.cam);
    assert.ok(low.x>=-slot.width/w&&high.x<=slot.width/w);
    assert.ok(low.y>=2*bottom/h-1&&high.y<=1-2*top/h);
    assert.ok(tri<59000&&count<=42);
 }
 assert.equal(seams,1536);
 C.folioDispose(v);assert.equal(released,0);C.crewDropRig(full);
});
