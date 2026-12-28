// Each route begins with Mora's actual pin. Approach a mixture of
// slopes, forest, roofs and the outer shore, then fly a full turn.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {boot} from './core.mjs';
import {advance,use} from './high-mail-route.mjs';
import {home} from './supper-route.mjs';
import {launch,recall} from './mora-roam-route.mjs';

export function watchPoint(w,point,interval=0){
 const {P}=w;
 assert.ok(w.editMark(point));
 if(!w.freeMora())launch(w);
 use(w);
 let laps=0,turn=0,err=0,highest=0,restores=0,clearance=Infinity;
 const m=w.moraCircle(point);
 let prev=Math.atan2(P.x-m.x,P.z-m.z),seen=false;
 for(let i=1;i<6600;i++){
    const r=w.freeMora();
    assert.ok(r&&w.moraWatching(r),'lost '+[i,point.x,point.z,P.x,P.y,P.z,r?.leg,r?.warn]);
    if(interval&&i%interval===0){recall(w);restores++;}
    const {x,y,z}=P;
    w.step();
    assert.ok(Math.hypot(P.x-x,P.y-y,P.z-z)<.46);
    const d=Math.hypot(P.x,P.z);
    assert.ok(d<=w.moraBorder+.001);
    assert.ok(P.y>=w.waterAt(P.x,P.z)-.021);
    if(r.leg!==4)continue;
    const az=Math.atan2(P.x-m.x,P.z-m.z);
    const target=w.moraViewHeight(r.watch);
    if(Math.abs(P.y-target)<.17&&Math.abs(P.vy)<.23){
       if(seen)turn+=Math.atan2(Math.sin(az-prev),Math.cos(az-prev));
       seen=true;
       const gap=P.y-Math.max(w.quireFloor(P.x,P.z),w.waterAt(P.x,P.z));
       clearance=Math.min(clearance,gap);
       highest=Math.max(highest,d);
       err=Math.max(err,Math.abs(w.moraRadius-Math.hypot(P.x-m.x,P.z-m.z)));
       if(Math.abs(turn)>=2*Math.PI){
          laps++;
          assert.ok(gap>7.6);
          return {laps,ticks:i,restores,highest,clearance,err};
       }
    }
    prev=az;
 }
 assert.fail('no lap at '+[point.x,point.z,prev,turn]);
}

export function surveyYear(n=365,interval=233){
 const w=boot('2027-01-01');
 home(w);
 const original=w.packJourney(w.snapshot());
 const stats={laps:0,ticks:0,restores:0,highest:0,clearance:Infinity,err:0};
 const points=[w.highPost,...w.highStops,w.supper,w.noonDial,w.LAMP,{x:0,z:0},{x:140,z:-67},
    {x:0,z:-221},{x:220,z:0},{x:0,z:220},{x:-221,z:0}];
 for(let i=0;i<n;i++){
    assert.ok(w.loadRecord(w.unpackJourney(original)));
    const day=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
    w.setWX(w.makeWeather(day));
    advance(w,43);
    const az=i*2.39996323,rad=i%5===3?220.99:219.8*Math.sqrt((i*.414213562)%1);
    const p=points[i]||{x:rad*Math.cos(az),z:rad*Math.sin(az)};
    const a=watchPoint(w,p,interval);
    for(const f of ['laps','ticks','restores'])stats[f]+=a[f];
    for(const f of ['highest','err'])stats[f]=Math.max(stats[f],a[f]);
    stats.clearance=Math.min(stats.clearance,a.clearance);
    if(i%50===49)console.log(i+1,stats);
 }
 return stats;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 console.log(surveyYear(+(process.argv[2]||12),+(process.argv[3]||233)));
}
