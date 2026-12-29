import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {duelKit} from './duel-riglib.mjs';
import {boot} from './core.mjs';

const world=boot('2026-12-29');
const read=f=>readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const kit=duelKit([
 read('74_edge').match(/function edgeFlex\([\s\S]*?\n\}/)[0],read('73_guardians'),read('73_wake_rider'),read('74_storm_ink'),read('74_wick_comet'),
 read('72_court').match(/function flatModel\([\s\S]*?\n\}/)[0],
 read('73_bath_light').match(/const pearlPaint=.+/)[0],
 read('73_bath_render').split('function saltPaint')[0],
 read('27_waterway').split('function marbleHead')[0],
 read('75_turn_fish').split('function marbleLive')[0],read('73_first_reply'),
 read('52_powers').match(/const islandFlight=.+/)[0],
 read('52_star_flight'),read('74_star_lanterns'),read('52_north'),
 read('74_north_rider'),read('74_north_dragon'),read('74_north_ink'),read('74_north_porch'),
 read('81_north'),read('71_north'),read('71_star_flight'),
 `const STEP=1/120,clock=0,trip={},CAM={want:6.6},P={},featherGear={blade:makeQuill(TK.root)};
 const padUI=false,touchHints=()=>false,key=k=>k;
 journal.duels.kite={wins:1};journal.duels.seal={wins:1};
 const northArt=()=>northMount;
 let groundAt;function useHill(f){groundAt=f;}
 const hear=[],tuneLine=()=>[1,4,6,2,5,null,3,4],scaleFor=()=>k=>178+k*26;
 const hillVoices=fn=>fn(),paperVoice=(...a)=>hear.push(a),tone=()=>{},sfx=()=>{},noise=()=>{},setLoop=()=>{},hillQuiet=()=>{};`
].join('\n'),['CAM','P','trip','northNew','northSpot','northStick','northTakeOff','northGate','northLens',
 'northEnd','northRider','northMotion','northArt','northPrompt','northScore','northSound',
 'featherGear','hear','useHill']);
const V=(...args)=>new kit.THREE.Vector3(...args);
function scene(k,side,ratio,each,style='win',offset=12){
 const {P,CAM,camera}=k;
 k.useHill(world.groundAt);
 camera.aspect=ratio;
 Object.assign(P,world.currents[2].site);
 Object.assign(CAM,{yaw:1.42,pitch:-.19,dist:6.8,fov:58,tx:P.x,ty:P.y+1.41,tz:P.z});
 const q=k.trip.north=k.northNew(P,side);
 k.northTakeOff(q);
 while(q.tick<k.northEnd){
    const g=k.northGate(q),m=q.marks.at(-1),seek=style==='win'&&(!m?.grade||q.tick-m.at>=140);
    const axis=x=>Math.max(-1,Math.min(1,x*.933));
    const x=seek&&g?axis(g.dx):style==='dive'?side:0;
    const y=seek&&g?axis(g.dy):style==='dive'?-1:0;
    const press=style==='win'&&(g?.left===offset+1||m&&m.grade&&q.tick-m.at===108);
    k.northStick(q,x,y,!!press);
    Object.assign(P,k.northSpot(q));
    k.TK.root.position.set(P.x,P.y,P.z);
    k.northLens(q);camera.updateMatrixWorld(true);
    each(q,k);
 }
 k.trip.north=null;k.northRider(false);
 return q;
}
test('the wing comes under either coat, the quill finds the addressed ink and every echo reaches the bell',()=>{
 const k=kit;
 for(const side of [-1,1]){
    k.testCoat(side<0);
    const q=scene(k,side,1.73,q=>{
       const m=q.marks.at(-1);
       if(q.tick%37&&q.tick!==m?.at&&q.tick!==m?.ring)return;
       k.northRider(true);
       const v=k.northArt();
       assert.ok(v.root.visible);
       assert.equal(v.ray.mesh.visible,side<0);assert.equal(v.fish.mesh.visible,side>0);
       if(q.tick>142&&q.tick<2800){
          const seat=v.seat.getWorldPosition(V()),hip=k.TK.body.getWorldPosition(V());
          assert.ok(hip.distanceTo(seat)<.68&&hip.distanceTo(seat)>.36);
          const at=k.TK.j.eR.localToWorld(V(0,-.258,0));
          assert.ok(k.featherGear.blade.root.getWorldPosition(V()).distanceTo(at)<1e-5);
       }
       if(q.tick===m?.at){
          assert.ok(v.tip.distanceTo(k.featherGear.blade.root.localToWorld(V(.16,.013,-1.91)))<1e-5);
          assert.ok(v.tip.distanceTo(v.bell)>4);
       }
       if(q.tick===m?.ring){
          const p=v.bell.clone().project(k.camera);
          assert.ok(Math.max(Math.abs(p.x),Math.abs(p.y))<.89,'bell in sight '+p.toArray());
       }
    });
    assert.deepEqual([q.gold,q.echo],[63,63]);
    assert.ok(!k.northArt().root.visible);
 }
});

test('keep the pilot and the bell in view during climbs, dives and inside turns',t=>{
 let high=0,maxX=0,maxY=0,roll=0;
 for(const ratio of [.462,1.12,2.166])for(const calm of [false,true]){
    const k=calm?kit.courtTest(true):kit;
    for(const style of ['win','dive','idle']){
       let last;
       scene(k,calm?-1:1,ratio,(q,k)=>{
          const m=q.marks.at(-1),n=q.tick;
          if(last)high=Math.max(high,last.angleTo(k.camera.quaternion));
          last=k.camera.quaternion.clone();
          if(n<249||n>2720)return;
          const at=V(k.P.x,k.P.y+1.14,k.P.z).project(k.camera);
          maxX=Math.max(maxX,Math.abs(at.x));maxY=Math.max(maxY,Math.abs(at.y));
          if(calm)roll=Math.max(roll,Math.abs(V(1,0,0).applyQuaternion(k.camera.quaternion).y));
          if(style==='win'&&m?.grade&&[76,93,108,119,139].includes(n-m.at)){
             k.northRider(true);
             const p=k.northArt().bell.clone().project(k.camera);
             assert.ok(Math.abs(p.x)<.87&&Math.abs(p.y)<.92,'bell '+ratio+' '+n+' '+p.toArray());
          }
       },style);
    }
 }
 t.diagnostic(JSON.stringify({high,maxX,maxY,roll}));
 assert.ok(roll<1e-6);
 assert.ok(maxX<.8&&maxY<.84);
 assert.ok(high<.034);
});
test('prompt, touch and sound all use the same parry and reply windows',()=>{
 const k=kit;
 for(const style of ['win','idle']){
    let cuts=0,rings=0,strikes=0,cues=0,side=false,high=false,low=false;
    const q=scene(k,-1,1.3,(q,k)=>{
       const s=k.northPrompt(q);
       if(s.str.includes('Cut now')){
          assert.ok(s.k>0);cuts++;
       }
       if(s.str.includes('Ring the bell')){
          assert.ok(s.second&&s.k>0);rings++;
       }
       if(s.str.includes('Left'))side=true;
       if(s.str.includes('Climb'))high=true;
       if(s.str.includes('Dive'))low=true;
       const m=q.marks.at(-1);
       if(m&&m.at===q.tick){
          k.northSound(m.grade?'ink':'miss',q);
          strikes+=+!!m.grade;
       }
       if(q.tick===q.follow)k.northSound('echo',q);
       if(q.tick===q.cut)k.northSound('cut',q);
       if(q.tick%4)return;
       k.northScore(q);
       const count=k.hear.length;
       k.northScore(q);assert.equal(k.hear.length,count);
       for(const a of k.hear.splice(0)){assert.ok(a.every(Number.isFinite));cues++;}
    },style);
    if(style==='win'){
       assert.equal(q.lit,63);assert.equal(strikes,6);
       assert.ok(cuts>300&&rings>130);
    }else{
       assert.ok(side&&high&&low);assert.equal(strikes|rings,0);
    }
    assert.ok(cues>60);
 }
});

test('the head, jaw and every coil stay away from cliffs and the Lantern Line',t=>{
 // Test the bones that actually draw the dragon. A centreline can be
 // clear even while a vertebra on the far side overlaps a carriage.
 const dots=world.lineCourse.dots;
 let closest=1e6,below=1e6;
 const check=(p,n)=>{
    for(let i=0;i<dots.length;i+=3){
       const b=dots[i],x=p.x-b.x;
       if(Math.abs(x)>16)continue;
       closest=Math.min(closest,x*x+(p.y-b.y)**2+(p.z-b.z)**2);
    }
    below=Math.min(below,p.y-world.groundAt(p.x,p.z));
    assert.ok(!world.nearSurface(p.x,p.y,p.z,1.71),'cliff at '+n+' '+p.toArray());
 };
 for(const calm of [false,true])for(const side of [-1,1])for(const style of ['win','idle']){
    const k=calm?kit.courtTest(true):kit;
    scene(k,side,side<0?.462:1.772,(q,k)=>{
       const n=q.tick;
       if(n%10||n<260||n>2778)return;
       k.northRider(true);
       const v=k.northArt(),b=v.dragon;
       check(k.camera.position,n);check(b.skull.getWorldPosition(V()),n);check(v.mouth,n);
       const ribs=b.body.children.filter(o=>o.isMesh);
       assert.equal(ribs.length,24);
       for(const rib of ribs)check(rib.getWorldPosition(V()),n);
    },style);
 }
 t.diagnostic('Dragon and camera closest to train '+Math.sqrt(closest).toFixed(2)+' m, ground '+below.toFixed(2)+' m');
 assert.ok(Math.sqrt(closest)>8&&below>3.5);
});
