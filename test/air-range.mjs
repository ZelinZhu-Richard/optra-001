/* Exercise the pilot under varied weather and deliberately rough input.
   Report the physical minimum across the whole span, not the height of
   the camera or the central sheet. Use the exported player save format. */
import {strict as assert} from 'node:assert';
import {boot} from './core.mjs';
const count=Number(process.argv[2]||12);
assert(Number.isInteger(count)&&count>0&&count<=365);
for(let seed=1;seed<=count;seed++){
 const day=new Date(Date.UTC(2026,11,25)+86400000*Math.floor(365*(seed-1)/count)).toISOString().slice(0,10);
 const w=boot(day);
 const {P,IN,paperBird,step}=w;
 let lcg=187704*seed;
 const u=()=>{lcg=(Math.imul(lcg,1664525)+1013904223)>>>0;return lcg/4294967296;};
 for(let i=0;i<6;i++)step();
 const launch={...P},record=w.STAT.track.map(q=>q.slice());
 assert(w.borrowFlight());
 w.shiftHeron({tail:1,port:1,neck:1,starboard:1});w.standAtFinch('heart');
 for(const q of w.wingLetters)w.markLetter(q);
 for(let i=0;i<425;i++)step();
 assert(w.skipWingRise());
 let away=0,edge=0,margin=1e3,highest=0,drift=0,cap=0,rests=0;
 for(let i=0;i<180*120;i++){
    if(i%421===0){
       IN.x=i<2600?0:Math.round(2*u())-1;
       IN.y=i<2600?-1:Math.round(2*u())-1;
    }
    if(i%189===0&&u()>.177)IN.jump=1;
    step();
    const b=paperBird.flight;
    assert(w.atHelm()&&P.state==='ground'&&!P.fade);
    const r=Math.hypot(b.x,b.z);
    if(r>w.airRim-.0001)rests++;
    assert(r<=w.airRim+.001);
    away=Math.max(away,r);highest=Math.max(highest,b.y);cap=Math.max(cap,b.speed);
    if(i%9===0){
       for(const p of paperBird.pages)for(const q of p.corners){
           edge=Math.max(edge,Math.hypot(q.x,q.z));
           margin=Math.min(margin,q.y-Math.max(0,w.groundAt(q.x,q.z)));
       }
    }
    if(i%1151===1150){
       const f=w.packJourney(w.snapshot()),spot={...P};
       assert(f&&w.loadRecord(w.unpackJourney(f)));
       drift=Math.max(drift,Math.hypot(P.x-spot.x,P.y-spot.y,P.z-spot.z));
    }
 }
 const summary={day,margin:+margin.toFixed(2),peak:Math.ceil(highest),speed:Math.round(cap),
    spanEdge:Math.ceil(edge),centreEdge:Math.ceil(away),onRim:rests,error:drift};
 console.log(JSON.stringify(summary));
 assert(margin>20&&edge<w.TIDE_LIMIT&&highest<=334&&drift<.0001);
 assert(w.closeFinch());
 assert(Math.hypot(P.x-launch.x,P.z-launch.z)<.0001);
 assert.deepEqual(w.STAT.track,record);
}
