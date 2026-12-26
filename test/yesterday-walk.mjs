/* Input-only approach to the nine pop-ups. Start on the book spine,
   traverse each route, recover its hidden stamp and reach the letter.
   Every copy is made by the same action as the one in the game. */
import {boot} from './core.mjs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
export function yesterdayWalkthrough(W,idx,options={}){
 const d=options.pulse||3,replay=[],moves=[];
 let r=W.yesterdayRun(idx,[],!!options.duo),q=r.q,total=0;
 const input=(n,x=0,z=0,jump=false,sx=0,sz=0,hop=false)=>{
    for(let i=0;i<n&&!q.done;i++){
       const a=W.yesterdayWord(x,z,!i&&jump),b=W.yesterdayWord(sx,sz,!i&&hop);
       if(!W.yesterdayWrite(r,a,b))throw Error('No space left on page '+idx);
       total++;
       if(options.observe)options.observe(q,a,b);
    }
 };
 const report=(key,a=q.hero)=>{
    const text=[idx,key,q.tick,Number(a.x.toFixed(2)),Number(a.y.toFixed(2)),Number(a.z.toFixed(2)),a.foot,q.keys,q.falls].join(' ');
    moves.push(text);
    if(options.log)console.log(text);
 };
 const wait=(ready,n=1817)=>{
    for(let j=0;j<n&&!ready()&&!q.done;j+=d)input(d);
    if(!ready()&&!q.done){report('waiting');throw Error('Waiting on '+idx+' for '+ready);}
 };
 const settle=()=>input(31);
 const go=(x,z,guest=false)=>{
    const a=guest?q.friend:q.hero;
    for(let j=0;j<777&&!q.done;j+=d){
       // Aim the stick at the resting point, with room to ease to a stop.
       const dx=x-a.x-.0414*a.vx,dz=z-a.z-.0414*a.vz,dist=Math.hypot(dx,dz);
       if(dist<.083)break;
       if(options.digital){
          const pace=options.precision&&dist<W.YDAY_SPEED*d/83?.419:1;
          const edge=W.YDAY_SPEED*d*pace/240+.011;
          const sx=Math.abs(dx)>edge?pace*Math.sign(dx):0,sz=Math.abs(dz)>edge?pace*Math.sign(dz):0;
          if(!sx&&!sz)break;
          if(guest)input(d,0,0,false,sx,sz);else input(d,sx,sz);
          continue;
       }
       const gain=Math.min(1/dist,120/(d*W.YDAY_SPEED));
       if(guest)input(d,0,0,false,dx*gain,dz*gain);
       else input(d,dx*gain,dz*gain);
    }
    settle();report('go '+x+','+z,a);
    assert.ok(q.done||Math.hypot(x-a.x,z-a.z)<.63,'missed page '+idx+' at '+x+','+z);
 };
 const hop=(x,z,guest=false)=>{
    go(x,z,guest);
    if(guest)input(76,0,0,false,0,-1,true);
    else input(76,0,-1,true);
    wait(()=>(guest?q.friend:q.hero).foot>=0,84);settle();report('land',guest?q.friend:q.hero);
 };
 const key=bit=>wait(()=>(q.keys&bit)===bit);
 const full=i=>wait(()=>q.floors[i].progress>=.999);
 const fork=()=>{
    settle();report('copy');
    assert.equal(q.falls,0);
    replay.push(q.live.slice(0,q.tick));
    r=W.yesterdayDuplicate(r);assert.ok(r);q=r.q;
    if(options.delay)input(options.delay);
 };
 if(options.delay)input(options.delay);
 if(options.duo&&idx>0){
    const pal=(x,z)=>go(x,z,true),leap=(x,z)=>hop(x,z,true);
    switch(idx){
    case 1:
       go(-8.43,11);key(1);fork();
       pal(7,11);full(3);pal(7,-4.46);pal(10.22,-5.24);pal(7,-4.46);key(3);
       go(-4.05,11);full(4);go(-4.05,-11);break;
    case 2:
       pal(-7.61,11);pal(-7.61,4.94);go(8.32,11);key(3);full(2);
       go(.84,11);go(.84,-10.9);go(-5.05,-11);go(2.53,-11);break;
    case 3:
       go(6.5,11.18);go(6.5,5.04);
       pal(-8.1,11.18);leap(-8.1,8.44);pal(-9.53,4.03);leap(-8.1,2.15);pal(-8.1,-3.96);key(1);
       full(3);hop(6.5,-7.68);go(4.34,-12.13);break;
    case 4:
       go(-5.91,11.66);go(-5.91,6.04);
       pal(8.04,11.66);leap(8.04,3.62);leap(8.04,-2.54);pal(8.04,-7.8);key(1);
       full(4);hop(-5.91,-8.31);go(-4.88,-12);break;
    case 5:
       go(-8.71,11.41);go(-8.71,5.45);fork();go(.23,5.44);
       wait(()=>q.actors[0].foot===1);pal(9.01,11.41);key(7);full(3);
       go(.23,-11.17);go(6.49,-11.17);go(-1.84,-11.17);break;
    case 6:
       go(8.52,11.36);key(1);fork();go(3.9,11.36);go(3.9,5.55);
       pal(-7.48,11.36);full(1);pal(-7.48,-3.26);pal(-9.05,-3.59);leap(-7.48,-4.85);pal(-7.48,-10.61);
       key(3);full(4);hop(5.95,-7.81);go(6.36,-12.19);break;
    case 7:
       go(9.12,11.61);hop(9.12,9.19);go(10.24,4.96);hop(9.12,3.03);go(9.12,-1.73);key(1);fork();
       pal(-8.07,11.61);pal(-8.07,5.97);go(.981,5.99);full(3);
       leap(-8.07,-8.23);pal(-8.07,-12);key(7);full(6);
       go(.981,-11.25);go(2.89,-11.25);break;
    case 8:
       go(-8.09,11);key(1);fork();pal(8.09,11);key(3);full(1);
       go(0,11);go(0,-8.17);go(5.6,-8.17);go(5.6,-11.22);go(0,-11);break;
    }
 }else switch(idx){
 case 0:
    go(-6.62,10,!!options.duo);key(1);if(!options.duo)fork();
    go(6.68,10);go(0,10);full(2);go(0,-10);
    break;
 case 1:
    go(-8.43,11);key(1);fork();
    go(7,11);full(3);go(7,-4.46);go(10.22,-5.24);go(7,-4.46);key(3);fork();
    go(-4.05,11);full(4);go(-4.05,-11);
    break;
 case 2:
    go(-7.61,11);go(-7.61,4.94);fork();
    wait(()=>q.actors[0].foot===1);go(8.32,11);key(3);full(2);go(.84,11);go(.84,-10.9);
    go(-5.05,-11);go(2.53,-11);
    break;
 case 3:
    go(-8.1,11.18);hop(-8.1,8.44);go(-9.53,4.03);hop(-8.1,2.15);go(-8.1,-3.96);key(1);fork();
    go(6.5,11.18);go(6.5,5.04);full(3);hop(6.5,-7.68);go(4.34,-12.13);
    break;
 case 4:
    go(8.04,11.66);hop(8.04,3.62);hop(8.04,-2.54);go(8.04,-7.8);key(1);fork();
    go(-5.91,11.66);go(-5.91,6.04);full(4);hop(-5.91,-8.31);go(-4.88,-12);
    break;
 case 5:
    go(-8.71,11.41);go(-8.71,5.45);fork();
    wait(()=>q.actors[0].foot===1);go(9.01,11.41);key(3);fork();
    go(.23,5.44);key(7);full(3);go(.23,-11.17);go(6.49,-11.17);go(-1.84,-11.17);
    break;
 case 6:
    go(8.52,11.36);key(1);fork();
    go(-7.48,11.36);full(1);go(-7.48,-3.26);go(-9.05,-3.59);hop(-7.48,-4.85);go(-7.48,-10.61);key(3);fork();
    go(3.9,11.36);go(3.9,5.55);full(4);hop(5.95,-7.81);go(6.36,-12.19);
    break;
 case 7:
    go(9.12,11.61);hop(9.12,9.19);go(10.24,4.96);hop(9.12,3.03);go(9.12,-1.73);key(1);fork();
    go(-8.07,11.61);go(-8.07,5.97);full(3);hop(-8.07,-8.23);go(-8.07,-12);key(3);fork();
    go(.981,5.99);key(7);full(6);go(.981,-11.25);go(2.89,-11.25);
    break;
 case 8:
    go(-8.09,11);key(1);fork();go(8.09,11);key(3);fork();
    full(1);go(0,-8.17);go(5.6,-8.17);go(5.6,-11.22);go(0,-11);
    break;
 }
 assert.ok(q.done,'Page '+idx+' incomplete');
 assert.ok(q.stamp>0,'Page '+idx+' missing stamp');
 assert.equal(q.falls,0,'Page '+idx+' fall');
 return {r,replay,total,moves};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const W=boot(),idx=process.argv[2]||'all',pulses=(process.argv[3]||'3').split(',').map(Number);
 const rows=idx==='all'?W.yesterdayPages.map(v=>v.id):[Number(idx)];
 for(const pulse of pulses)for(const i of rows){
    try{
       const {r,total}=yesterdayWalkthrough(W,i,{pulse,log:!!process.env.TRACE});
       console.log(i,pulse,r.q.copies.length,r.q.tick,total,r.q.stamp,r.q.finder,r.q.falls);
    }catch(e){console.log(i,pulse,'FAILED',e.message);process.exitCode=1;}
 }
}
