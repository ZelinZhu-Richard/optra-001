import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';

const read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const game=boot('2026-12-29');
const kit=rigBoot({
 terrain:game,
 source:[
    'const {STEP,morrowSeek,sparkLaunch,sparkLean,sparkTarget,sparkBasis,sparkPoint,sparkSplice,sparkMarks,sparkLand,sparkParting,sparkHeight,sparkPlace}=terrain;',
    'const camera=new THREE.PerspectiveCamera(58,1,.08,1100),scene=new THREE.Scene(),spotTex=null,beamTex=null;',
    read('72_court').split('function flatModel')[0],
    read('52_first_edda'),read('74_storm_ink'),read('74_first_light'),read('74_first_edda')
 ].join('\n'),
 exports:['eddaLens','eddaBook','eddaOffset','eddaDawnBank','eddaFirstStar','eddaThreads','camera','scene','sparkCamera']
});
const {THREE,crewV:V,camera}=kit;
const a={root:kit.scene,marks:[{root:new THREE.Group()}],ribbons:[{tip:V()},{tip:V()}]};
const first=a.marks[0],target=game.sparkTarget(0,1);
function fly(q,f,aspect=16/9){
 const p=game.sparkPlace(q);
 camera.aspect=aspect;
 kit.sparkCamera(q,p);kit.eddaLens(q);
 kit.eddaDawnBank(a,f,q);
 first.root.position.set(target.x,target.y,target.z);
 first.root.scale.setScalar(1);
 first.root.visible=true;
 if(a.edda?.root.visible)kit.eddaFirstStar(a.edda,first,q);
 for(const d of [-1,1]){
    const tip=game.sparkPoint(p,d*1.65,2.2+.21*q.h,-1);
    a.ribbons[+(d>0)].tip.copy(tip);
 }
 kit.eddaThreads(a,q,f.spray);
 return p;
}
// Match the fin hinges and vertex shader, including the flexible
// tail. Sample the inside of the broad fins as well as the edges.
function clearance(rows){
 const p=V(),gate=V(target.x,target.y,target.z),lamp=game.LAMP;
 const bow=V(),tip=V(),stern=V();
 let cliff=Infinity,tower=Infinity,star=Infinity,samples=0;
 function probe(p){
    const h=Math.max(0,game.groundAt(p.x,p.z));
    cliff=Math.min(cliff,p.y-h);
    const r=Math.hypot(p.x-lamp.x,p.z-lamp.z);
    // Enclose roof, spire and brass rod in separate cylinders.
    const above=lamp.top-p.y;
    tower=Math.min(tower,Math.max(-above-.28,r-.77),Math.max(5.61-above,r-1.23),Math.max(8.79-above,r-6.15));
    star=Math.min(star,p.distanceToSquared(gate));
    samples++;
 }
 for(const [unfold,pace,when] of rows){
    const q=game.sparkNew(),f={spout:kit.eddaBook()};
    while(q.t<7.5){
       const tap=!q.open?q.t>=unfold:!q.beats&&q.t-kit.eddaOffset(q)>=when;
       game.sparkStep(q,{tap,dive:pace},e=>{if(e==='beat')f.spout.beat(q);});
       if(q.tick%9||!q.open)continue;
       kit.eddaDawnBank(a,f,q);
       const {root,clock,veil}=a.edda,t=clock.value;
       if(!root.visible||!veil.value)continue;
       let fins=0,keel=0;
       root.traverse(o=>{
          if(!o.isMesh)return;
          const pos=o.geometry.attributes.position,crease=o.material.userData.u.uCrease.value;
          const body=crease===.236,fin=crease===.159;
          if(!fin&&!body)return;
          if(fin)fins++;else keel++;
          for(let i=0;i<pos.count;i++){
             p.fromBufferAttribute(pos,i);
             if(body&&p.z<-17){
                const u=Math.min(1,(-p.z-17)/34),k=u*u*(3-2*u);
                p.y+=k*(7.22*Math.sin(1.43*t+.067*p.z)+2.62*Math.sin(.81*t+.087*p.x));
                p.x+=k*1.45*Math.sin(t*1.29+.045*p.z);
             }
             probe(p.applyMatrix4(o.matrixWorld));
             if(!fin)continue;
             if(i%3===0)bow.copy(p);
             if(i%3===1)tip.copy(p);
             if(i%3!==2)continue;
             stern.copy(p);
             for(let b=0;b<5;b++)for(let c=0;c<=5-b;c++){
                p.copy(bow).multiplyScalar(1-(b+c)/5).addScaledVector(tip,b/5).addScaledVector(stern,c/5);
                probe(p);
             }
          }
       });
       assert.equal(fins,2);assert.equal(keel,1);
    }
 }
 return {cliff,tower,star:Math.sqrt(star),samples};
}

test('Edda clears the island, lamp house and the scoring ring on both strokes',t=>{
 const rows=[[-2,0,9],[.76,0,2.216],[1.357,1,3.44],[2.113,-1,3.143],[2.75,1,3.63],[4,-1,3.4],[4,1,9]];
 const {cliff,tower,star,samples}=clearance(rows);
 t.diagnostic(samples+' samples, gaps '+[cliff,tower,star].map(v=>v.toFixed(2)).join(' / '));
 assert.ok(samples>2e6);
 assert.ok(cliff>4&&tower>1.4&&star>7.2);
});

test('the lit rooms, paper and both wing traces reverse cleanly across a seek',()=>{
 for(const [unfold,when,rooms] of [[.43,2.53,8],[2.249,3.28,15],[4,3.63,15],[4,9,0]]){
    const q=game.sparkNew(),f={spout:kit.eddaBook()},stamp=[];
    let peak=0,window=0;
    const image=()=>{
       const v=a.libraryInk;
       const pages=v.books?.pages;
       const n=pages?.visible?pages.count:0;
       peak=Math.max(peak,n);
       const lit=a.edda.lights.slice(1).filter(m=>m.visible).length;
       window=Math.max(window,lit);
       const m=v.root.children[0].geometry;
       return [lit,n,a.edda.root.matrixWorld.toArray(),first.root.position.toArray(),
          n?pages.instanceMatrix.array.slice(0,n*16):null,
          m.attributes.position.array.slice(0,m.drawRange.count*2)];
    };
    while(q.t<7.55){
       const tap=!q.open?q.t>=unfold:!q.beats&&q.t-kit.eddaOffset(q)>=when;
       game.sparkStep(q,{tap},e=>{if(e==='beat')f.spout.beat(q);});
       if(!q.open||q.tick%17)continue;
       fly(q,f);
       if(q.next||!f.spray)continue;
       stamp.push([structuredClone(q),image()]);
    }
    assert.ok(!a.edda.root.visible&&!a.libraryInk.root.visible);
    assert.equal(window,rooms);assert.equal(peak,rooms*2);
    for(const [frame,picture] of stamp.reverse()){
       fly(frame,f);
       assert.deepEqual(image(),picture);
    }
 }
});

test('a late fold and full bank still leave the star in sight when it turns silver',t=>{
 let worst=0,samples=0;
 for(const aspect of [9/21,390/844,688/600,16/9,21/9])for(const unfold of [.42,1.942,2.49,2.944,4]){
    for(const steer of [-1,0,1])for(const dive of [-1,1]){
       const q=game.sparkNew(),f={spout:kit.eddaBook()};
       while(q.t<4.84){
          game.sparkStep(q,{tap:!q.open&&q.t>=unfold,steer,dive});
          if(!q.open||q.t-kit.eddaOffset(q)<3.12)continue;
          fly(q,f,aspect);
          if(f.spray?.ready!==2)continue;
          const p=first.root.position.clone();
          assert.ok(first.root.visible&&p.distanceTo(V(target.x,target.y,target.z))<1e-8);
          p.project(camera);
          assert.ok(p.z<1&&p.z>0);
          worst=Math.max(worst,Math.abs(p.x),Math.abs(p.y));samples++;
          break;
       }
    }
 }
 t.diagnostic(samples+' silver cues, max |NDC| '+worst.toFixed(3));
 assert.equal(samples,150);assert.ok(worst<.905);
});

test('a player can see the scoring centre past both currents of printed books',t=>{
 const m=new THREE.Matrix4(),w=V(),p=V(),z=V();
 let samples=0;
 for(const aspect of [390/844,688/600,16/9])for(const unfold of [.56,2.1,4])for(const steer of [-1,0,1]){
    const q=game.sparkNew(),f={spout:kit.eddaBook()};
    while(!q.next){
       const tap=!q.open?q.t>=unfold:!q.beats&&q.t-kit.eddaOffset(q)>=3.376;
       game.sparkStep(q,{tap,steer},e=>{if(e==='beat')f.spout.beat(q);});
       if(!q.beats||q.tick%5||q.next)continue;
       fly(q,f,aspect);
       const pages=a.libraryInk.books?.pages;
       if(!pages?.visible)continue;
       z.copy(first.root.position).applyMatrix4(camera.matrixWorldInverse);
       for(let i=0;i<pages.count;i++){
          pages.getMatrixAt(i,m);
          w.setFromMatrixScale(m);
          p.setFromMatrixPosition(m).applyMatrix4(camera.matrixWorldInverse);
          if(p.z<z.z)continue;
          const miss=Math.hypot(p.x-z.x*p.z/z.z,p.y-z.y*p.z/z.z)-1.052*w.x;
          assert.ok(miss>Math.min(.14,1.701/-z.z)*-p.z);samples++;
       }
    }
 }
 t.diagnostic(samples+' book crossings');assert.ok(samples>1000);
});
