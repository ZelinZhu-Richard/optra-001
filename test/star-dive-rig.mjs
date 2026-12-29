import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {duelKit} from './duel-riglib.mjs';
const read=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const kit=duelKit([
 ...['45_review','45_foresight','45_silver','45_rally','45_star_dive','74_edge','74_duel_edge','74_storm_ink'].map(read),
 read('73_bath_light').match(/const pearlPaint=.+/)[0],
 read('73_bath_render').split('function saltPaint')[0],
 read('27_waterway').split('function marbleHead')[0],
 read('75_turn_fish').split('function marbleLive')[0],
 read('72_court').match(/function flatModel\([\s\S]*?\n\}/)[0],
 ...['73_first_reply','73_guardians','74_first_stars','74_duel_rally','74_duel_dive','74_duel_talons','74_duel_ground'].map(read),
 read('74_duel_camera').split('const escapeArrow=')[0],
 `const mode='duel',duel={};
 function restart(){
    duel.cut=true;
    duel.shot={eye:new THREE.Vector3(),look:new THREE.Vector3(),yaw:0,fov:54};
 }
 function frame(d,t){
    const beat=poseGuardian(d,t);
    if(!d.index)vesperHunt(d,t,beat);
    if(!CALM&&d.dive?.jump)courtDiveAnswer(d,t,guardians[d.index]);
    settleGuardian(d);
    return guardians[d.index];
 }
 const rig=()=>rallyWings;`
].join('\n'),['frame','duelPicture','silverRead','starDiveCall','incoming','restart','pointCourtCamera',
    'courtDiveAir','courtDiveCrown','courtDiveWing','courtRally','rig','groundInk']);
function spring(k,i,side,dist=7,angle=0){
 const d=k.newDuel(i);
 d.p.x=dist*Math.sin(angle);d.p.z=dist*Math.cos(angle);
 d.b.x=d.b.z=0;d.b.yaw=angle+Math.PI;d.b.duration=70;
 d.input.x=side;
 k.orderDuel(d,'roll');k.duelStep(d);
 k.incoming(d,'wing',0,0);
 assert.ok(k.starDiveCall(d,side));
 return d;
}
function tick(k,d,stroke='cut'){
 if(d.dive?.jump&&!d.dive.stroke&&d.p.age>=.284)k.orderDuel(d,stroke);
 k.duelStep(d);
}
const point=(m,x=0,y=0,z=0)=>m.localToWorld(new kit.THREE.Vector3(x,y,z));
test('both riders meet the moving back, hold the quill through the arc and strike the actual rim',t=>{
 let tests=0,apex=0,hits=0,worst=0,slip=0,lines=0;
 for(const k of [kit,kit.courtTest(true)])for(const old of [false,true])for(const side of [-1,1]){
    k.testCoat(old);k.journal.wick={fall:{side}};
    for(const i of [0,1,2])for(const stroke of ['cut','heavy']){
       const d=spring(k,i,side,8,-.28*i);
       k.court.root.position.set(...d.card.sky);
       k.restart();k.camera.aspect=side<0?.511:1.773;
       for(let j=0;j<400&&d.dive;j++){
          tick(k,d,stroke);
          if(!d.dive)break;
          if(j%5&&d.p.age>k.SWORD_MOVES.dive.wind+.0084)continue;
          if(j%5&&d.p.age<k.SWORD_MOVES.dive.wind)continue;
          const before=structuredClone(d);
          k.pointCourtCamera(d,1/24);
          const actor=k.ready(d);
          k.courtRally(d,d.time,true,false);
          const a=k.rig(),wing=a.pair[+(side<0)];
          lines=Math.max(lines,a.lines.used());
          assert.deepEqual(d,before);
          tests++;
          if(!d.dive.jump)continue;
          const p=d.p,blade=actor.blade.root;
          const where=point(actor.root);
          const right=old?point(actor.j.eR,0,-.258):point(actor.coat.j.hand1);
          slip=Math.max(slip,right.distanceTo(point(blade)));
          if(d.dive.stroke&&stroke==='heavy'&&p.age<.89){
             const other=old?point(actor.j.eL,0,-.258):point(actor.coat.j['hand-1']);
             slip=Math.max(slip,other.distanceTo(point(blade,0,0,.137)));
          }
          if(p.age>.163&&p.age<.31){
             assert.equal(wing.mesh.visible,true);
             assert.ok(k.courtDiveCrown(wing,side).distanceTo(where)<.031);
             apex++;
          }
          if(p.spent&&p.age<k.SWORD_MOVES.dive.wind+.0084){
             assert.ok(Math.abs(where.y-k.court.root.position.y)<1e-8);
             const h=d.events.find(e=>e.dive===d.dive.jump.id);
             const spot=point(k.court.root,h.x,1.208,h.z);
             worst=Math.max(worst,spot.distanceTo(point(blade,.16,.013,-1.91)));
             hits++;
          }
       }
       assert.equal(d.dive,undefined);
       k.courtRally(d,d.time,true,false);assert.equal(k.rig().root.visible,false);
    }
 }
 t.diagnostic(JSON.stringify({tests,apex,hits,worst,slip,lines}));
 assert.ok(tests>2000&&apex>310&&hits>=48&&lines<512);
 assert.ok(slip<.00001&&worst<.001);
});

test('the dive lens keeps the rising rider and the guardian in frame on long and short approaches',t=>{
 let n=0,maxX=0,maxY=0,peak=0,calmPeak=0;
 for(const mild of [false,true]){
    const k=mild?kit.courtTest(true):kit;
    k.court.root.position.set(0,0,0);
    const aim=new kit.THREE.Vector3(),before=new kit.THREE.Quaternion();
    for(const i of [0,1,2])for(const side of [-1,1])for(const range of [3.5,8,15.8]){
       const tape=[],d=spring(k,i,side,range,i*2.251+side*1.479);
       for(let j=0;j<412;j++){
          tape.push(k.duelPicture(d));tick(k,d,i===1?'heavy':'cut');
       }
       for(const aspect of [2.16,16/9,1,.718,.462,.394])for(const stride of [2,5,8]){
          const dt=stride/120;
          k.restart();k.camera.aspect=aspect;
          for(let f=0;f<tape.length;f+=stride){
             const d=tape[f];
             k.pointCourtCamera(d,dt);
             const a=d.dive?.jump?k.courtDiveAir(d.p.age):0;
             const view=(p,y)=>{
                const z=aim.set(p.x,y,p.z).project(k.camera);
                assert.ok(Math.abs(z.z)<1);
                maxX=Math.max(maxX,Math.abs(z.x));
                maxY=Math.max(maxY,Math.abs(z.y));
             };
             view(d.p,1.026+a);
             view(d.b,[2.103,1.69,2.435][i]);
             if(f){
                const speed=k.camera.quaternion.angleTo(before)/dt;
                if(mild)calmPeak=Math.max(calmPeak,speed);
                peak=Math.max(peak,speed);
             }
             before.copy(k.camera.quaternion);n++;
          }
       }
    }
 }
 t.diagnostic(JSON.stringify({n,maxX,maxY,peak,calmPeak}));
 assert.ok(n>40000&&maxX<.82&&maxY<.68);
 assert.ok(peak<9.1&&calmPeak<6.2);
});

test('a roll through a diving hawk can turn into a rising counter without a camera jump',t=>{
 let max=0,count=0,calls=0,bad;
 const k=kit,prev=new kit.THREE.Quaternion();
 k.court.root.position.set(0,0,0);
 for(const level of [0,1,2])for(const side of [-1,1]){
    for(const [x,y] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[.37,.91],[-.21,-.94]]){
       const d=k.newDuel(0,level),frames=[];
       let first=-1;
       for(let n=0;n<926;n++){
          if(!d.p.action&&d.b.cycle===1&&!d.record.perfect){
             const read=k.silverRead(d);
             if(read?.now&&read.exact){
                d.input.x=x;d.input.y=y;
                k.orderDuel(d,'roll');
             }
          }
          if(d.record.perfect&&first<0)first=n;
          if(first>=0&&n===first+24&&k.starDiveCall(d,side))calls++;
          frames.push(k.duelPicture(d));
          tick(k,d);
          d.input.x=d.input.y=0;
          if(d.dives&&!d.dive)break;
       }
       if(!d.dives)continue;
       for(const aspect of [2.16,16/9,1,.462])for(const step of [2,5,8]){
          k.camera.aspect=aspect;k.restart();
          for(let n=0;n<frames.length;n+=step){
             const q=frames[n];
             k.pointCourtCamera(q,step/120);
             if(n>0&&q.dive?.jump){
                const rate=k.camera.quaternion.angleTo(prev)*120/step;
                if(rate>max){max=rate;bad=[level,side,x,y,aspect,step,n,q.p.age];}
                count++;
             }
             prev.copy(k.camera.quaternion);
          }
       }
    }
 }
 t.diagnostic(JSON.stringify({calls,count,max,bad}));
 assert.ok(calls>=18&&count>12000);
 assert.ok(max<9.1);
});

test('a backward review restores all three guardians and their reactions above the court',t=>{
 const k=kit;
 let samples=0,lowest=Infinity;
 for(const side of [-1,1])for(const i of [0,1,2]){
    const d=spring(k,i,side,6,-.717);
    k.court.root.position.set(...d.card.sky);
    const tape=[],poses=[];
    const frame=q=>{
       const h=k.frame(q,q.time);
       h.root.updateWorldMatrix(true,true);
       const floor=k.court.root.position.y;
       lowest=Math.min(lowest,k.groundInk({},h.root,floor));
       const bones=[];
       h.root.traverse(o=>{if(o.visible)bones.push(...o.matrixWorld.elements);});
       assert.ok(bones.length>32&&bones.every(Number.isFinite));
       return bones;
    };
    for(let j=0;j<401&&d.dive;j++){
       tick(k,d,side===1?'heavy':'cut');
       if(j%9||!d.dive?.jump)continue;
       const p=k.duelPicture(d);
       tape.push(p);poses.push(frame(p));
    }
    for(let j=tape.length-1;j>=0;j--){
       const q=tape[j],before=structuredClone(q);
       const actual=frame(q);
       assert.equal(actual.length,poses[j].length);
       assert.ok(actual.every((x,k)=>Math.abs(x-poses[j][k])<1e-9),'guardian '+i+' at '+q.p.age);
       assert.deepEqual(q,before);
       samples++;
    }
 }
 t.diagnostic(JSON.stringify({samples,lowest}));
 assert.ok(samples>140&&lowest>=-.000001);
});

test('the right number and colour of dawn stars return on gold and clear on the next turn',()=>{
 for(const mild of [false,true]){
    const k=mild?kit.courtTest(true):kit;
    for(const n of [6,0,1,2,4,3,5,6])for(const side of [-1,1]){
       k.journal.wick=n?{fall:{side,caught:n}}:null;
       const d=spring(k,0,side);
       k.restart();k.camera.aspect=1.5;
       let seen=0;
       for(let i=0;i<395&&d.dive;i++){
          tick(k,d);
          if(i%6)continue;
          k.pointCourtCamera(d,1/20);k.ready(d);
          k.courtRally(d,d.time,true,false);
          const r=k.rig();
          if(!r.stars?.pin.visible)continue;
          const {pin,dies}=r.stars;
          assert.equal(pin.count,n);
          assert.equal(pin.geometry,dies[+(side<0)]);
          assert.ok(pin.instanceMatrix.array.every(Number.isFinite));
          assert.ok(r.lines.used()<512);
          seen++;
       }
       assert.equal(!!seen,!!n&&!mild);
       assert.ok(!k.rig().stars?.pin.visible);
       assert.equal(d.dives.gold,1);
       assert.equal(d.b.hp,d.card.hp-69);
    }
 }
});
