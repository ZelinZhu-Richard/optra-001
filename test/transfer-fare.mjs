import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {rigBoot} from './crew-riglib.mjs';
import {boot} from './core.mjs';
const read=file=>fs.readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8');
const w=boot(),bed=w.lineBed();
const source=[
 'const {lineSpot,lineLength,lineCars}=terrain;',
 'const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(58,1,.09,1137),CAM={};',
 read('73_lantern_orra').split('function vermOrra')[0],
 read('72_court').split('function paintDie')[0],
 'const beamTex=null;',
 read('61_horizon').split('function gleam(')[1].split('function contact')[0].replace(/^/,'function gleam('),
 read('74_storm_ink'),read('74_transfer_fare')
].join('\n');
const B=rigBoot({terrain:w,source,exports:['fareArt','fareFlight','fareLanterns','scene','camera','CAM']});
const {camera,CAM,THREE}=B,axis=new THREE.Vector3();
const paint=(a,s,r,fly,at,calm=false)=>{
 B.fareFlight(a,s,bed,r,fly,at,calm);
 B.fareLanterns(a,s,bed,r,fly,at,calm);
 a.root.updateMatrixWorld(true);
 assert.ok(a.ink.used()<316);
};
function shoulder(u,v,angle,portrait){
 const at=w.lineSpot(bed,u,v);
 const yaw=CAM.yaw=at.yaw+angle;
 const d=portrait?9.236:7.57;
 camera.aspect=portrait?390/844:16/9;camera.fov=portrait?70:58;
 camera.position.set(at.x+d*Math.sin(yaw),at.y+1.63+d*.236,at.z+d*Math.cos(yaw));
 camera.lookAt(at.x,at.y+1.63,at.z);
 camera.updateProjectionMatrix();camera.updateMatrixWorld();
}
function inspect(a){
 const all=x=>x.every(Number.isFinite);
 a.root.traverseVisible(m=>{
    assert.ok(all(m.matrixWorld.elements));
    if(m.geometry?.attributes.position)assert.ok(all(m.geometry.attributes.position.array));
    if(m.geometry?.attributes.anchor)assert.ok(all(m.geometry.attributes.anchor.array));
 });
}
test('The ticket unfolds within the view, including the two directions across a banked carriage',t=>{
 const a=B.fareArt(),s={};
 let samples=0,maxX=0,maxY=0,full=0;
 for(let i=0;i<45;i++){
    w.lineDeck(bed,w.lineDistance(i*2.65));
    const u=23+(i*37%113),v=3.78*Math.sin(i*1.07);
    for(const portrait of [true,false])for(let j=0;j<8;j++){
       shoulder(u,v,j*Math.PI/4,portrait);
       const r={rider:{u,v},aboard:49};
       paint(a,s,r,false,6+i/4);
       inspect(a);assert.ok(a.stub.visible);
       axis.copy(a.stub.position).project(camera);
       maxX=Math.max(maxX,Math.abs(axis.x));maxY=Math.max(maxY,Math.abs(axis.y));
       let inside=true;
       a.stub.traverseVisible(m=>{
          if(!m.isMesh)return;
          const pos=m.geometry.attributes.position;
          for(let k=0;k<pos.count;k++){
             axis.fromBufferAttribute(pos,k).applyMatrix4(m.matrixWorld).project(camera);
             if(Math.abs(axis.x)>=1||Math.abs(axis.y)>=1||axis.z>=1){inside=false;break;}
          }
       });
       samples++;if(inside)full++;
    }
 }
 t.diagnostic(JSON.stringify({samples,maxX,maxY,full}));
 assert.ok(maxX<.68&&maxY<.65&&full===samples);
});
test('Brackets track the real coach, ribbons follow the lamps and a quiet crossing has no trails',()=>{
 const a=B.fareArt(),s={show:{},born:0,read:24,until:240,down:true};
 const r={rider:null,aboard:0};
 let brackets=0,arches=0,walk=0;
 for(let i=0;i<400;i++){
    const t=4+i/24;
    w.lineDeck(bed,w.lineDistance(t));
    const u=138-i*.31;
    shoulder(u,1.4,Math.PI,i%2);
    if(i<48){
       s.u=u;s.v=.7;
       paint(a,s,r,true,t);
       assert.ok(a.mark.u>=0&&a.mark.u<=144);
       if(a.ink.used()===36)brackets++;
    }else{
       r.rider??={u,v:1.4};r.rider.u=u;r.aboard+=5;
       s.walk=r.rider;s.turned=r.aboard>98;
       paint(a,s,r,false,t);
       if(a.ink.used()>0)arches++;
       if(a.arrow.visible)walk++;
    }
    inspect(a);
 }
 assert.equal(brackets,48);assert.ok(arches>280&&walk>300);
 paint(a,s,r,false,21,true);
 assert.equal(a.ink.used(),0);
 const first=a.wings[0].rotation.toArray();
 paint(a,s,r,false,22,true);assert.deepEqual(a.wings[0].rotation.toArray(),first);
});
