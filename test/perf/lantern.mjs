// Compare the entire moving Lantern Line outside WebGL. A reduced
// motion sample every fifth frame checks the alternate poses too.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {sources,three,baseline} from './sources.mjs';
import {stats,q} from './stats.mjs';

const [b='work',a=baseline]=process.argv.slice(2);
const THREE=three();
function setup(ref){
 const {files,stub,art,code}=sources(ref,/^(60_look|61_horizon|61_townsfolk|73_guardians|73_lantern|74_storm_ink|74_lantern)/);
 const part=(f,start,end)=>{
    const s=code[f+'.js'],i=s.indexOf(start),j=end?s.indexOf(end,i):s.length;
    assert(i!==-1&&j>i,f);
    return s.slice(i,j);
 };
 const fixture=`
    const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(58,688/600,.15,1400);
    let CALM=false,mode='play';
    const TOUCHY=false,windSight={on:false},FOLDS='',U={uDusk:{value:0}};
    const LAMB=o=>new THREE.MeshLambertMaterial({vertexColors:true,...o});
    const spotTex=new THREE.Texture(),beamTex=new THREE.Texture(),TK={root:new THREE.Group()};
    function inject(m){return m;}
    function gleam(color,size,opacity,parent=scene){
       const s=new THREE.Sprite(new THREE.SpriteMaterial({color,opacity}));parent.add(s);return s;
    }
    const lin=h=>{const c=new THREE.Color(h);return [c.r,c.g,c.b];};
 `;
 const components=art.filter(f=>f.startsWith('73_lantern')).concat('74_storm_ink.js','74_lantern_breath.js','74_lantern.js');
 const body=[
    "'use strict';",stub,...files.map(f=>code[f]),fixture,
    part('60_look','function sheetGeo(','/* ---------- light and sky'),
    part('61_horizon','function contact'),
    part('61_townsfolk','function neighbourHead','function neighbourWare'),
    part('73_guardians','/*','/* A tapered'),
    ...components.map(f=>code[f]),
    `camera.position.set(0,5.6,194);camera.lookAt(0,35,0);camera.updateMatrixWorld();
    const art=makeLanternArt();
    return {root:art.root,scene,draw(t,calm){clock=t;CALM=calm;art.draw();}};`
 ].join('\n');
 return new Function('THREE',body)(THREE);
}
function digest(body){
 const hash=createHash('sha256');
 body.scene.updateMatrixWorld();
 body.root.traverse(m=>{
    hash.update(Float64Array.from(m.matrixWorld.elements));
    if(!m.geometry)return;
    if(m.geometry.index)hash.update(m.geometry.index.array);
    for(const field of Object.values(m.geometry.attributes))hash.update(field.array);
    if(m.instanceMatrix)hash.update(m.instanceMatrix.array);
    if(m.instanceColor)hash.update(m.instanceColor.array);
    hash.update(Float64Array.from([m.visible,m.geometry.drawRange.start,m.geometry.drawRange.count,m.count]));
 });
 return hash.digest('hex');
}
const versions=[setup(a),setup(b)],results=[[],[]];
for(let i=0;i<1800;i++){
 const t=(i*11.792751)%120;
 for(const w of versions)w.draw(t,i%5===0);
 assert.equal(digest(versions[0]),digest(versions[1]),'Moving meshes at '+t);
}
console.log('1,800 moving mesh and transform samples match',a,b);
for(let run=0;run<10;run++){
 for(const [j,w] of versions.entries()){
    const timings=[];
    for(let i=0;i<240;i++){
       const t=(run*240+i)/120,start=performance.now();
       w.draw(t,false);
       timings.push(performance.now()-start);
    }
    results[j].push({p50:q(timings),p95:q(timings,.95)});
 }
}
for(const k of ['p50','p95'])stats(...results,k);
