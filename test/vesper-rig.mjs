import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {duelKit} from './duel-riglib.mjs';
import {flyleaf,postmarks} from './vesper-route.mjs';

const read=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const kit=duelKit([
 read('73_guardians'),read('73_wake_rider'),read('74_storm_ink'),read('74_wick_comet'),
 read('72_court').match(/function flatModel\([\s\S]*?\n\}/)[0],
 read('60_look').match(/const M4 = .*\nconst setInst = .*/)[0],
 read('74_first_kindred').split('function kindredBuild(')[0],
 read('74_other_wing').match(/function otherPaper[\s\S]*?\n\}/)[0],
 read('52_star_flight'),read('74_star_rider'),read('74_star_escort'),
 read('74_vesper_roam'),read('74_vesper_flock'),read('74_vesper_seals'),
 `const STEP=1/120,CAM={yaw:0,pitch:-.19,dist:6.6,idle:10},featherGear={blade:makeQuill(TK.root)};
 let P,trip,hawkTarget,horiz,groundAt,waterAt,quireCast,GLYPH,clock=0;
 let hawkField,hawkSix,hawkOpen,hawkFlight,hawkReach;
 function begin(w){
    ({P,trip,hawkTarget,horiz,groundAt,waterAt,quireCast,GLYPH,hawkField,hawkSix,hawkOpen,hawkFlight,hawkReach}=w);
    journal.duels.kite=w.journal.duels.kite;
    starTakeOff(w.trip.hawk);
 }
 const nib=()=>featherGear.blade.root.localToWorld(crewV(.16,.013,-1.91));
 function render(w,dt){
    clock=w.clock;
    TK.root.position.set(P.x,P.y,P.z);
    hawkLens(trip.hawk,dt);
    camera.updateMatrixWorld(true);starRideArt(true,clock);
 }
 `
].join('\n'),['render','begin','nib','starRideArt','starBird','CAM','hawkFliesOff']);

test('both chase lenses see the saddle, the six escorts and a letter written by the flock',()=>{
 for(const calm of [false,true]){
    const k=kit.courtTest(calm),w=flyleaf();
    const {camera:c}=k,vec=()=>new kit.THREE.Vector3();
    c.aspect=calm?390/844:16/9;
    w.hawkLaunch();k.begin(w);
    let stroke=0,pose=0,count=0,last=null,step=0,low=1,high=0,far=0,turn=0,nearest=99;
    const q=postmarks(w,q=>{
       if(q.tick%4)return;
       k.render(w,4/120);
       const v=k.starBird();
       if(calm)assert.ok(Math.abs(c.matrixWorld.elements[1])<1e-5);
       if(last)turn=Math.max(turn,c.quaternion.angleTo(last));
       last=c.quaternion.clone();
       assert.ok(v.root.visible&&v.lines.used()<788);
       let size=0;
       for(const {flock,flap} of v.post.birds){
          size+=flock.count;
          assert.ok(flock.count<=flap.count);
          assert.ok(flock.instanceMatrix.array.subarray(0,16*flock.count).every(Number.isFinite));
       }
       count=Math.max(count,size);
       if(v.post.seal.visible)stroke++;
       if(q.tick<134)return;
       const saddle=v.seat.getWorldPosition(vec()),hip=k.TK.body.getWorldPosition(vec());
       const gap=saddle.distanceTo(hip);
       low=Math.min(gap,low);high=Math.max(gap,high);
       nearest=Math.min(nearest,c.position.distanceTo(saddle));
       const screen=saddle.project(c);
       far=Math.max(far,Math.abs(screen.x),Math.abs(screen.y));
       step=Math.max(step,v.lines.used());
       pose++;
    },958);
    assert.ok(nearest>5&&step>100);
    assert.ok(pose>1184&&stroke>720&&turn<.18);
    assert.ok(low>.215&&high<.64&&far<.823);
    assert.equal(count,calm?72:180);
    k.hawkFliesOff(q);
    w.IN.drop=1;w.step();
    k.starRideArt(false,0);
    const v=k.starBird();
    assert.equal(v.post.root.visible,false);
    assert.equal(v.root.visible,false);
    assert.equal(v.lines.used(),0);
 }
});

test('all six folds fit above the saddle and the seventh seal reaches the raised quill',()=>{
 for(const [aspect,calm] of [[16/9,false],[390/844,false],[280/656,true],[16/9,true],[688/600,false]]){
    const k=kit.courtTest(calm),w=flyleaf(),c=k.camera;
    const p=new kit.THREE.Vector3(),m=new kit.THREE.Matrix4();
    c.aspect=aspect;
    w.hawkLaunch();
    k.begin(w);
    let seen=0;
    postmarks(w,q=>{
       if(q.tick%4||q.lit<127)return;
       k.render(w,1/30);
       const v=k.starBird(),j=q.tick-q.at;
       const {wax,birds}=v.post;
       if(j>640){
          assert.equal(wax.visible,false);
          if(j<692){
             const nib=k.nib().project(c);
             assert.ok(Math.abs(nib.x)<.82&&Math.abs(nib.y)<.77);
             assert.ok(nib.y>v.seat.getWorldPosition(p).project(c).y+.056);
          }
       }
       if(j<144||j>448)return;
       assert.ok(wax.visible);
       assert.ok(wax.scale.x>=1);
       const saddle=v.seat.getWorldPosition(p).project(c).y;
       v.post.root.updateMatrixWorld();
       for(const [index,{flock}] of birds.entries()){
          // The six individual escorts are appended after the folds.
          const n=(calm?11:29)*(index?4:2);
          assert.ok(flock.count>=n);
          for(let i=0;i<n;i++){
             flock.getMatrixAt(i,m);
             p.setFromMatrixPosition(m).applyMatrix4(flock.matrixWorld).project(c);
             assert.ok(p.z<1&&p.z>0&&Math.abs(p.x)<.872);
             assert.ok(p.y>saddle+.116&&p.y<.758);
             seen++;
          }
       }
    },696);
    assert.ok(seen>=75*6*(calm?11:29));
 }
});
