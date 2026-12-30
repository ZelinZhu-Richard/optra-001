// Optional art tool. Read the actual nine paper meshes through the normal
// offline rig and keep each side of a crease separate when packing light.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {deflateSync} from 'node:zlib';
import {duelKit} from '../../test/duel-riglib.mjs';
const src=fs.readFileSync(new URL('../../src/73_guardians.js',import.meta.url),'utf8');
const {makeHawk,hawkExposure}=duelKit(src,['makeHawk','hawkExposure']);
const h=makeHawk(),meshOf=node=>node.isMesh?node:node.children.find(c=>c.isMesh);
const actors=[h.body,h.head,h.tail,...h.feathers.flatMap(k=>[k.arm,k.wing,k.foot])].map(meshOf);
const geom=actors.map(n=>n.geometry.attributes);
const total=geom.reduce((v,a)=>v+a.position.count,0);
const poses=[[-.52,-.089,.086,-.1,.44],[.217,.31,0,-.265,-.22],[1.06,-.35,-.225,-.55,-.31]];
const triangles=[],points=[],ids=new Map();
for(let j=0;j<actors.length;j++){
 const {position:p,color:c}=geom[j];
 const local=[];
 for(let i=0;i<p.count;i++){
   const v=[p.getX(i),p.getY(i),p.getZ(i)],key=[j,...v].join('/');
   if(!ids.has(key)){ids.set(key,points.length);points.push([j,...v]);}
   local.push(ids.get(key));
   if(i%3===2){
      const warm=c.getX(i)>.442&&c.getX(i)>c.getZ(i)*2.06;
      triangles.push([...local.splice(0),warm?1:0]);
   }
 }
}
const matrices=[];
for(const [z,w,y,b,l] of poses){
 h.head.rotation.x=b;
 h.tail.rotation.x=.11-z*.4;
 for(const {arm,wing,d,foot} of h.feathers){
   arm.rotation.z=z*d;wing.rotation.z=w*d;
   arm.rotation.y=y*d;wing.rotation.y=l*d;foot.rotation.x=-.38;
 }
 h.root.updateMatrixWorld(true);
 matrices.push(...actors.map(m=>m.matrixWorld.toArray().slice(0,15)));
}
const floats=arr=>Buffer.from(Float32Array.from(arr).buffer);
const header=Buffer.from(Uint32Array.from([points.length,triangles.length,actors.length,poses.length]).buffer);
const input=Buffer.concat([header,floats(points.flat()),Buffer.from(Uint16Array.from(triangles.flat()).buffer),floats(matrices.flat())]);
const [mode,file]=process.argv.slice(2);
if(mode==='input'){
 const output=deflateSync(input,{level:9});
 fs.writeFileSync('folds.bin',output,{flag:'wx'});
 console.log({corners:total,unique:points.length,faces:triangles.length,bytes:output.length});
}else if(mode==='pack'||mode==='verify'){
 const rows=fs.readFileSync(file||'transfer.dat','utf8').trim().split(/\r?\n/).map(s=>s.split(/\s+/).map(Number));
 assert.equal(rows.length,poses.length*total*2);
 assert.ok(rows.every(r=>r.length===2&&0<=r[1]&&r[1]<=r[0]&&r[0]<=1));
 // Match Python round() at ties.
 const byte=v=>v%1===.5&&Math.floor(v)%2===0?Math.floor(v):Math.round(v);
 let start=0,different=0,largest=0;
 const table=geom.map(({position},i)=>{
    const data=Buffer.alloc(position.count*8);
    for(let j=0;j<position.count;j++)for(const side of [0,1]){
       const at=j*8+4*side;
       const light=poses.map((_,a)=>rows[2*(j+start+total*a)+side]);
       data.set(light.map(([occlusion])=>byte(255*occlusion)),at);
       data[at+3]=byte(light.reduce((n,v)=>n+v[1],0)*85);
    }
    start+=position.count;
    assert.equal(hawkExposure[i].length,data.length);
    data.forEach((v,j)=>{
       const change=Math.abs(v-hawkExposure[i][j]);
       if(change)different++;
       largest=Math.max(largest,change);
    });
    return "'"+data.toString('base64')+"'";
 });
 if(mode==='pack')console.log('const hawkExposure=[\n '+table.join(',\n ')+'\n].map(s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)));');
 else {
    console.log({corners:total,bytes:total*8,different,largest});
    assert.equal(different,0,'comparing an exact re-pack of the original transfer');
 }
}else{
 console.error('node study.mjs input | verify [transfer.dat] | pack [transfer.dat]');
 process.exitCode=1;
}
