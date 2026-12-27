/* Tests for the close models, sky and adaptive score. No renderer or
   audio device required. The music bench logs events at the real mixer
   boundary and leaves scheduling and note selection to the game. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';

const read=key=>fs.readFileSync(new URL('../src/'+key+'.js',import.meta.url),'utf8');
const world=boot('2026-12-27'),{THREE}=rigBoot();
const makePost=new Function('THREE','MAIL','LETTERS',[
 read('00_util'),
 read('12_solids').slice(read('12_solids').indexOf('function earClip(')),
 read('61_seals').split('function stampWax')[0],
 'const mailFor=id=>MAIL.find(m=>m.id===id),LAMB=()=>({userData:{}}),inject=()=>{},mode="dispatch";',
 read('61_postage'),
 'return {dies,pressEnvelope,closeEnvelope,showEnvelope};'
].join('\n'))(THREE,world.MAIL,world.LETTERS);

test('six sealed letters have intact foil, hinges and conservative bounds',()=>{
 const {dies,closeEnvelope}=makePost;
 assert.deepEqual(Object.keys(dies).sort(),world.MAIL.map(m=>m.seal).sort());
 for(let k=0;k<6;k++){
    const g=closeEnvelope(k).geometry;
    const {position:p,color,normal,foil}=g.attributes;
    assert.ok(p.count>2000&&p.count<12000);
    assert.equal(p.count%3,0);
    for(const a of [p,color,normal,foil]){
       assert.equal(a.count,p.count);
       assert.ok(a.array.every(Number.isFinite));
    }
    assert.ok(foil.array.every(v=>v>=0&&v<=1)&&foil.array.some(v=>v===1));
    const cuts=[-.296,-.152,.152,.296];
    const found=new Set();
    for(let i=0;i<p.count;i+=3){
       const x=[p.getX(i),p.getX(i+1),p.getX(i+2)];
       for(const s of cuts){
          assert.ok(!(Math.min(...x)<s-1e-6&&Math.max(...x)>s+1e-6),'printed triangle crosses a hinge');
          if(x.filter(v=>Math.abs(s-v)<1e-6).length===2)found.add(s);
       }
       for(let j=i;j<i+3;j++){
          const x=Math.abs(p.getX(j)),y=p.getY(j),z=Math.abs(p.getZ(j));
          assert.ok(Math.hypot(x,y,z+Math.max(0,x-.152)*.375)<g.boundingSphere.radius);
          if(p.getZ(j)>.032)assert.ok(x<.152,'wax must stay on the rigid panel');
       }
    }
    assert.equal(found.size,4);
 }
});

test('each close stamp is shared and the small pickup returns after the cut',()=>{
 const {showEnvelope,closeEnvelope}=makePost;
 const proxy={geometry:{},material:{}},m={...proxy};
 for(let i=0;i<6;i++){
    showEnvelope(m,i,1.73,true);
    const a=closeEnvelope(i);
    assert.ok(a.geometry===m.geometry&&a.mat===m.material);
    assert.ok(a.clock.value>0);
    assert.ok(i===5?a.fire.value>.2:a.fire.value===.14);
    showEnvelope(m,i,0,false);
    assert.ok(m.geometry===proxy.geometry&&m.material===proxy.material);
 }
});

const makeSky=()=>{
 const R={extensions:{has:()=>true},getRenderTarget:()=>R.active,setRenderTarget:rt=>R.active=rt,
    active:null,render:()=>{R.draws++;},draws:0,info:{render:{calls:41,triangles:3200}}};
 const settings={far:1,ratio:1,preferred:'auto',small:false};
 const canvas={width:1340,height:760};
 const plate={main:{},fit:()=>{},finish:()=>{R.active=null;},disposed:0,dispose:()=>{plate.disposed++;}};
 const source=read('63_daybreak')+`
 const scene={},camera={},trip={firstPost:false};
 let mode='play';
 daybreakPlate=()=>plate;
 return {level:daybreakLevel,draw:throughDaybreak,cost:()=>dawnCost,view:x=>mode=x,trip};
 `;
 return {...new Function('renderer','canvas','Q','plate','console',source)(R,canvas,settings,plate,{warn(){}}),R,canvas,settings,plate};
};

test('the light pass respects device limits, uses one island and never overwrites a nested render',()=>{
 const {level,draw,cost,view,trip,R,settings:q,plate}=makeSky();
 const preset=(p={},w=1600,h=900,m='play')=>level({...q,...p},w,h,m);
 assert.equal(preset(),2);assert.equal(preset({far:.84}),1);
 for(const key of ['photo','title','course','dispatch'])assert.equal(preset({},2048,1590,key),1);
 for(const key of ['company','minute','cinema','postcard'])assert.equal(preset({},1200,825,key),0);
 for(const v of [{small:true},{far:.71},{preferred:'speed'},{ratio:.78}])assert.equal(preset(v),0);
 assert.equal(preset({small:true,preferred:'detail'}),2);
 assert.equal(preset({small:true,preferred:'detail'},2000,1400),0);
 assert.equal(preset({preferred:'detail'},3870,2140),0);
 R.active={};assert.equal(draw(),false);assert.ok(R.active);
 R.active=null;R.extensions.has=()=>false;
 assert.equal(draw(),false);assert.equal(R.draws,0);
 R.extensions.has=()=>true;
 view('postcard');assert.equal(draw(),false);
 trip.firstPost=true;assert.equal(draw(),true);
 assert.equal(R.draws,1);
 assert.deepEqual(cost(),{level:2,calls:47,tris:3212});
 q.preferred='speed';assert.equal(draw(),false);
 assert.equal(cost(),null);assert.equal(plate.disposed,1);
 draw();assert.equal(plate.disposed,1);
});

test('if the sky pass fails, release all targets and keep direct rendering for the session',()=>{
 const {draw,cost,R,plate}=makeSky();
 plate.finish=()=>{throw Error('test a lost device');};
 assert.equal(draw(),false);
 assert.equal(R.active,null);assert.equal(plate.disposed,1);assert.equal(cost(),null);
 assert.equal(draw(),false);assert.equal(R.draws,1);assert.equal(cost(),null);
});

function mix(){
 const notes=[],fades=[],bed=[];
 const fake={state:'running',currentTime:1.22,createGain:()=>({
    gain:{setTargetAtTime:(v,t,k)=>fades.push({v,t,k})},connect:()=>{}
 })};
 const src=[read('00_util'),read('70_audio').split('\n').find(s=>s.startsWith('const tuneLine =')),
 `let OUT=1,WET=2,tuneT=0,muted=false;
 const P={state:'glide',vy:4,y:13,x:0,z:0},trip={thermal:2,trial:-1},GRATE={y:10},classIsland=()=>true;
 const paperVoice=(...args)=>notes.push(args),noise=()=>{},tone=()=>{},sfx=()=>{},scaleFor=()=>x=>x;
 const setLoop=(...args)=>bed.push(args);`,read('71_hill_score'),
 `return {P,trip,hillPhrase,hillSong,hillDownbeat,beginHillScore,hillVoices,hillQuiet,liftBars,
    hillAscent,classChime,master:()=>OUT===1&&WET===2,mute:m=>muted=m};`
 ].join('\n');
 return {...new Function('WX','AC','notes','fades','bed',src)(world.WX,fake,notes,fades,bed),notes,fades,bed,fake};
}

test('the morning score varies by day while its accents stay on the same frames',()=>{
 const {hillPhrase}=mix(),dates=new Set();
 const bench=hillPhrase(world.WX);
 for(let i=0;i<365;i++){
    const day=new Date(Date.UTC(2026,11,25+i)).toISOString().slice(0,10);
    const wx=world.makeWeather(day),score=hillPhrase(wx);
    assert.deepEqual(score,hillPhrase(world.makeWeather(day)));
    assert.deepEqual(score.map(v=>v.time),bench.map(v=>v.time));
    const voices=new Set();
    for(const n of score){
       assert.ok(Object.values(n).every(Number.isFinite));
       assert.ok(n.time>0&&n.time<9.017&&n.len>0&&n.len<4&&n.gain>0&&n.gain<.16&&Math.abs(n.side)<1);
       voices.add(n.v);
    }
    assert.equal(voices.size,6);
    dates.add(score.map(n=>n.d).join('/'));
 }
 assert.ok(dates.size>300);
});

test('tempo survives frame rate changes, a skip fades both buses, no late note bursts',()=>{
 for(const rate of [15,24,30,60,90,120,144]){
    const m=mix();
    m.beginHillScore();
    for(let i=0;i<rate*9;i++)m.hillDownbeat(i/rate);
    const list=m.hillSong.score;
    assert.deepEqual(m.notes.map(n=>n.slice(0,2)),list.map(n=>[n.v,n.d]));
    assert.ok(m.master()&&m.bed.length>=2);
    assert.throws(()=>m.hillVoices(()=>{throw Error('test a failed voice');}));
    assert.ok(m.master());
    m.hillQuiet();m.hillQuiet();assert.equal(m.fades.length,2);
    assert.ok(m.fades.every(q=>q.v<.001&&q.t===m.fake.currentTime&&q.k<.1));
    m.notes.length=0;m.beginHillScore();m.hillDownbeat(5.8);
    assert.equal(m.notes.length,1);
    m.mute(true);m.hillDownbeat(6.685);m.mute(false);m.hillDownbeat(6.89);
    assert.equal(m.notes.length,1);
 }
});

test('the climb plays once per height and an off-centre seal sounds on the corresponding side',()=>{
 const m=mix(),{hillAscent,P,trip,notes}=m;
 trip.trial=0;hillAscent(.125);
 assert.equal(notes.length,0);
 trip.trial=-1;
 for(const h of m.liftBars){
    const before=notes.length;
    P.y=h+10.01;hillAscent(.3);assert.ok(notes.length>before);
    const after=notes.length;
    P.y-=.5;hillAscent(.4);P.y+=.5;hillAscent(.5);
    assert.equal(notes.length,after);
 }
 P.state='ground';hillAscent(.5);
 assert.equal(m.hillSong.ascend,-1);
 P.state='glide';P.vy=-3;P.y=18;
 const start=notes.length;
 hillAscent(.2);assert.equal(notes.length,start);
 for(const x of [-3,0,5]){
    P.x=x;notes.length=0;m.classChime({hit:5,next:1,gates:[{x:0,z:0,nx:0,nz:1,r:4}]});
    assert.equal(notes.length,8);
    assert.ok(Math.sign(notes[0][5])===-Math.sign(x));
    assert.ok(Math.abs(notes[0][5])<=.77);
    assert.ok(m.master());
 }
});
