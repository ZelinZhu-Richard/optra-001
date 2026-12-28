// One continuous trip from the dial. With --reload the rider pauses
// mid-lean, mid-stroke, mid-delivery and at the actual garden door.
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {boot} from './core.mjs';
import {advance,use} from './high-mail-route.mjs';
import {openNight,playNight} from './mora-route.mjs';

export function walkTo(w,p,r=.48){
 const {IN,P}=w;
 for(let t=0;t<1752;t++){
    const d=Math.hypot(P.x-p.x,P.z-p.z);
    IN.x=0;IN.y=d<r?0:Math.min(1,d*1.581);
    if(d<r){
       advance(w,25);
       return;
    }
    IN.cam=Math.atan2(P.x-p.x,P.z-p.z);
    w.step();
 }
 assert.fail('Unable to reach '+JSON.stringify([p,P.x,P.y,P.z,P.state]));
}
export function takeInvite(w,opts={}){
 openNight(w,opts);
 playNight(w,opts);
 const {IN}=w;
 IN.sunbow=IN.x=IN.y=0;advance(w,117);
 for(const line of w.moraEnding){
    use(w);assert.deepEqual(w.highRead(),line);
 }
 use(w);
 assert.ok(w.supperOpen());
 walkTo(w,w.highPost);
 assert.equal(w.highChoice(),'Ride');
}
export function rideKeys(w,opt={}){
 const {IN,trip}=w,r=trip.high.ride,star=w.nightNext(r);
 IN.x=IN.y=IN.jump=IN.grab=IN.sunbow=0;
 if(!opt.passive&&w.nightAim(r)&&!r.shot)IN.sunbow=+(!r.held||r.bow<(opt.drawPost||77)/120);
 if(!opt.passive&&star){
    const d=w.nightStarSide(r,star)-r.lane-.083*r.turn;
    IN.x=Math.abs(d)<.076?0:Math.min(1,Math.max(-1,d*.86));
    const k=w.nightUntil(r,star);
    if(star.high&&k<=91&&k>71)IN.jump=1;
 }
}
export function saveHouse(w){
 const s=w.unpackJourney(w.packJourney(w.snapshot()));
 assert.ok(s?.flight?.high,'missing page '+JSON.stringify(w.trip.high));
 assert.equal(w.loadRecord(s),true);
 assert.ok(w.trip.high,'page could not reopen '+JSON.stringify(s.flight.high));
}
export function rideAcross(w,opt={}){
 const back=w.highFeet()===w.supper;
 assert.equal(w.highChoice(),'Ride');
 use(w);
 assert.equal(w.nightFlying()?.back,back);
 const {P,trip,IN}=w;
 const stride=opt.frames||4;
 let n=0,peak=0,r;
 while(w.nightFlying()){
    r=trip.high.ride;
    if(opt.pause&&r.tick%opt.pause<stride){
       saveHouse(w);n++;
       assert.deepEqual(trip.high.ride,{...r,...w.nightString()});
    }
    rideKeys(w,opt);advance(w,stride);
    peak=Math.max(peak,Math.hypot(P.vx,P.vy,P.vz));
    assert.ok(peak<72);
    assert.ok(P.y>40&&P.y<179);
 }
 IN.sunbow=IN.x=IN.y=IN.jump=0;advance(w,54);
 assert.equal(P.state,'ground');
 assert.equal(w.highFeet(),back?w.highPost:w.supper);
 if(!opt.passive){
    assert.equal(r.caught,127);
    if(back&&w.supperBook().home)assert.equal(r.sent,15);
 }
 return {peak,n,bright:r.perfect,r};
}
export function knock(w,opts={}){
 walkTo(w,w.supperDoor,.914);
 for(let i=0;i<3;i++){
    assert.equal(w.highChoice(),'Knock');use(w);
    assert.ok(!w.supperBook().open);
    advance(w,39);
    if(opts.pause)saveHouse(w);
 }
 advance(w,101);
 assert.equal(w.supperBook().open,true);
}
export function dinner(w,opts={}){
 walkTo(w,w.supperSeat);
 const stars=w.highChoice()==='Stars';
 assert.equal(w.highChoice(),stars?'Stars':'Sit');
 for(const line of stars?w.supperSecret:w.supperWords){
    use(w);assert.deepEqual(w.highRead(),line);
    if(opts.pause)saveHouse(w);
 }
 use(w);
 assert.equal(w.supperBook().home,true);
 assert.equal(w.trip.high.film,2);
 if(opts.pause)saveHouse(w);
 advance(w,217);use(w);
 assert.equal(w.trip.high.film,0);
}
export function home(w,opts={}){
 takeInvite(w,opts);
 const out=rideAcross(w,opts);
 knock(w,opts);dinner(w,opts);
 if(w.supperGold())dinner(w,opts);
 walkTo(w,w.supper);
 const back=rideAcross(w,opts);
 return {out,back};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const w=boot(),n=+(process.argv[2]||1);
 let reloads=0,stars=0,peak=0,doors=0,replies=0;
 for(let i=0;i<n;i++){
    const day=new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10);
    const print=i%9===7;
    const opt={day,print,time:i*429.21%3611,frames:[1,2,4,8,12][i%5],skip:i%4===0,
       beat:i%3!==1,pause:!print&&process.argv.includes('--reload')?321:0};
    try{
       const {out,back}=home(w,opt);
       for(const a of [out,back]){
          reloads+=a.n;stars+=a.bright.toString(2).split('1').length-1;
          peak=Math.max(peak,a.peak);
       }
       doors+=+w.supperBook().home;replies+=back.r.sent.toString(2).split('1').length-1;
    }catch(e){console.error(day);throw e;}
 }
 console.log({n,doors,stars,peak,reloads,replies});
}
