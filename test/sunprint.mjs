import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';

const read=f=>readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const g=boot('2026-12-30');
const math=read('26_sunprint');
const api=new Function('game',`
 const {wetDimensions,wetProjection,stampPng,cardPngLimit,readPaperPng,morrowBytes,readPressTape}=game;
 ${read('00_util')}
 ${math}
 return {sunPrintFrame,sunPrintAim,sunPrintPull,sunPrintMatrix,sunPrintRays,sunPrintSeal,sunPrintStop};
`)(g);
const {sunPrintFrame,sunPrintAim,sunPrintPull,sunPrintMatrix,sunPrintRays,sunPrintSeal,sunPrintStop}=api;
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8,x+' / '+y);
const layouts=[.4,9/16,.7,1,1.12,1.67,16/9,2.18,4.3];
test('a viewfinder stays inside the posed shot at every aspect, zoom and edge',()=>{
 for(const aspect of layouts){
    for(const hd of [true,false]){
       const box=sunPrintFrame(aspect,hd);
       const {w,h,width,height}=box;
       assert.equal(Math.max(width,height),hd?1920:3840);
       assert.equal(Math.min(width,height),hd?1080:2160);
       near(aspect*w/h,width/height);
       near(Math.max(w,h),1);
       const p={box};
       for(const z of [0,1,1.5,2.8,4])for(const x of [-2,.3,.5,1.5])for(const y of [-3,.6,1.5]){
          sunPrintAim(p,x,y,z);
          assert.ok(p.z>=1&&p.z<=3.5);
          assert.ok(p.x-w*.5/p.z>=-1e-8&&p.x+w*.5/p.z<=1.00000001);
          assert.ok(p.y-h*.5/p.z>=-1e-8&&p.y+h*.5/p.z<=1.00000001);
       }
    }
    assert.equal(Math.max(...Object.values(sunPrintFrame(aspect,false,2048))),1920);
 }
});
test('zoom holds the selected detail on screen, and the printed image hits the guides',()=>{
 for(const a of layouts){
    const box=sunPrintFrame(a),p={box,x:.5,y:.5,z:1};
    const x=.5+.21*box.w,y=.5-.39*box.h;
    sunPrintPull(p,x,y,2.37);
    near(p.x+(x-.5)/p.z,x);near(p.y+(y-.5)/p.z,y);
    for(const print of [true,false]){
       const m=Array(16).fill(0);
       m[0]=2/a;m[5]=2;m[8]=.036;m[9]=.027;
       const project=(u,v)=>[(u+.036)*a*.5*m[0]-m[8],(v+.027)*.5*m[5]-m[9]];
       sunPrintMatrix(p,m,print);
       for(const d of [-1,0,1]){
          const [u,v]=project(2*p.x-1+d*box.w/p.z,1-2*p.y+d*box.h/p.z);
          near(u,d*(print?1:box.w));near(v,d*(print?1:box.h));
       }
    }
    sunPrintPull(p,x,y,1);
    near(p.x,.5);near(p.y,.5);
 }
});
test('all 65 rays converge in a cropped portrait, including on the nearest glove',()=>{
 for(const aspect of layouts)for(const z of [1,2.65,3.5])for(const focus of [.36,1,2.3,5,90,232]){
    const box=sunPrintFrame(aspect),plate={...box,focus};
    const p={box,plate,x:.36,y:.69,z};
    const m=Array(16).fill(0);m[0]=2.74/aspect;m[5]=2.74;
    const centre=m.slice();sunPrintMatrix(p,centre,true);
    const total=sunPrintRays(1,true,false);
    assert.equal(total,65);
    const iris=sunPrintStop(focus,.57,centre[5]);
    assert.ok(.0069*iris*centre[5]*Math.max(Math.abs(1/.57-1/focus),1/focus)<=.01270001);
    const sum=[0,0,0,0];
    for(let i=0;i<total;i++){
       const ray=g.wetRay(i,1,1,1,total);
       ray.x*=iris;ray.y*=iris;
       const t=m.slice();sunPrintMatrix(p,t,true,ray);
       near((-ray.x*t[0]/focus-t[8]+centre[8])*box.width*.5,-ray.sx);
       near((-ray.y*t[5]/focus-t[9]+centre[9])*box.height*.5,-ray.sy);
       [ray.x,ray.y,ray.sx,ray.sy].forEach((v,k)=>sum[k]+=v);
    }
    sum.forEach(v=>near(v,0));
 }
 for(const mode of [0,1,2])for(const hd of [true,false])for(const print of [true,false]){
    const n=sunPrintRays(mode,print,hd);
    assert.equal(n%2,1);if(n>1)assert.ok(Number.isInteger(Math.log2(n-1)));
 }
});
test('a failed exposure restores the camera and previous framebuffer exactly',()=>{
 const kit=rigBoot({source:`${read('26_aperture')}
 ${math}
 ${read('74_sunprint')}
 const camera=new THREE.PerspectiveCamera(42,16/9,.18,985),scene=new THREE.Scene();
 camera.position.set(31.2,8.57,-7.42);camera.lookAt(-11,4.4,27.01);camera.updateMatrixWorld();
 const renderer={active:'previous',getRenderTarget(){return this.active},setRenderTarget(t){this.active=t;},
    render(){throw Error('lost exposure')}};
 `,exports:['camera','renderer','sunPrintRay']});
 const {renderer,camera}=kit;
 const signature=()=>JSON.stringify([camera.position,camera.quaternion,camera.matrixWorld,camera.matrixWorldInverse,
    camera.projectionMatrix,camera.projectionMatrixInverse,renderer.active]);
 const before=signature();
 const p={x:.3,y:.5,z:2.4,mode:1,job:{},box:sunPrintFrame(16/9),s:{sheet:{main:{}}},
    plate:{width:3840,height:2160,count:23,total:65,focus:3,reach:1.4}};
 assert.throws(()=>kit.sunPrintRay(p),/lost exposure/);
 assert.equal(signature(),before);assert.equal(p.plate.count,23);
});
test('the clean PNG carries just the original flight and shutter, within the old import limit',()=>{
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64');
 const before=Buffer.from(png);
 const other=boot('2027-07-02');
 for(const run of [g.morrowGuide(1,true),g.morrowGuide(-1,false)]){
    const source=g.morrowPack(run);
    for(const tick of [g.morrowTakeoff(run,0),run.splits[3].tick,run.catchAt+75,run.tape.ticks-1]){
       const tape=g.morrowPack(run,tick),image=sunPrintSeal(png,tape,run,tick);
       assert.deepEqual(image,g.stampPng(png,tape));
       const r=other.readPaperPng(image,other.morrowBytes,other.readPressTape).dawn;
       assert.equal(r.shutter,tick);assert.deepEqual(r.tape,run.tape);
       assert.deepEqual(other.morrowSeek(r,tick).q,g.morrowSeek(run,tick).q);
       assert.equal(sunPrintSeal(png,tape,run,tick+1),null);
       assert.equal(sunPrintSeal(png,tape,{...run,time:run.time+1},tick),null);
       tape[18]^=1;assert.equal(sunPrintSeal(png,tape,run,tick),null);
    }
    assert.deepEqual(g.morrowPack(run),source);assert.deepEqual(png,before);
    assert.equal(sunPrintSeal({length:g.cardPngLimit},source,run,run.time),null);
 }
});

test('Under Her Wing replays the film’s 27,692 bytes across dates and opens at the outstretched glove',async()=>{
 const {createHash}=await import('node:crypto');
 const other=boot('2027-03-14'),rack=g.morrowRack();
 const island=JSON.stringify([g.STAT,g.P,g.trip,g.journal]);
 const r=rack.film=g.morrowTuck(),bytes=g.morrowPack(r);
 assert.equal(bytes.length,27692);
 // Input record from the silver take. The hook in the rig is sampled
 // at 24 frames per second, the hands in the negative at 120.
 assert.equal(createHash('sha256').update(bytes).digest('hex'),
    '98a6ff88c7017d1628ec59b84dce4c94485da36aa26e48a85c743acb35818349');
 const run=other.morrowTuck();
 assert.deepEqual(g.morrowRead(bytes),run);
 assert.equal(r.score,14);assert.equal(r.last.side,-1);
 assert.equal(r.shutter,3774);assert.equal(r.time,3101);
 const q=g.morrowSeek(r,r.shutter).q;
 near(q.saveAge,.625);assert.equal(q.save,2);
 assert.deepEqual(g.morrowPilots(rack,-1).map(r=>r.name),['Lark','Starling','Tuck']);
 assert.equal(JSON.stringify([g.STAT,g.P,g.trip,g.journal]),island);
});
test('only the film take at the film shutter shares the preset. Other letters keep their own slot',()=>{
 const rack=g.morrowRack(),run=rack.film=g.morrowTuck();
 const imported=g.morrowRead(g.morrowPack(run));
 assert.ok(g.morrowSameShot(imported,run));
 assert.ok(!g.morrowSameShot(null,run));
 assert.ok(!g.morrowSameShot(imported,null));
 const change=g.morrowRead(g.morrowPack(run,run.shutter-1));
 assert.ok(!g.morrowSameShot(change,run));
 rack.mail=change;
 const choices=g.morrowPilots(rack,1);
 assert.equal(choices[2].run,run);assert.equal(choices[3].run,change);
 assert.equal(choices[3].name,'Guest');
 for(const field of ['tap','steer','dive','until']){
    const a=structuredClone(imported);
    a.tape.runs[41][field]=field==='tap'?!a.tape.runs[41][field]:a.tape.runs[41][field]+.01;
    assert.equal(g.morrowSameShot(a,run),false);
 }
 assert.equal(g.morrowSameShot(g.morrowRead(g.morrowPack(run,null)),run),false);
});
