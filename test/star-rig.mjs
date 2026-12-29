import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {duelKit} from './duel-riglib.mjs';
import {Bot} from './bot.mjs';
import {starBridge} from './star-route.mjs';

const read=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const bot=new Bot('2026-12-29'),{W:w}=bot;
starBridge(bot);
const kit=duelKit([
 read('73_guardians'),read('73_wake_rider'),read('74_storm_ink'),read('74_wick_comet'),
 read('72_court').match(/function flatModel\([\s\S]*?\n\}/)[0],
 read('52_powers').match(/const islandFlight=.+/)[0],
 read('52_star_flight'),read('74_star_escort'),read('74_star_lanterns'),read('74_star_rider'),read('81_star_guide'),read('71_star_flight'),
 `const STEP=1/120,trip={},CAM={want:6.6},P={},clock=0;
  const guardiansHome=${JSON.stringify(w.guardiansHome)},featherGear={blade:makeQuill(TK.root)};
  const padUI=false,touchHints=()=>false,key=k=>k;
  let groundAt=()=>0;
  journal.duels.kite={wins:1};
  function terrain(f){groundAt=f;}`
].join('\n'),['starLens','starAirframe','starTakeOff','starBird','starRideArt','starFold','starWords','starBar',
 'starReady','starWindow','starNew','starStick','starPlace','terrain','CAM','P','trip','featherGear']);
const vec=(x,y,z)=>new kit.THREE.Vector3(x,y,z);
function cross(k,offset=12,each=()=>{},axis='',hold=0){
 k.terrain(w.groundAt);
 const q=k.trip.star=k.starNew(bot.P);
 const v=k.starBird();
 const {CAM,P}=k;
 Object.assign(P,bot.P);
 Object.assign(CAM,{yaw:-1.117,pitch:.123,dist:12.49,fov:69.38,tx:P.x-2,ty:P.y+1.11,tz:P.z-1.32});
 k.starTakeOff(q);
 let i=0;
 for(;q.tick<w.starEnd;){
    const g=w.starLights[q.next],steer=axis==='miss'?0:g?Math.max(-1,Math.min(1,1.313*(g.lane+hold-q.lane))):0;
    const tap=g&&g.at===q.tick+offset+1;
    k.starStick(q,steer,tap);
    Object.assign(P,k.starPlace(q));
    k.TK.root.position.set(P.x,P.y,P.z);
    each(q,v,i++);
 }
 return q;
}
function draw(k){
 k.starLens(k.trip.star);k.camera.updateMatrixWorld(true);
 k.starRideArt(true,0);
}
test('a cut brings a real star knot to the point of the real blade across the whole valid timing window',()=>{
 const k=kit;
 const snapshot=JSON.stringify(k.journal);
 const n=k.court.root.children.length;
 for(const offset of [68,47,23,9,0,-6,-11]){
    let count=0;
    const q=cross(k,offset,(q,v)=>{
       const mark=q.marks.at(-1);
       if(!mark||q.tick!==mark.at)return;
       draw(k);
       const {blade}=k.featherGear;
       assert.ok(blade.root.visible&&blade.enamel[0].visible);
       const stem=k.TK.j.eR.localToWorld(vec(0,-.258,0));
       assert.ok(stem.distanceTo(blade.root.getWorldPosition(vec()))<1e-6);
       const tip=blade.root.localToWorld(vec(.16,.013,-1.91));
       const gate=v.gates[q.next-1],spot=gate.knot.getWorldPosition(vec());
       assert.ok(spot.distanceTo(tip)<1e-5,'knot touches quill '+spot.distanceTo(tip));
       count++;
    });
    assert.equal(q.lit,15);assert.equal(q.gold,offset>23?0:15);assert.equal(count,4);
 }
 assert.equal(k.court.root.children.length,n);
 assert.equal(JSON.stringify(k.journal),snapshot);
});
test('the hawk follows Tuck, with a steady horizon in Calm and a level handoff to the island',()=>{
 for(const calm of [false,true]){
    const k=kit.courtTest(calm);
    for(const aspect of [320/812,390/844,1,688/600,16/9,21/9]){
       k.camera.aspect=aspect;
       let last,high=0,cnt=0;
       const q=cross(k,12,(q,v)=>{
          if(q.tick%2&&q.tick%11)return;
          k.starLens(q);
          const {camera:c,P}=k;c.updateMatrixWorld(true);
          const hand=vec(P.x,P.y+1.05,P.z).project(c);
          assert.ok(Math.abs(hand.x)<.969&&Math.abs(hand.y)<.831&&hand.z>-1&&hand.z<1,
             aspect+' at '+q.tick+' / '+hand.toArray());
          if(calm)assert.ok(Math.abs(c.matrixWorld.elements[1])<1e-5);
          if(last)high=Math.max(high,c.quaternion.angleTo(last));
          last=c.quaternion.clone();
          if(q.tick%14)return;
          k.starRideArt(true,0);
          assert.ok(v.lines.used()<788&&v.root.visible);
          const seat=v.seat.getWorldPosition(vec());
          if(q.tick>=156&&q.tick<1940){
             const hip=k.TK.body.getWorldPosition(vec());
             const h=hip.distanceTo(seat);
             assert.ok(h>.23&&h<.581,'saddle gap '+h);
             cnt++;
          }
       });
       assert.ok(high<.067,'angle in two ticks '+high);assert.ok(cnt>116);
       assert.ok(q.gold===15);
       k.trip.star=null;k.starRideArt(false,0);
       assert.equal(k.starBird().root.visible,false);
    }
 }
});
test('a missed stroke leaves the silk intact and cues the next side, a full catch builds six voices',()=>{
 const k=kit,line=[4,5,8,6,11,null,7,5,1,3,4,3,7,6];
 let lead='',grade='',warning='',beat=0;
 const q=cross(k,12,(q,v)=>{
    if(q.tick===663)lead=k.starWords(q,w.starLights[q.next]);
    if(q.tick===1109)grade=k.starWords(q,w.starLights[q.next]);
    if(q.tick===1222)warning=k.starWords(q,w.starLights[q.next]);
    const at=q.tick-w.starLights[q.next]?.at;
    if(at!==-1)return;
    draw(k);
    const g=v.gates[q.next],slot=g.fold.cut;
    if(q.next){
       assert.ok(g.knot.position.distanceTo(slot)<1e-5);
       assert.ok(!k.starWords(q,w.starLights[q.next]).includes('Cut now'));
    }
    beat++;
 },'miss');
 assert.equal(q.lit,1);assert.equal(beat,4);
 assert.match(lead,/Left/);assert.match(grade,/Right/);assert.match(warning,/mark/);
 const voices=lit=>Array.from({length:42},(_,j)=>k.starBar({lit},line,j)).flat();
 const full=voices(15),few=voices(0);
 assert.equal(new Set(full.map(a=>a.v)).size,6);
 assert.ok(few.length*2<full.length);
 for(const n of full)assert.ok(n.len>0&&n.gain>0&&n.gain<=.12&&Number.isInteger(n.d)&&Math.abs(n.side)<1);
});
