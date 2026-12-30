import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {boot} from './core.mjs';
const read=file=>fs.readFileSync(new URL('../src/'+file+'.js',import.meta.url),'utf8');
const w=boot(),{P,IN,trip,caravan:r}=w;
const flight=read('65_first_class'),turn=read('81_lantern_shift');
const ui=new Function('w',`
 ${read('00_util')}
 ${read('88_handling')}
 const {P,IN,trip,caravan,lineAllowed,lineWaiting,lineLength,lineCars,lineSpot,lineBed,lineDistance,lineFloor,lineNear,
     readWeather,airAt,lineCurrent,lineDeck,liftAtFlyleaf,glideVelocity,classBearing,classDistance,classScore,classAvailable,isAdventure}=w;
 const CAM={idle:11,pitch:-.15},classCount=5;
 let clock=0,mode='play',CALM=false,dragLook=true,touchUI=false,padUI=false,journal,whistles=0,grip='';
 const touchHints=()=>touchUI,wantsAim=()=>false,show=()=>{},setText=(_,s)=>grip=s,airWhistle=()=>whistles++,hillVoices=fn=>fn();
 const distanceTo=(p,b)=>Math.hypot(p.x-b.x,p.y-b.y,p.z-b.z),wingmateOf=()=>null;
 ${flight.slice(flight.indexOf('const classCompass'),flight.indexOf('onFirstClass='))}
 ${turn.slice(turn.indexOf('function turnForTrain('),turn.indexOf("$('lineTurn').onclick"))}
 ${read('65_lantern_transfer')}
 ${read('81_transfer')}
 return {move:shoulderTurn,state:transferView,cam:CAM,read:transferRead,
    look:transferLook,face:turnForTrain,ask:transferOffer,roof:transferRoof,hint:transferHint,
    sound:()=>whistles,setMode:m=>{mode=m;},button:()=>grip,
    reset(follow,touch,pad,calm){
       CAM.idle=11;CAM.bearing=null;CAM.yaw=0;mode='play';journal=w.journal;
       touchUI=touch;padUI=pad;dragLook=follow;CALM=calm;whistles=0;grip='';
       Object.assign(transferView,{show:null,walk:null,look:null,q:null});
    },
    frame(yaw,active){
       CAM.yaw=yaw;clock=w.clock;
       const s=transferView;
       s.show=s.walk=s.look=null;
       const q=trip.classRun,sign=firstClassPrompt(q);
       if(!active)return {sector:classCompass.sector};
       const note=transferOffer(sign,q,true);
       const roof=transferRoof(caravan.rider?{obj:'Carriage'}:null);
       return {sector:classCompass.sector,note:roof||note};
    }
 };
`)(w);
const keys=[[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1]];
function drive(d,stick){
 let [x,y]=keys[d]||[0,0];
 if(stick&&x&&y){x*=Math.SQRT1_2;y*=Math.SQRT1_2;}
 IN.x=x;IN.y=y;
}
function start(day='2026-12-30',follow=true,touch=false,pad=false,calm=false){
 w.setWX(w.makeWeather(day));w.resetRun();w.freshJournal();
 trip.kind='adventure';trip.focus='lamp';w.onOtherWing(()=>{});
 w.journal.wick={fall:{side:1,save:2,caught:6,perfect:6}};
 ui.reset(follow,touch,pad,calm);
 Object.assign(IN,{x:0,y:0,cam:0,jump:0,use:1,sprint:0});
}
// Read the actual screen prompts 30 times per second, then supply
// ordinary stick/keyboard inputs on a slower clock. Never set a pose.
function travel({day,wait=42,follow=true,touch=false,pad=false,calm=false,active=true,ignore=false,back=false,interval=28}={}){
 start(day,follow,touch,pad,calm);
 const s=ui.state,stick=touch||pad;
 let offer=-1,action=-1,dir=-1,release=-1,stepDir=-1,open=false,sign='',hint='',selected='';
 let board=0,first=0,night=0,face=0,pivots=0,hits=0,given=0,yaw=0,tick=0,until=0,leaves=0;
 const pending=[],queue=(at,d)=>pending.push({at,d});
 w.onFirstClass((e,q)=>{if(e==='caught')hits=q.hit;if(e==='change')given++;});
 w.turnWithTrain(v=>{yaw+=v;});
 for(;tick<4500;tick++){
    if(tick===90||tick===124)IN.jump=1;
    if(tick===228)IN.y=1;
    if(tick%4===0){
       const f=ui.frame(yaw,active);
       if(f.note?.call?.includes('ticket-'))hint=f.note.call;
       if(s.show&&!s.down&&offer===-1){
          offer=tick;dir=s.dir;sign=hint;stepDir=dir;
       }
       if(!board&&action<0&&trip.classRun?.gates&&!trip.classRun.end&&tick%interval===0&&f.sector!=null)drive(f.sector,stick);
       if(!board&&!ignore&&offer>=0&&action<0&&tick>=offer+wait){
          action=tick;open=!!s.show;drive(dir,stick);IN.sprint=1;
       }
       if(action>=0&&s.show&&s.down){
          if(s.dir!==stepDir){stepDir=s.dir;queue(tick+21,stepDir);}
          if(s.ease&&release===-1)release=tick+Math.round(wait/2);
       }
       if(board&&!night&&r.rider){
          if(s.look)selected=hint;
          if(s.walk&&r.aboard>84&&!face&&back&&s.look&&P.speed<=1.8){
             ui.look();
             if(s.turned){
                face=tick;yaw=ui.cam.yaw+ui.cam.bearing.dYaw;ui.cam.bearing=null;
                until=tick+90;stepDir=-1;
             }
          }
          if(s.walk&&r.aboard>96&&tick>until&&s.heading!==stepDir){
             stepDir=s.heading;queue(tick+28,stepDir);pivots++;
          }
       }
    }
    if(!board&&release>=0&&tick>=release){drive(-1,stick);IN.sprint=0;}
    else if(!board&&pending.length&&tick>=pending[0].at)drive(pending.shift().d,stick);
    if(board){
       if(!r.rider){leaves++;break;}
       if(tick===release||tick===first+Math.min(46,Math.round(wait/2))){drive(-1,stick);IN.sprint=0;}
       if(w.lineWaiting()){IN.grab=1;IN.sprint=0;drive(-1,stick);w.step();night=!!r.duty;break;}
       if(pending.length&&tick>=pending[0].at){drive(pending.shift().d,stick);IN.sprint=1;}
    }
    IN.cam=yaw;w.step();
    if(follow&&!calm&&!pad&&!board&&!r.rider&&(tick+1)%4===0)yaw+=ui.move(IN.x,IN.y,P.speed,1/30);
    if(!board&&r.rider){board=r.rider.car+1;first=tick+1;pending.length=0;stepDir=-1;}
    if(!board&&(tick>=1800&&(action<0||P.state!=='glide')||tick>=2300))break;
 }
 return {tick,offer,dir,sign,hint,open,action,release,board,first,given,night,face,selected,pivots,hits,leaves,whistles:ui.sound()};
}

test('Only an actual roof crossing punches the ticket. All three hands can follow it to Night Shift',()=>{
 for(const opt of [
    {day:'2027-01-03',dir:1,key:'Shift + W + D'},
    {day:'2027-01-19',dir:0,key:'Shift + W'},
    {day:'2027-01-03',touch:true,dir:1,key:'Dive'},
    {follow:false,pad:true,dir:7,key:'RT'},
    {follow:false,calm:true,dir:7,key:'Shift + W + A'}
 ]){
    const x=travel({...opt,back:true});
    assert.equal(x.dir,opt.dir);assert.ok(x.sign.includes(opt.key));
    assert.equal(x.whistles,1);assert.ok(x.open&&x.action>x.offer);
    assert.ok(x.release>x.action&&Math.abs(x.first-x.release)<36);
    assert.equal(x.given,1);assert.equal(w.journal.firstClass.changes,1);
    assert.equal(w.journal.firstClass.car,x.board);
    assert.equal(x.leaves,0);assert.equal(x.night,true);
    assert.ok(x.selected.includes('Face Orra'));assert.ok(x.face>x.first);
    assert.ok(x.pivots>=1&&x.pivots<17);
    assert.equal(r.duty.expert,0);assert.equal(r.duty.stage,0);
    assert.equal(ui.roof({obj:'Mallow'}).obj,'Mallow');
 }
});
test('A late dive still leaves two boots on the roof when the courier lets go',()=>{
 for(const [day,wait] of [['2027-04-29',89],['2027-09-20',116]]){
    const x=travel({day,wait,back:true});
    assert.ok(x.open);assert.equal(x.given,1);assert.equal(x.leaves,0);
    assert.equal(x.night,true);
 }
});
test('Finishing the seal course above the carriage keeps the touchdown cue until release',()=>{
 for(const wait of [83,106]){
    const x=travel({day:'2028-04-05',touch:true,interval:44,back:true,wait});
    assert.ok(x.open&&x.release>x.action);assert.equal(x.given,1);
    assert.equal(x.leaves,0);assert.equal(x.night,true);
 }
});
test('An invitation changes no input, flight data, roof, journal or stored journey',()=>{
 for(const opt of [{day:'2027-01-03'},{day:'2027-01-19'},{follow:false,pad:true}]){
    const a=travel({...opt,active:false,ignore:true});
    const snapshot=()=>({P,IN,book:w.journal,sky:w.SKY,run:trip.classRun,roof:r.now,previous:r.last,
       skyTime:w.clock,packet:w.packJourney(w.snapshot())});
    const before=structuredClone(snapshot());
    const b=travel({...opt,ignore:true});
    assert.equal(b.hits,a.hits);
    assert.ok(b.offer>0);assert.ok(b.hits>=3);assert.equal(b.board,0);
    assert.equal(b.given,0);assert.equal(b.whistles,1);assert.equal(b.night,0);
    assert.deepEqual(snapshot(),before);
 }
});
test('Flying past the train, a replay, the wrong coast or a distant roof cannot advertise a transfer',()=>{
 const no=travel({day:'2027-01-11'});
 assert.equal(no.offer,-1);assert.equal(no.whistles,0);assert.ok(no.hits>=3);
 const left=travel({day:'2027-01-03',back:false});
 assert.equal(left.face,0);assert.equal(left.night,true);
 const n={obj:'Untouched'},q={gates:[],hit:1};
 for(const mode of ['postcard','photo','pause','company']){
    ui.setMode(mode);assert.equal(ui.ask(n,q,true),n);assert.equal(ui.roof(n),n);
 }
 ui.setMode('play');assert.equal(ui.ask(n,q,false),n);
 for(const kind of ['advance','postcard','trial']){
    trip.kind=kind;assert.equal(ui.ask(n,q,true),n);
 }
});
test('The train look is an opt-in on the stationary roof. It leaves the engine turn in place',()=>{
 const t=travel({day:'2027-01-03',back:true});assert.ok(t.face>0);
 const s=ui.state;
 assert.ok(!s.look);
 ui.cam.bearing=null;ui.look();
 assert.equal(ui.cam.bearing,null);
 assert.equal(ui.face(),true);
 const error=Math.atan2(Math.sin(ui.cam.yaw+ui.cam.bearing.dYaw-r.cam),Math.cos(ui.cam.yaw+ui.cam.bearing.dYaw-r.cam));
 assert.ok(Math.abs(error)<1e-12);
});
if(process.env.DECKLE_TRANSFER)test('The through ticket under changing winds and different reaction times',t=>{
 let pilots=0,offers=0,accepted=0,landings=0,meetings=0,falls=0,quiet=0;
 for(let i=0;i<90;i++){
    const day=new Date(Date.UTC(2026,11,30+4*i)).toISOString().slice(0,10);
    for(const follow of [true,false])for(const wait of [24,42,66,89,116]){
       const a=travel({day,wait,follow,pad:!follow,back:true});pilots++;
       if(a.offer<0){quiet++;continue;}
       offers++;if(!a.open)continue;
       accepted++;if(a.given)landings++;if(a.night)meetings++;if(a.leaves)falls++;
    }
 }
 t.diagnostic(JSON.stringify({pilots,offers,accepted,landings,meetings,falls,quiet}));
 assert.equal(pilots,900);assert.ok(quiet>=100&&accepted>160);
 assert.ok(landings>=accepted*.96&&meetings>=accepted*.93);
});
