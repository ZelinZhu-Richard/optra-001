import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';
import {rigBoot} from './crew-riglib.mjs';
const read=f=>fs.readFileSync(new URL('../src/'+f+'.js',import.meta.url),'utf8');
const MAIL=boot().MAIL;
const hero=read('61_horizon');
const source=[
 `const {MAIL}=terrain,scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(58,1.7,.1,1000);
  const hillRig={worn:true,j:{pack:new THREE.Group()}},TK={root:new THREE.Group(),j:{bag:new THREE.Group()}};
  const STAT={found:[],delivered:[]},trip={focus:'lamp'},wingGlass={active:false},passage=false;
  let mode='play',clock=0,liveT=12;
  const canUseGifts=()=>true,isHeronZone=()=>false,mailFor=id=>MAIL.find(m=>m.id===id),LETTERS=MAIL;
  const paper=()=>LAMB({}),beamTex=null,innerHeight=694;
  scene.add(TK.root);TK.root.add(hillRig.j.pack,TK.j.bag);
  hillRig.j.pack.scale.set(1.096,1.09,1.071);
  function draw(second,view='play'){
     clock=second;mode=view;pocketDraw();
     scene.updateMatrixWorld(true);
     return saddleMail;
  }`,
 hero.slice(hero.indexOf('function model('),hero.indexOf('function roundTexture(')),
 hero.slice(hero.indexOf('function gleam('),hero.indexOf('function contact(')),
 ...['61_seals','61_postage','74_satchel'].map(read)
].join('\n');
const game=()=>rigBoot({terrain:{MAIL},source,exports:['pocketList','pocketBand','pocketLift','pocketEnd','camera','hillRig','TK','draw','trip','STAT','closeEnvelope','wingGlass']});

test('each live arrangement has one front and a distinct pin for every other undelivered address',()=>{
 const Q=game(),letters=MAIL.map(m=>m.id);
 const seen=new Set();
 for(let set=0;set<729;set++){
    const state=i=>Math.floor(set/(3**i))%3;
    const found=Object.freeze(letters.filter((_,i)=>state(i)>0));
    const sent=Object.freeze(letters.filter((_,i)=>state(i)===2));
    for(const id of ['lamp',...letters]){
       const result=Q.pocketList(MAIL,found,sent,id);
       const bag=found.filter(a=>!sent.includes(a));
       if(!bag.length){assert.equal(result,null);continue;}
       const front=bag.includes(id)?id:bag.at(-1);
       assert.equal(letters[result.front],front);
       assert.equal(result.rest&(1<<result.front),0);
       assert.deepEqual(letters.filter((_,i)=>result.rest>>i&1),bag.filter(a=>a!==front));
       if(!seen.has(result.rest)){
          const v=Q.pocketBand(result.rest);seen.add(result.rest);
          assert.ok(v.p.length>0&&v.p.every(Number.isFinite));
       }
    }
 }
 assert.equal(seen.size,63);
});
test('the same folded letter lands on either moving coat without a jump when the parent changes',()=>{
 const Q=game(),{camera,TK,STAT,trip,hillRig,THREE,pocketEnd}=Q;
 for(const modern of [true,false])for(const ratio of [.419,.746,1,1.69,2.4]){
    hillRig.worn=modern;
    camera.aspect=ratio;camera.position.set(.34,1.26,6.31);camera.lookAt(0,1,0);
    camera.updateProjectionMatrix();
    const m=MAIL[modern?3:0];
    STAT.found=[m.id,'spindle'];trip.focus=m.id;Q.draw(0);
    Q.pocketLift({id:m.id,x:-.9,y:.579,z:-.2});
    for(let tick=0;tick<130;tick++){
       TK.root.position.set(tick/26,.72,0);
       TK.root.rotation.set(.04,tick*.022,.05);
       camera.position.x=TK.root.position.x;
       const v=Q.draw(tick/120);
       assert.ok(v.letter.matrixWorld.elements.every(Number.isFinite));
       assert.ok(v.letter.visible&&v.clip.visible);
       if(tick===60){
          const here=v.letter.getWorldPosition(new THREE.Vector3()).project(camera);
          assert.ok(here.z<1&&here.z>-1&&Math.abs(here.x)<.66&&Math.abs(here.y)<.5);
       }
    }
    const v=Q.draw(pocketEnd-1e-7);
    const center=v.letter.getWorldPosition(new THREE.Vector3());
    assert.notEqual(v.letter.parent,v.clip);
    Q.draw(pocketEnd);
    assert.equal(v.clip.parent,modern?hillRig.j.pack:TK.j.bag);
    assert.equal(v.letter.parent,v.clip);
    assert.ok(center.distanceTo(v.letter.getWorldPosition(new THREE.Vector3()))<1e-6);
 }
});
test('photo and pause keep the bag, a delivery removes its seal, and playback cannot wear it',()=>{
 const Q=game(),{STAT,trip}=Q;
 STAT.found=MAIL.map(m=>m.id);trip.focus=STAT.found[2];
 const v=Q.draw(1);
 let disposed=false;
 v.band.geometry.addEventListener('dispose',()=>{disposed=true;});
 assert.equal(v.letter.geometry,Q.closeEnvelope(2).geometry);
 for(const mode of ['pause','photo','play'])assert.ok(Q.draw(1,mode).letter.visible);
 for(const mode of ['title','postcard','ticket','delivery','firstLight','dispatch','duel','cinema']){
    Q.draw(1,mode);assert.ok(!v.letter.visible&&!v.clip.visible);
 }
 assert.equal(disposed,false);
 Q.wingGlass.active=true;Q.draw(1);assert.ok(!v.letter.visible);Q.wingGlass.active=false;
 STAT.delivered=[trip.focus];Q.draw(2);
 assert.equal(disposed,true);
 assert.equal(v.letter.geometry,Q.closeEnvelope(5).geometry);
 STAT.delivered=[...STAT.found];Q.draw(3);
 assert.ok(!v.letter.visible&&!v.clip.visible);
});

test('a moving address clears the hat and leaves a place for the action on a short or tall screen',()=>{
 const layout=new Function(read('00_util')+'\n'+read('81_letter_pin')+'\nreturn pinHeight')();
 for(const [w,h] of [[280,576],[320,568],[568,320],[619,368],[340,412],[390,824],[1200,720],[1400,880]]){
    for(const touch of [false,true])for(const body of [.41,.47,.59,.78]){
       const hat=body*h;
       for(let y=-h;y<2*h;y+=7){
          const line=layout(w/2,y,h,w/2,hat,touch);
          assert.ok(line-23>50&&line+8<hat,JSON.stringify({h,y,line,hat}));
          assert.ok(line+8<h*.71);
          assert.ok(Number.isFinite(layout(w/2,y,h,Infinity,NaN,touch)));
       }
    }
 }
});
test('the same print follows the letter to the doorstep without replacing other kinds of markers',()=>{
 const arrow={setAttribute(k,v){this[k]=v},removeAttribute(k){delete this[k]}};
 const el={dataset:{},style:{setProperty(k,v){this[k]=v},removeProperty(k){delete this[k]}}};
 const bag=new Set();
 const set=new Function('arrow','inBag',read('61_seals')+'\n'+read('81_letter_pin')+
    '\nconst sealColor=m=>m.color;return addressPin;')(arrow,id=>bag.has(id));
 for(const m of MAIL){
    set(el,m);
    const drawing=arrow.innerHTML;
    assert.ok(drawing.includes('polygon'));
    assert.equal(el.dataset.letter,m.id);
    assert.equal(el.style['--wax'],m.color);
    bag.add(m.id);set(el,m);
    assert.equal(arrow.innerHTML,drawing);
    assert.equal(el.dataset.letter,m.id+'-home');
    assert.equal(arrow['aria-label'],m.seal+' delivery');
    set(el,null);
    assert.deepEqual(el.dataset,{});
    assert.ok(!('--wax' in el.style)&&!('aria-label' in arrow));
 }
});
