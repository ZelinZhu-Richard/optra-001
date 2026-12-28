// Isolate CPU setup costs, independent of the browser's JIT and driver.
// Each observation runs in its own process. Scope is the original core
// fixture plus the terrain and paper geometry, not an opening time.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {sources,baseline,three} from './sources.mjs';
import {stats} from './stats.mjs';

function measure(ref,touch){
 const {files,art,code,stub}=sources(ref,/^(59_sightlines|60_|61_|62_|63_valley)/);
 const horizon=code['61_horizon.js'];
 // Skip the 2D gradient canvases. No draw calls happen in this probe.
 code['61_horizon.js']=horizon.slice(horizon.indexOf('function model('),horizon.indexOf('function roundTexture'))+
    'const spotTex=new THREE.Texture(),beamTex=new THREE.Texture();\n'+horizon.slice(horizon.indexOf('function gleam('));
 const labels=[
    ['const noiseTex = (','noise'],
    ['const stateData = new','state'],
    ['{ const srgb = v =>','tint'],
    ['  const T = N * N * 2, pos','occlusion'],
    ['  const edge = new ','edges'],
    ['  for (let t = 0; t < T; t++) {','facets'],
    ['function sheetGeo(S)','sheet'],
    ['U.uReef=','reef'],
    ['const WATERF =','sea'],
    ['const grassChunks=','blades'],
    ['  for(const isle of ISLES){\n    const b=','islets'],
    ['  buckets.forEach((b, i) => {','pack']
 ];
 const mark=k=>';mark('+JSON.stringify(k)+');\n';
 let look=code['60_look.js'];
 for(const [needle,label] of labels){
    assert(look.includes(needle),'Missing timer '+label);
    look=look.replace(needle,()=>mark(label)+needle);
 }
 code['60_look.js']=look;
 const body=files.concat(art).map(f=>mark(f.slice(0,-3))+code[f]).join('\n');
 const extract=`return {scene,grassChunks,data:{VX,VY,VZ,T_A,T_B,T_C,T_NX,T_NY,T_NZ,
    SX,SG,SFlag,SNX,SNY,SNZ,SLO,SHI,groupOn,cH,cMat,cNY,cFuel,cWet,cFire,cCover,cConf,cCap,
    LEE,GRX,GRZ,SMOOTH,reef:U.uReef.value.image.data,noise:noiseTex.image.data,
    tint:tintTex.image.data,depth:depthTex.image.data,state:stateTex.image.data}};`;
 const run=new Function('THREE','mark','matchMedia','document',"'use strict';\n"+stub+'\n'+body+'\n'+mark('done')+extract);
 const THREE=three(),times={};
 const doc={createElement:()=>({}),getElementById:()=>({appendChild(){}})};
 const start=performance.now();
 let then=start,section='begin';
 const {scene,grassChunks,data}=run(THREE,k=>{
    const now=performance.now();times[section]=now-then;then=now;section=k;
 },query=>({matches:query==='(pointer: coarse)'&&touch}),doc);
 times.total=then-start;
 times.meadow=times.blades+times.islets+times.pack;
 times.ground=times.occlusion+times.edges+times.facets;
 times.props=times['62_hamlets']+times['62_maritime']+times['62_props']+times['63_valley'];

 // Include typed stores and preceding element order. The full in-browser
 // proof also covers collision bins, all scene buffers and rendered pixels.
 const hash=createHash('sha256');
 const add=(label,a)=>{
    if(!ArrayBuffer.isView(a))a=Float64Array.from(a);
    hash.update(label+'/'+a.constructor.name+'/'+a.byteLength+'\n').update(a);
 };
 for(const [name,a] of Object.entries(data))add(name,a);
 const grass=new Set(grassChunks);
 scene.traverse(m=>{
    const g=m.geometry;
    if(!g)return;
    if(g.index)add('index',g.index.array);
    for(const [key,attr] of Object.entries(g.attributes))if(attr.array)add(key,attr.array);
    if(g.boundingSphere&&grass.has(m)){
       const b=g.boundingSphere;
       add('bound',[b.center.x,b.center.y,b.center.z,b.radius]);
    }
 });
 return {times,hash:hash.digest('hex')};
}
const [count='10',b='work',a=baseline,device='fine']=process.argv.slice(2);
if(count==='--one'){
 console.log(JSON.stringify(measure(b,a==='touch')));
}else{
 const single=ref=>JSON.parse(execFileSync(process.execPath,[fileURLToPath(import.meta.url),'--one',ref,device]));
 assert(Number.isInteger(+count)&&+count>0&&+count<=100);
 assert(['fine','touch'].includes(device));
 const left=[],right=[];
 let hash;
 for(let i=0;i<+count;i++){
    for(const [ref,out] of [[a,left],[b,right]]){
       const sample=single(ref);
       hash??=sample.hash;
       assert.equal(sample.hash,hash,'Array difference in '+ref+' pair '+(i+1));
       out.push(sample.times);
    }
 }
 console.log(device,count,'pairs',a,'→',b,'same SHA-256',hash);
 for(const k of ['total','10_terrain','13_isles','30_sim','noise','tint','ground','occlusion','edges','facets','reef','meadow','blades','islets','pack','props','62_woods'])stats(left,right,k);
}
