// Isolate culling with the real terrain, paper and woodland buffers.
// Times include camera setup. Version changes request an upload.
import {sources,three,baseline} from './sources.mjs';
import {stats} from './stats.mjs';
import assert from 'node:assert/strict';
const THREE=three();
const [target='work',original=baseline]=process.argv.slice(2);
function build(ref,touch=false){
 const extra=/^(59_sightlines|60_|61_botany|61_gilding|61_matchbooks|62_props|62_woods)/;
 const {files,art,code,stub}=sources(ref,extra);
 // Keep the static paper sheet. The standalone fixture does not draw props.
 code['62_props.js']=code['62_props.js'].split('/* parasol trees')[0];
 const body=[stub,...files.concat(art).map(f=>code[f]),
   'const mode="play",Q={far:1},distantIsles={visible:true},letter={open:0};',
   'return {woodland,sightSheets,placeTrees,Q,camera,scene,sun,distantIsles,aimSun,U}'].join('\n');
 const dom={createElement:()=>({}),getElementById:()=>({appendChild(){}})};
 const g=new Function('THREE','document','matchMedia',"'use strict';\n"+body)(THREE,dom,q=>({matches:q==='(pointer: coarse)'&&touch}));
 const {camera,sun,scene,aimSun,U}=g;
 Object.assign(sun.shadow.camera,{left:-62,right:62,top:62,bottom:-62,near:20,far:420});
 Object.assign(camera,{fov:58,aspect:688/600});camera.updateProjectionMatrix();
 scene.fog.far=344;
 function fly(t,kind='idle'){
    let x=-2.74,y=6.9,z=194,turn=.16,w=.03;
    if(kind==='walk'){x+=4.86*Math.sin(t*.72);z-=t*3;turn+=Math.sin(t)*.14;w+=Math.cos(t)*.05;}
    if(kind==='orbit'){x+=195*Math.sin(t*.67);z=195*Math.cos(t*.67);turn=-t*.67;y+=86*(1+Math.sin(t*.51));w=(-y+30)*.003;}
    camera.position.set(x,y,z);camera.lookAt(x+10*Math.sin(turn),y+w*10,z-10*Math.cos(turn));
    U.uSun.value.set(Math.sin(.57+t*.0015),.28+t*.0016,-Math.cos(.57+t*.0015)).normalize();
    aimSun(x,y-3,z-6);g.placeTrees();
 }
 return Object.assign(g,{fly});
}
// Verify the actual bytes, including initial upload, hide/show, and
// an abrupt camera cut after several hundred incremental updates.
function read(g){
 const data=[],flags=[];
 for(const {index,g:mesh,sun,eye} of g.sightSheets){
    data.push(index);flags.push(sun,eye,mesh.drawRange.start,mesh.drawRange.count);
 }
 for(const {trees,tips,shadow} of g.woodland){
    flags.push(trees.count,tips.count,shadow.shown,trees.visible,tips.visible,shadow.visible);
    data.push(trees.instanceMatrix,tips.instanceMatrix,shadow.instanceMatrix,trees.fx,tips.fx);
 }
 return {data,flags};
}
const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);
function verify(a,b){
 const uploaded=new Map();
 for(const kind of ['idle','walk','orbit']){
    for(let i=0;i<384;i++){
       for(const g of [a,b]){
          g.distantIsles.visible=i%67!==0;
          g.scene.fog.far=250+(i/9|0)%180;
          g.Q.far=i%37===0?.52:1;
          if(i%43===0)g.camera.setViewOffset(1280,720,50+i,32,720,450);
          if(i%43===2)g.camera.clearViewOffset();
          g.fly(i<300?i/120:(i-300)*.41674,kind);
       }
       const x=read(a),y=read(b),key=kind+' frame '+i;
       assert.deepEqual(x.flags,y.flags,key);
       for(const [k,v] of y.data.entries()){
          const old=bytes(x.data[k].array),current=bytes(v.array);
          assert(old.equals(current),key+' buffer '+k);
          if(uploaded.get(v)?.version!==v.version)uploaded.set(v,{version:v.version,data:Buffer.from(current)});
          assert(old.equals(uploaded.get(v).data),key+' missed an upload in buffer '+k);
       }
    }
 }
}
for(const touch of [false,true]){
 const a=build(original,touch),b=build(target,touch);
 verify(a,b);
 console.log(touch?'coarse':'fine','1152 camera and light selections matched');
 if(touch)continue;
 for(const g of [a,b]){g.Q.far=1;g.camera.clearViewOffset();g.scene.fog.far=344;g.distantIsles.visible=true;}
 function batch(g,kind,n=600){
    const version=()=>g.woodland.reduce((a,t)=>a+t.trees.instanceMatrix.version+t.tips.instanceMatrix.version+t.shadow.instanceMatrix.version,0);
    const before=version();
    const t=performance.now();
    for(let i=0;i<n;i++)g.fly(i/120,kind);
    const wall=performance.now()-t;
    return {us:wall*1e3/n,requests:(version()-before)/n};
 }
 for(const kind of ['idle','walk','orbit']){
    batch(a,kind,550);batch(b,kind,550);
    const l=[],r=[];
    for(let i=0;i<10;i++){
       l.push(batch(a,kind));r.push(batch(b,kind));
    }
    console.log(kind);stats(l,r,'us');stats(l,r,'requests');
 }
}
