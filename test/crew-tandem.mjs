/* Counterstep runs the real combat step, clock and Three.js stage.
   Only the input device, labels and the display clock are stand-ins. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {rigBoot} from './crew-riglib.mjs';
import {boot} from './core.mjs';
const C=rigBoot({exports:['ss']}),K=C.CREW_KEY,W=boot('2026-12-25',C),S=W.quirePaper();
function start(role,x=0,z=187,level=1){
 const book=C.crewReadRecord({level,hand:role>=4?15:0});
 return C.crewCarbonBegin(S,book,W.readCarbonLedger({visited:true,lead:role%4}),{x,y:S.bed(x,z),z,yaw:0},{quiet:true});
}
const script=file=>fs.readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8');
function lesson(q,padUI=false,touchUI=false){
 const hud=script('83_company_hud');
 const prompt={classList:new Set(),hidden:true},live={};
 prompt.classList.remove=name=>prompt.classList.delete(name);
 const d={age:0,carry:0,q,controls:{tap:0,strokes:[]},overlay:{last:'',end:0,priority:0},book:q.book,part:'play'};
 const deps={...C,padUI,touchUI,$:id=>id==='crLive'?live:prompt,crewReadInput:d=>({...d.input,tap:d.controls.tap})};
 const ui=new Function(...Object.keys(deps),[
    hud.slice(hud.indexOf('function crewSay('),hud.indexOf('function crewTell(')),
    script('83_company_tandem'),script('86_company_clock'),
    'return {cue:crewTandemHint,tempo:crewTandemTempo,drive:crewDriveClock};'
 ].join('\n'))(...Object.values(deps));
 return {ui,d,prompt,live};
}
function orders(i,j,tap=0){
 return {y:j<347?1:0,held:j>(i===1||i===6?296:161)?K.cut:0,tap};
}
function tryCall(i,rate,delay,calm=false,device=0){
 const q=start(i),{ui,d,prompt,live}=lesson(q,device===1,device===2);
 const dt=1/rate;
 let cue=0,press=0,paused=0,seen='',text='',span=0,duo=0;
 for(let j=1;j<=rate*10;j++){
    d.age=j/rate;
    const tempo=ui.tempo(d,q,calm,dt);
    const tap=cue&&!press&&d.age-cue>=delay?K.handoff:0;
    if(tap){press=d.age;span=q.real;}
    d.controls.tap|=tap;d.input=orders(i,q.real+1);
    if(tempo!==1)paused+=dt;
    ui.drive(d,q,dt,tempo);ui.cue(d,q);
    if(tap)assert.equal(ui.tempo(d,q,calm),1);
    if(prompt.classList.has('crSignNow')){
       assert(!prompt.hidden);
       if(!cue){cue=d.age;seen=live.textContent;text=prompt.textContent;}
    }
    if(q.stats.duets){duo=d.age;break;}
    if(press&&d.age-press>1.3)break;
 }
 return {cue,press,paused,seen,text,span,duo};
}
function stage(q){
 const v=C.crewStage(q.field,2);
 v.eye=C.crewLens(C.crewLead(q));C.crewBindFX(v,q);v.fx.tandem=true;
 return v;
}
function draw(v,q,aspect){
 C.crewShowActors(v,q,{tandem:true});
 C.crewFollow(v,q,1/60,aspect,{snap:true});
 C.crewOutingShow(v,q);C.crewFX(v,q);v.sc.updateMatrixWorld(true);
}
test('Each of eight leads can answer First impression on a slow display or a fast one with any input device',t=>{
 let calls=0;
 for(const calm of [true,false])for(const wait of calm?[.163]:[.254,.431,.561]){
    for(let i=0;i<8;i++)for(const [j,rate] of [20,24,30,60,90,120,144].entries()){
       const device=(i+j)%3;
       const r=tryCall(i,rate,wait,calm,device);
       assert(r.cue&&r.duo>r.press&&r.duo-r.press<1,[i,rate,r.span,wait]);
       if(calm)assert.equal(r.paused,0);
       else assert(r.paused>=wait-.051&&r.paused<=.64);
       const label=[/^Z /,/^D-pad /,/^Tap /][device];
       for(const message of [r.text,r.seen]){
          assert.match(message,label);
          assert(message.includes(C.crewCharacter(i^4).name));
       }
       calls++;
    }
 }
 t.diagnostic(JSON.stringify({calls}));
});
test('A cue can expire without making a move. Silence, calm, a learned duet or an unavailable partner take priority',()=>{
 const q=start(0),{ui,d,prompt}=lesson(q);
 for(let j=1;j<=302;j++)C.crewSeriesStep(q,orders(0,j));
 const before=JSON.stringify(q);
 assert.equal(C.crewTandemReady(q).role,4);
 d.book.cues=false;ui.cue(d,q);assert(!d.overlay.lesson);
 d.book.cues=true;d.book.cinema=false;ui.cue(d,q);assert.equal(ui.tempo(d,q,false),1);
 d.book.cinema=true;assert(ui.tempo(d,q,false)<.35);assert.equal(ui.tempo(d,q,true),1);
 const beforePause=ui.tempo(d,q,false,.168);
 d.part='rest';d.age+=4.6;
 assert.equal(ui.tempo(d,q,false,4.6),1);
 d.part='play';assert.equal(ui.tempo(d,q,false),beforePause);
 assert.equal(ui.tempo(d,q,false,.48),1);
 d.overlay.priority=7;d.overlay.end=8;d.overlay.last='Enemy attack';
 ui.cue(d,q);assert(!prompt.classList.has('crSignNow'));
 for(const [o,k] of [[q,'tagCool'],[q,'duetMask'],[q.carbon.ledger,'won'],[q.reserve[0],'entry'],
    [q.reserve[0],'stay'],[q.reserve[0],'action'],[q,'foldTrial'],[q,'plane'],[q.carbon,'dialog']]){
    const had=k in o,prior=o[k];o[k]=1;assert.equal(C.crewTandemReady(q),undefined,k);
    if(had)o[k]=prior;else delete o[k];
 }
 assert.equal(JSON.stringify(q),before);
});
test('A ranged opening can be too far for Tavi. A miss never draws a joint attack',()=>{
 const q=start(1),v=stage(q);
 for(let j=1;j<359;j++){
    C.crewSeriesStep(q,{y:1,tap:j===205?K.handoff:0,held:j>161?K.cut:0});
    if(j===204){assert(q.assist);assert(!C.crewTandemReady(q));}
    if(j>204){draw(v,q,.47);assert(!v.pair?.hit);}
 }
 assert.equal(q.stats.duets,0);assert.equal(q.stats.handoffs,1);
 C.crewCloseStage(v);
});

test('Both directions of every pair keep live strikes exact and separate after contact, including late calls',t=>{
 let frames=0,stacked=0,shapes=0,compare=0,travel=0;
 for(let i=0;i<8;i++)for(const delay of [0,28]){
    const q=start(i),control=start(i),v=stage(q);
    let seen=0,go=0,pulse=0,open=false;
    for(let j=1;j<702;j++){
       const ok=C.crewTandemReady(q);
       if(!seen&&ok)seen=j;
       const tap=!go&&seen&&ok&&j-seen>=delay?K.handoff:0;
       if(tap)go=j;
       C.crewSeriesStep(q,orders(i,j,tap));C.crewSeriesStep(control,orders(i,j,tap));
       if(!go)continue;
       if(j-go>163)break;
       draw(v,q,j%3?.46:16/9);
       if(j%26===1){
          assert.equal(JSON.stringify(q),JSON.stringify(control));
          compare++;
       }
       frames++;
       const pair=v.pair,a=q.roster[i],h=C.crewLead(q);
       const active=a.action&&C.crewFormOf(a).strikes.some(e=>a.action.age<=(e.end??e.at));
       if(active){
          assert(!pair);
          const old=v.reserve[i%4];
          if(old?.mesh.visible&&old.role===i){
             assert(old.mesh.position.distanceTo(C.crewV(a.x,a.y,a.z))<1e-9);
             stacked++;
          }
       }
       for(const batch of [v.fx.paint,v.fx.add]){
          assert(!batch.dropped);
          if(j%13===0){
             for(const name of ['position','dye','printUV']){
                const attr=batch.g.attributes[name];
                for(let n=0;n<attr.itemSize*batch.at;n++)if(!Number.isFinite(attr.array[n]))assert.fail(name+' '+n);
             }
          }
       }
       if(!pair)continue;
       const p=pair.p;
       assert.equal(p.role,i);assert.notEqual(p.role,h.role);
       assert(!v.outingActors.some(o=>o.p.slot===p.slot));
       assert(!S.blocks(p.x,p.y+.567,p.z,p.r*.729)&&!S.blocks(p.x,p.y+p.height-.371,p.z,p.r*.751));
       if(pair.hit?.pulse){
          shapes|=1<<pair.hit.slot;
          if(!pulse)pulse=C.crewGap(p,h);
          if(pair.hit.age<=27&&C.crewGap(h,p)>1.116)open=true;
          if(C.crewGap(p,a)>.89)travel++;
       }
    }
    assert(pulse>.721&&open);
    assert.equal(q.stats.duets,1);
    assert.equal(JSON.stringify(q),JSON.stringify(control));
    C.crewCloseStage(v);
 }
 assert.equal(shapes,15);
 assert(stacked>50&&travel>100);
 t.diagnostic(JSON.stringify({frames,compare,stacked,travel}));
});
test('No step can cross a low doorway or a solid wall',()=>{
 const q=start(0),a=q.roster[0],b=q.roster[4],u={heading:0,origin:{x:a.x,z:a.z},dx:0,dz:0};
 assert(C.crewTandemSpot(q,a,b,u));
 for(const patch of [{roof:()=>.81},{blocks:()=>true},{floor:()=>a.y+3.291}]){
    q.field.paper={...S,...patch};
    assert.equal(C.crewTandemSpot(q,a,b,u),null);
 }
});

test('The counterstep works at every patrol in both directions on three difficulties, including running back through the exit',t=>{
 let runs=0,frames=0,folds=0;
 for(const level of [0,1,2])for(const [index,place] of C.CREW_CARBON.entries())for(let i=0;i<8;i++){
    const x=place[1],z=place[2]+9;
    const book=C.crewReadRecord({level,hand:i>=4?15:0});
    const ledger=W.readCarbonLedger({visited:true,lead:i%4,won:index===13?31:0});
    const q=C.crewCarbonBegin(S,book,ledger,{x,y:S.bed(x,z),z,yaw:0},{quiet:true});
    const fx={};
    let last=null;
    for(let j=0;j<1200;j++){
       if(q.carbon.dialog||q.outcome)break;
       const h=C.crewLead(q),b=q.reserve[q.front],now=q.t;
       const next=q.carbon.threat&&!q.tagCool&&q.assist&&h.ground&&!b.stay&&!b.entry&&b.hp>0;
       const tap=next&&j%(1+i+level)===0?K.handoff:0;
       C.crewSeriesStep(q,{y:j<152?1:0,held:j>74?K.cut:0,tap});
       if(now!==q.t)C.crewTandemMark(fx,q);
       const u=C.crewTandemPose(fx,q,false);
       if(!u)continue;
       const {p,hit}=u,lead=C.crewLead(q);
       frames++;
       assert.notEqual(p.role,lead.role);
       assert(Number.isFinite(p.x+p.y+p.z+p.yaw));
       if(fx.pair.step){
          assert(!S.blocks(p.x,p.y+.477,p.z,p.r*.776)&&!S.blocks(p.x,p.y+p.height-.234,p.z,p.r*.738));
          const y=S.floor(p.x,p.z,p.y+.127);
          assert(y<=p.y+.107&&p.y-y<=.431&&p.y>=S.water(p.x,p.z)-.226);
          if(last?.id===fx.pair)assert(C.crewGap(last.p,p)<.471);
       }
       if(hit&&hit.age>=11&&hit.age<29&&p.fade>.633&&q.t-fx.pair.start>=12)assert(C.crewGap(p,lead)>=.85);
       if(fx.pair.leave){
          folds++;
          if(last?.id===fx.pair)assert(fx.pair.opacity<=last.opacity);
       }
       last={id:fx.pair,p,opacity:fx.pair.opacity??1};
    }
    assert(q.stats.duets>0,[level,index,i].join('/'));
    runs++;
 }
 t.diagnostic(JSON.stringify({runs,frames,folds}));
 assert(frames>120000&&folds>100);
});
