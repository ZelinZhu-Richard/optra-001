import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';
const w=boot('2026-12-29'),l=w.LAMP;
const read=f=>readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const {THREE,summitLens,summitVault,summitAnswer,summitWords,events,camera}=rigBoot({
 terrain:l,
 source:[read('68_watch'),read('71_first_light'),read('74_first_stars'),read('74_watch_sky'),`
    const LAMP=terrain,camera=new THREE.PerspectiveCamera(),events=[];
    const Q4=new THREE.Quaternion(),E3=new THREE.Euler();
    const hillVoices=batch=>batch(),record=(...a)=>events.push(a);
    const noise=record,tone=record,tine=record,paperVoice=(...a)=>record('stamp',...a),scaleFor=()=>v=>v;
    const setInst=(m,i,x,y,z,q,s)=>m.setMatrixAt(i,new THREE.Matrix4().compose(crewV(x,y,z),q,crewV(s,s,s)));
    const wickStitch=()=>{};
 `].join('\n'),exports:['summitLens','summitVault','summitAnswer','summitWords','camera','events']
});
const vec=p=>new THREE.Vector3(p.x,p.y,p.z);
const see=(a,b)=>{
 const gap=vec(b).sub(a),n=gap.length();gap.normalize();
 return w.rayHit(a.x,a.y,a.z,...gap.toArray(),n)>=n-.01;
};
function project(f,aspect){
 camera.aspect=aspect;camera.fov=f.fov;camera.updateProjectionMatrix();
 camera.position.copy(f.eye);camera.lookAt(vec(f.look));camera.updateMatrixWorld(true);
 return vec(f.bird).project(camera);
}
const sides=[-1,1],screens=[.39,.76,1,1.79,2.45];
test('Both exits clear the pillars, roof and hanging lanterns throughout the rise',()=>{
 const before=JSON.stringify(w.snapshot());
 for(const d of sides)for(const x of sides)for(const ratio of screens){
    const p={x:3.113*x,z:l.z};
    let prev;
    for(let i=0;i<=1068;i++){
       const t=i/120,f=summitLens(t,p,l,d,ratio),on=project(f,ratio);
       if(prev){
          assert.ok(see(prev.eye,f.eye),'camera path '+t);
          assert.ok(vec(f.eye).distanceTo(prev.eye)<.293,'jump '+t);
          if(t<5.55)assert.ok(see(prev.bird,f.bird),'flight '+t);
       }
       if(t<5.33){
          assert.ok(see(f.eye,f.bird),'occlusion '+[t,x,d,ratio]);
          assert.ok(Math.abs(on.x)<.92&&Math.abs(on.y)<.912&&on.z<1,'frame '+[t,x,d,ratio,on.x,on.y]);
       }
       if(t<2.774)for(let j=0;j<6;j++){
          const a=j*Math.PI/3+.24;
          const lamp=vec({x:l.x+4.04*Math.sin(a),y:l.y+1.82,z:l.z+4.04*Math.cos(a)});
          assert.ok(lamp.distanceTo(f.eye)>.94);
          assert.ok(lamp.distanceTo(f.bird)>1.255);
       }
       prev=f;
    }
 }
 assert.equal(JSON.stringify(w.snapshot()),before);
});
test('A single reused plate only shows the glider stars from the current climb',()=>{
 const v={root:new THREE.Group(),lines:{star(){}},shine:{dot(){}}};
 for(const side of sides)for(const aspect of screens)for(const caught of [1,6,2,3,5,4,0]){
    const f=summitLens(8.12,{x:3,z:l.z},l,side,aspect);
    project(f,aspect);
    const book=Object.freeze({side,caught,perfect:caught});
    summitVault(v,8.12,f,book,side);
    if(!caught){assert.equal(v.pins.visible,false);continue;}
    assert.equal(v.pins.count,caught);
    for(let j=0;j<caught;j++){
       const m=new THREE.Matrix4();v.pins.getMatrixAt(j,m);
       const q=new THREE.Vector3().setFromMatrixPosition(m).project(camera);
       assert.ok(Math.abs(q.x)<.945&&Math.abs(q.y)<.84&&q.z<1,'pin '+[aspect,caught,j,q.x,q.y]);
    }
 }
 assert.equal(v.root.children.length,1);
});
test('Opening stamps answer on the same beats across frame rates without queuing the second half on a skip',()=>{
 const score=(hz,until=8.89,n=6)=>{
    events.length=0;
    for(let t=0;t<until;t+=1/hz)summitAnswer(t,t+1/hz,{side:-1,save:2,caught:n,perfect:n});
    return structuredClone(events);
 };
 const notes=score(30);
 assert.deepEqual(score(15),notes);assert.deepEqual(score(144),notes);
 assert.equal(score(60,4).length,1);
 assert.equal(notes.length-score(60,8.89,2).length,4);
 assert.deepEqual(notes.filter(n=>n[0]==='stamp').map(n=>n[1]),[0,1,2,3,4,5]);
});
test('The clerk remembers the actual delivery count and leaves the original hooks for a climb without the prologue',()=>{
 for(let i=0;i<=6;i++){
    const [a,b]=summitWords({},i,'old');
    assert.match(a[2],/clerk/);assert.doesNotMatch(b[2],/undefined/);
    assert.equal(summitWords(null,i,'old')[1][2],'old');
 }
});
