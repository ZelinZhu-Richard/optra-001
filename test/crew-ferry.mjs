import {test} from 'node:test';
import assert from 'node:assert/strict';
import {crewBoot} from './crew-core.mjs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';
import {readFileSync} from 'node:fs';

const C=crewBoot(),W=boot('2026-12-25',C);
function strand(){
 const {x,y,z}=W.passengerBell;
 Object.assign(W.P,{x,y,z});
 W.advance(.24);
}
test('A physical beach stop works on foot and parks the original island at the same tick',()=>{
 strand();
 assert.ok(W.atPassengerBell());
 W.P.match=1;assert.ok(!W.atPassengerBell());W.P.match=0;
 W.P.z+=4;assert.ok(!W.atPassengerBell());W.P.z-=4;
 W.journal.ferry={trips:3,away:true};
 const before=W.snapshot(),bytes=W.packJourney(before);
 const s=W.unpackJourney(bytes);
 assert.deepEqual(s.book.ferry,{trips:3,away:true});
 assert.equal(W.fileSummary(s).place,'Bellwater');
 assert.ok(W.loadRecord(s));
 assert.deepEqual(W.journal.ferry,{trips:3,away:true});
 assert.equal(W.P.x,before.P.x);assert.equal(W.P.z,before.P.z);
 W.advance(.12); // A restored courier settles onto the saved surface.
 assert.ok(W.atPassengerBell());
 delete s.book.ferry;
 assert.ok(W.loadRecord(s));
 assert.deepEqual(W.journal.ferry,{trips:0,away:false});
});
test('The same downloadable adventure carries the four couriers and an exact city checkpoint',()=>{
 strand();
 const b=C.crewReadRecord({port:{visited:true,held:4,sent:2,album:245,worn:129,cleared:2053},arms:[0,3,0,0]});
 const q=C.crewPortBegin(b);
 q.port.dialog=null;
 for(let t=0;t<28;t++)C.crewSeriesStep(q,{x:0,y:1,yaw:.4});
 C.crewPortSave(q);
 const h=C.crewLead(q);
 assert.ok(b.port.mark);
 const file=W.packJourney(W.snapshot(),b);
 const imported=W.unpackJourney(file);
 assert.deepEqual(imported.couriers,C.crewReadRecord(b));
 assert.equal(W.packJourney(imported),file);
 const resume=C.crewPortBegin(C.crewJoinBooks(null,imported.couriers));
 const h2=C.crewLead(resume);
 assert.ok(Math.hypot(h2.x-h.x,h2.y-h.y,h2.z-h.z)<.005);
 assert.equal(resume.port.log.worn,129);
 assert.equal(resume.heroes[1].arm,3);
 const damaged=JSON.parse(file);
 damaged.world.couriers.port.mark={x:'-',y:0,z:0,yaw:'2'};
 damaged.world.couriers.arms[0]=3;
 const cleaned=W.unpackJourney(JSON.stringify(damaged)).couriers;
 assert.equal(cleaned.port.mark,null);
 assert.equal(cleaned.arms[0],0);
 damaged.world.couriers.edition=7;
 assert.ok(!W.unpackJourney(JSON.stringify(damaged)).couriers);
});
test('Reopening a file cannot farm totals or roll back a district, a stamp or a faster clear',()=>{
 const a=C.crewReadRecord({port:{visited:true,sent:1,album:3,bells:9},arms:[3],cues:false,totals:{links:88},practice:[5]});
 const b=C.crewReadRecord({port:{visited:true,sent:2,held:1,album:9,bells:5,path:0},arms:[0,3],totals:{links:75,parries:44},practice:[2]});
 Object.assign(a.pages[0][1],{flags:3,clears:3,best:7891});
 Object.assign(b.pages[0][1],{flags:5,clears:1,best:6100});
 a.daily.push({key:'2026-12-26',rows:a.pages[0]});
 b.daily.push({key:'2026-12-26',rows:b.pages[0]});
 const combined=C.crewJoinBooks(a,b);
 assert.deepEqual(C.crewJoinBooks(combined,b),combined);
 assert.equal(combined.pages[0][1].flags,7);
 assert.equal(combined.daily.length,1);assert.equal(combined.daily[0].rows[1].best,6100);
 assert.equal(combined.pages[0][1].clears,3);
 assert.equal(combined.cues,false);assert.equal(combined.practice[0],7);
 assert.equal(combined.port.album,11);assert.equal(combined.port.sent,3);
 assert.equal(combined.port.bells,13);assert.equal(combined.port.held,0);
 assert.equal(combined.port.path,2);
 assert.ok(C.crewArmOwned(combined,0,3));assert.equal(combined.arms[1],3);
 assert.equal(combined.totals.links,88);assert.equal(combined.totals.parries,44);
 assert.equal(a.port.sent,1);assert.equal(b.port.held,1);
});

test('The return bell is a short walk from First Ferry and never pulls a passing traveller aboard',()=>{
 const q=C.crewPortBegin(C.crewReadRecord({port:{visited:true}}));
 let steps=0;
 while(q.port.focus?.kind!=='sail'&&steps<301){
    C.crewSeriesStep(q,{y:1,yaw:Math.PI});
    steps++;
 }
 assert.ok(steps>135&&steps<245,'reachable by walking to the rail');
 for(let i=0;i<153;i++)C.crewSeriesStep(q,{});
 assert.equal(q.port.dialog,null);
 assert.equal(q.port.focus.kind,'sail');
 C.crewSeriesStep(q,{tap:C.CREW_KEY.use});
 assert.equal(q.port.dialog.kind,'sail');
 const tick=q.t;
 for(let i=0;i<60;i++)C.crewSeriesStep(q,{y:-1});
 assert.equal(q.t,tick);
});
test('One folded ship for the two ports, aligned keel, twin fins and retracting mooring',()=>{
 const V=rigBoot(),T=V.THREE;
 for(const city of [false,true]){
    const scene=new T.Scene();
    const port=city?C.CREW_LANDING:W.passengerBell;
    const kit=V.crewMoor(V.crewFerryKit(scene,(s,name)=>{
       assert.ok(s.p.every(Number.isFinite),name);assert.equal(s.stamp.length,s.c.length);
       assert.ok(s.c.every(c=>Number.isInteger(c)&&c>=0&&c<=0xffffff),name);
       return new T.Mesh(V.crewTownGeometry(s),new T.MeshBasicMaterial());
    }),port,city);
    let moved=false;
    for(let n=0;n<=80;n++){
       const depart=n/80;
       V.crewFerryLife(kit,3+n/14,depart);
       scene.updateMatrixWorld(true);
       kit.group.traverse(m=>assert.ok(m.matrixWorld.elements.every(Number.isFinite)));
       assert.equal(kit.fin[0].rotation.x,-kit.fin[1].rotation.x);
       if(!n){
          const end=new T.Vector3(0,1,0).applyMatrix4(kit.hawser.matrixWorld);
          const other=new T.Vector3(.514,1.24,-1.451).applyMatrix4(kit.keel.matrixWorld);
          assert.ok(end.distanceTo(other)<1e-6);
       }
       if(n>20)assert.ok(!kit.hawser.visible);
       if(depart===1)moved=kit.keel.position.distanceTo(kit.rest)>30;
    }
    assert.ok(moved);
    V.crewFerryLife(kit,1.3,0,true);
    const a=kit.flag.quaternion.clone(),b=kit.keel.position.clone();
    V.crewFerryLife(kit,9.7,0,true);
    assert.ok(a.equals(kit.flag.quaternion));assert.ok(b.equals(kit.keel.position));
 }
});
test('The passage owns the right save, can be skipped once, and travels back through the correct door',()=>{
 const source=readFileSync(new URL('../src/86_company_ferry.js',import.meta.url),'utf8');
 const simulate=new Function('origin','CALM','reload','hasSave',`
    const log=[],journal={ferry:{trips:reload?1:0,away:reload}};
    let mode='play',companyDesk=null;
    const isAdventure=()=>true,atPassengerBell=()=>true,saveRun=()=>log.push(['save',journal.ferry.away]);
    const drawPassengerFerry=()=>{},liveT=0,crewSilence=()=>{},AC=null;
    const openCompany=()=>{mode='company';return companyDesk={book:{cinema:true},origin}};
    const crewStore=()=>log.push(['city']),crewChange=(d,p)=>log.push([p]);
    const crewEnterPort=(d,i)=>log.push(['enter',i]);
    const leaveCompany=()=>{mode=origin;companyDesk=null;log.push(['leave',origin])};
    const saved=()=>hasSave?{}:null,begin=(...args)=>log.push(['begin',...args]),resume=()=>log.push(['resume']);
    ${source}
    if(origin==='play'){
       boardForBellwater(reload);
       const trip=companyDesk;
       if(trip.crossing){crewVoyageEnd(trip);crewVoyageEnd(trip)}
    }else openCompany();
    const d=companyDesk;
    d.q={port:{}};
    crewSailHome(d);
    if(d.crossing){crewVoyageEnd(d);crewVoyageEnd(d)}
    return log;
 `);
 for(const calm of [true,false]){
    const film=calm?[]:[['voyage']];
    assert.deepEqual(simulate('play',calm,false),[['save',true],...film,['enter',0],['city'],...film,['leave','play']]);
    assert.deepEqual(simulate('play',calm,true),[['enter',undefined],['city'],...film,['leave','play']]);
    assert.deepEqual(simulate('pause',calm,false),[['city'],...film,['leave','pause'],['resume']]);
    for(const saved of [true,false])assert.deepEqual(simulate('title',calm,false,saved),[
       ['city'],...film,['leave','title'],['begin',saved,'adventure',false,true]]);
 }
});

test('The departure bell leaves headroom for each of the four couriers',()=>{
 const V=rigBoot(),ship=V.crewFerryStand(new V.CrewMason()),q=C.crewNew();
 for(const hero of q.heroes){
    let height=100;
    for(let i=0;i<ship.p.length;i+=3){
       const x=ship.p[i],y=ship.p[i+1],z=ship.p[i+2];
       if(Math.hypot(x,z)<.66&&y>.164)height=Math.min(height,y);
    }
    assert.ok(height>hero.height+.435);
    assert.ok(height<3.22);
 }
});

test('An old tab closing after a delivery keeps both seals and the active traveller’s location',()=>{
 let disk=null;
 const store={get:()=>structuredClone(disk),set:(key,b)=>{disk=structuredClone(b);return true;}};
 const open=()=>({book:C.crewReadRecord(disk),bookPrint:JSON.stringify(disk),q:{port:{}}});
 const a=open(),b=open();
 Object.assign(a.book.port,{sent:1,visited:true,album:1,mark:{x:0,y:32,z:243,yaw:0}});
 C.crewKeepRecord(a,store);
 Object.assign(b.book.port,{sent:4,visited:true,album:32,mark:{x:0,y:32,z:235,yaw:1}});
 b.book.cinema=false;b.book.arms[2]=3;
 C.crewKeepRecord(b,store);
 C.crewKeepRecord(a,store,true); // background
 C.crewKeepRecord(a,store,true); // page close
 assert.equal(disk.port.sent,5);
 assert.equal(disk.port.album,33);
 assert.equal(disk.arms[2],3);assert.equal(disk.cinema,false);
 assert.equal(disk.port.mark.z,235);
 assert.equal(a.book.port.mark.z,243);
 b.book.port.mark.z=231;
 C.crewKeepRecord(b,store);
 assert.equal(disk.port.sent,5);
 b.book.port.mark.z=229;
 C.crewKeepRecord(b,store);
 assert.equal(disk.port.sent,5);assert.equal(disk.port.mark.z,229);
 a.q=null;a.book.practice[0]=7;
 C.crewKeepRecord(a,store);
 assert.equal(disk.port.sent,5);assert.equal(disk.port.mark.z,229);
 assert.equal(disk.practice[0],7);
});
