/* Use only the same steering, nock, fire and roll controls as the
   browser. A planned turn is held for a fifth of a second. */
import {boot} from './core.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
export function chasePlan(w,q){
 const r=w.sightSearch(q);
 return r.steer||{x:0,y:0};
}
export function chaseFlight(w,q,{roll=false,star=true,after=()=>{}}={}){
 const book=w.ringArchive(q);
 let dir={};
 for(let n=0;n<120*180&&!q.outcome;n++){
    if(n%w.sightStride===0)dir=chasePlan(w,q);
    const brace=roll&&q.incoming.some(a=>a.at>q.t&&a.at-q.t<.174&&!a.touched);
    const spark=q.incoming.some(a=>a.at-q.t<1.24)||q.life<=18;
    w.writeChase(book,q,{...dir,fire:true,star:star&&spark,roll:brace});
    after(q,book,n);
 }
 return book;
}
export function judgeForecast(w,i,key,width=10){
 const q=w.beginSquall(i%3,i*29),p=q.p;
 p.x=[-13.2,-9,-6.1,0,2.36,8.45,13.2][i%7];
 p.y=[-7.16,6.71,0,3.4,-3.4][i%5];
 p.vx=13*Math.sin(i*.535);p.vy=9*Math.cos(i*1.633);
 w.stormSet(q,key);q.next=Infinity;
 const stars=q.stars.length;
 const a=performance.now(),r=w.sightSearch(q,width),calc=performance.now()-a;
 assert(r.safe,key+' '+i+' margin '+r.clear);
 for(const node of r.route){
    for(let m=0;m<w.sightStride;m++)w.squallStep(q,node.h);
    assert(Math.hypot(p.x-node.x,p.y-node.y)<1e-8);
 }
 assert.equal(q.score.harm,0);
 assert.equal(q.score.glints,+r.star);
 return {calc,stars,caught:+r.star,work:r.count,clear:r.clear};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const w=boot(),count=Number(process.argv[2]||135);
 assert(Number.isInteger(count)&&count>0&&count<=4000);
 let work=0,stars=0,caught=0,margin=20,seconds=0,clean=0;
 const times=[];
 for(let i=0;i<count;i++){
    for(const key of Object.keys(w.squallCalls)){
       const f=judgeForecast(w,i,key);
       work+=f.work;stars+=f.stars;caught+=f.caught;
       margin=Math.min(margin,f.clear);times.push(f.calc);
    }
    const q=w.beginSquall(i%3,i*137);
    const b=chaseFlight(w,q);
    assert.equal(q.outcome,'won','Flight '+i);
    assert.deepEqual(w.seekChase(b,b.end),q);
    assert.equal(q.score.cords.length,3);
    seconds+=q.real;if(q.score.harm===0)clean++;
    if(i%25===0)console.log(JSON.stringify({flights:i+1,fronts:times.length,clean}));
 }
 times.sort((a,b)=>a-b);
 const percent=k=>+times[Math.floor(k*times.length)].toFixed(4);
 console.log(JSON.stringify({flights:count,clean,average:seconds/count,fronts:times.length,work,stars,caught,margin,median:percent(.5),p95:percent(.95)}));
}
