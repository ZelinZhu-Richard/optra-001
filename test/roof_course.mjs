import assert from 'node:assert/strict';
import {walk} from './route_walk.mjs';

export const ports=['bell','glass','rook','hush','lamp'];
export const jumps={
 bell:[11,9,6,4,2,0,15],
 glass:[12,10,8,5,1,0,15],
 rook:[11,9,8,7,5,3,0,15],
 hush:[13,9,6,4,8,5,1,0,15],
 lamp:[12,10,8,4,2,0,15]
};
export function firstBook(){
 const b=walk('2026-12-29'),g=b.W;
 assert.ok(g.STAT.done);
 g.freezePostcard();
 const q=g.roofMoor('lamp');
 assert.ok(b.go(q.x,q.z));b.idle(.31);
 assert.ok(g.roofFromLamp());
 return b;
}

// Trace the centre of a given book. Aim with the stick, coast for
// a fraction of a second, jump and unfold once on the way up or down.
export function ride(g,{ribbon=false,silver=false,second=40,hz=30,sample=()=>{}}={}){
 const {IN,roofBooks,roofMount,roofLand}=g;
 const p=g.passage,w=p.runner,path=jumps[p.to];
 let k=0,swing=-64,beat=false,bounce=0;
 while(g.onRoofs()&&p.tick<7698){
    const a=roofBooks[path[k]];
    IN.x=IN.y=0;
    if(p.tick>=roofMount&&!p.leaving){
       if(ribbon||!a){
          if(w.on>=0)IN.grab=1;
       }else{
          const dx=a.x-w.x-.104*w.vx,dz=a.z-w.z-.104*w.vz;
          const d=Math.hypot(dx,dz);
          if(d>.125){IN.x=-dx/d;IN.y=dz/d;}
          if(w.on===a.id&&d<1.19){k++;swing=-64;IN.x=IN.y=0;bounce=0;}
          else if(w.on>=0&&p.tick>swing+29){
             assert.ok(bounce++<4,'missed book '+a.id);
             IN.jump=1;beat=false;swing=p.tick;
          }else if(w.on<0&&p.tick>=swing+second&&!beat){IN.jump=1;beat=true;}
       }
    }
    if(silver&&g.roofCall(p)?.open)IN.grab=1;
    sample(p);
    for(let n=0;n<120/hz&&g.onRoofs();n++)g.step();
 }
 assert.equal(p.launch,roofLand);
 assert.equal(p.falls,0);assert.equal(p.stamp,3);
 assert.equal(p.marks,ribbon?0:7);
 assert.equal(g.passage,null);
 return p;
}
