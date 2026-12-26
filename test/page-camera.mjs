import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const read=path=>fs.readFileSync(new URL('../'+path,import.meta.url),'utf8');
const T={};
new Function('module','exports','console',read('vendor/three-0.160.0/build/three.min.js'))({exports:T},T,{warn(){}});
const program=['00_util','52_facing','63_page_camera'].map(n=>read('src/'+n+'.js')).join('\n');
const w=new Function('THREE',program+'\nreturn {facingFrame,facingLocal,facingWorld,throughPage,pageBounds,facingFrustum,facingLens,facingBoom,pageMatrix};')(T);
const {facingFrame:gate,facingWorld:point}=w;
const vec=p=>new T.Vector3(p.x,p.y,p.z);
const cameraAt=(p,t,aspect)=>{
 const l=new T.PerspectiveCamera(62,aspect,.013,1400);
 l.position.copy(p);l.lookAt(vec(t));l.updateMatrixWorld(true);return l;
};
test('An off-axis page aligns every sample with its parent screen ray and clips the near hillside',()=>{
 let worst=0,count=0;
 for(let i=0;i<600;i++){
    const a=gate(-121+i*.09,3,-111,i*.69),b=gate(76,80,93,i*.416);
    const side=i%2?-1:1,d=side*(.02+15*Math.abs(Math.sin(i*.157)));
    const cam=cameraAt(point(a,2.83*Math.sin(i),2+1.2*Math.sin(i*.862),d),point(a,.4,2.19,0),[2.4,16/9,1,.45][i%4]);
    const rect=w.pageBounds(a,cam),eye=new T.PerspectiveCamera();
    assert(rect);assert(w.facingFrustum(a,b,cam,eye,rect));
    for(const u of [-2.33,0,2.55])for(const h of [.6,2.42,5.34]){
       const pos=point(a,u,h,-side*1.18),other=w.throughPage(a,b,pos);
       const v=vec(pos).project(cam),k=vec(other).project(eye);
       if(Math.abs(v.x)>1||Math.abs(v.y)>1||v.z>1)continue;
       assert(k.z>=-1&&k.z<=1);
       const x=rect.x+rect.w*(k.x+1)*.5,y=rect.y+rect.h*(k.y+1)*.5;
       worst=Math.max(worst,Math.abs(v.x-x),Math.abs(v.y-y));count++;
    }
    const lip=w.throughPage(a,b,point(a,.4,2.19,0));
    const near=eye.position.clone().lerp(vec(lip),.83);
    assert(near.project(eye).z< -1);
 }
 assert(count>2500);assert(worst<1e-8,'screen deviation '+worst);
});
test('The camera travels last, including the reverse crossing and a step beside the frame',()=>{
 const a=gate(2,22,-11,.59),b=gate(43,12,20,-.89);
 const p=point(a,0,.05,-2),c=point(a,0,2.12,4),view=cameraAt(c,p,1.56);
 assert(w.facingBoom(a,p,c));assert(!w.facingBoom(a,p,point(a,0,2,-2.1)));
 assert(!w.facingBoom(a,point(a,5,0,2),point(a,5,1,-3)));
 assert(w.facingBoom(b,w.throughPage(a,b,p),w.throughPage(a,b,c)));
 const x=w.facingLens(a,b,view,new T.PerspectiveCamera());
 const y=w.facingLens(b,a,x,new T.PerspectiveCamera());
 assert(view.position.distanceTo(y.position)<1e-9);
 assert(1-Math.abs(view.quaternion.dot(y.quaternion))<1e-10);
 assert.equal(w.pageBounds(a,cameraAt(c,point(a,0,3,7),1.5)),null);
});

test('Nested pages keep parallel and oblique rays registered through three successive cuts',()=>{
 let samples=0,worst=0;
 for(let i=0;i<90;i++){
    const a=gate(32,58,84,.066*Math.sin(i),true);
    const b=gate(32,61.32,108,Math.PI+.037*Math.cos(i*.31),true);
    let cam=cameraAt(point(a,Math.sin(i*.52),3.9,2+i%18),point(a,0,2.52,0),[2.178,16/9,1,.565][i%4]);
    for(let d=0;d<=2;d++){
       const rect=w.pageBounds(a,cam),eye=new T.PerspectiveCamera();
       if(!rect)break;
       assert(w.facingFrustum(a,b,cam,eye,rect));
       for(const u of [-1.6,0,1.56]){
          const p=point(a,u,2.8,-3),v=vec(p).project(cam),k=vec(w.throughPage(a,b,p)).project(eye);
          if(Math.abs(v.x)>1||Math.abs(v.y)>1)continue;
          const x=rect.x+rect.w*(k.x+1)*.5,y=rect.y+rect.h*(k.y+1)*.5;
          assert(k.z>=-1&&k.z<=1);
          worst=Math.max(worst,Math.abs(v.x-x),Math.abs(v.y-y));samples++;
       }
       cam=eye;
    }
 }
 assert(samples>540,'only '+samples+' visible rays');assert(worst<1e-8);
});
