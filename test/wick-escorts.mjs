import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';
const w=boot(),{THREE}=rigBoot();
const read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const art=new Function('w','THREE','"use strict";const {wickBasis,measureLine,sparkPoint}=w;'+
 read('00_util')+read('74_wick_company')+read('74_wick_train')+
 'return {wickFellow,wickOverture,wickRailPose,wickRailSpan,wickFlyRail,ss};')(w,THREE);
const ids=w.wickVoices.map(v=>v.id);
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
test('the remembered Lantern Line keeps its nine carriages coupled through both turns',()=>{
 for(const d of [-1,1]){
    const {sub,course}=art.wickFlyRail(d),bed=w.lineSkeleton();
    for(let n=-140;n<=2610;n+=3){
       const s=art.wickRailSpan(course,sub,n/120);
       w.linePose(bed,s,course);
       for(let j=1;j<=9;j++){
          assert(Math.abs(gap(bed.joints[j],bed.joints[j-1])-16)<.002);
          const m=bed.cars[j-1];
          assert(Math.abs(Math.hypot(m.rx,m.ry,m.rz)-1)<.00001);
       }
    }
 }
});
test('the escorts leave a corridor for the full sweep of the bird and the camera',()=>{
 const root=new THREE.Group(),V=new THREE.Vector3(),bed=w.lineSkeleton();
 let close,ride;
 let eye=Infinity,bird=Infinity,rail=Infinity,axle=Infinity;
 for(let i=0;i<3;i++){
    const d=i===1?-1:1;
    const {course,ratio,sub}=art.wickFlyRail(d);
    for(const [index,id] of ids.entries()){
       const q=w.wickNew([id,ids[(index+1)%18],ids[(index+2)%18]]);
       const a={i,d,verse:q.knots[i*6].verse};
       for(let frame=-154;frame<2625;frame+=12){
          const u=frame/120,t=u+i*20.5;
          q.time=t;q.tick=Math.round(t*120);
          a.t=art.wickOverture(u);
          if(a.verse===3)w.linePose(bed,art.wickRailSpan(course,sub,u),course);
          for(const aspect of [1.82,1,.7,.456,.38]){
             const slim=art.ss(1.481,.42,aspect);
             const f=art.wickFellow(a,q,u,0,slim);
             const cars=[];
             if(a.verse===3){
                art.wickRailPose(root,q,a,ratio,u,t,aspect);root.updateMatrixWorld(true);
                for(const m of bed.cars)cars.push(V.set(m.x,m.y-4,m.z).applyMatrix4(root.matrixWorld).clone());
                const h=w.lineOffset(bed.joints[9],12,0,0);
                cars.push(V.set(h.x,h.y,h.z).applyMatrix4(root.matrixWorld).clone());
             }
             for(const x of [-9.6,-5,0,5,9.6]){
                q.x=x;
                const p=w.wickHorizon(q);
                for(const calm of [false,true]){
                   const e=w.wickLens(q,p,aspect,calm).eye;
                   if(a.verse===3){
                      for(const c of cars){
                         if(gap(c,e)<rail){rail=gap(c,e);close={i,x,u,aspect,calm,c,e};}
                         if(gap(c,p)<axle){axle=gap(c,p);ride={i,x,u,aspect};}
                      }
                   }else{eye=Math.min(eye,gap(f,e));bird=Math.min(bird,gap(f,p));}
                }
             }
          }
       }
    }
 }
 assert(eye>9&&bird>8&&rail>6.1&&axle>7.51,JSON.stringify({eye,bird,rail,axle,close,ride}));
});
