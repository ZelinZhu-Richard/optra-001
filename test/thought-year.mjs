/* Start with a completed letter, stand by the beach grate, fly, turn
   back twice, then save and reload. No changes to position or inventory. */
import assert from 'node:assert/strict';
import {boot} from './core.mjs';
import {yesterdayWalkthrough as solve} from './yesterday-walk.mjs';
const w=boot(),{P,IN,thought:t}=w;
for(let i=0;i<9;i++)w.yesterdayCommit(w.journal.yesterday,solve(w,i).r);
const book=structuredClone(w.journal.yesterday);
const total=Number(process.argv[2])||365;
let holds=0,met=0,resumed=0,maxHeight=0,minHeight=Infinity,steps=0,flight=0;
function go(n){
 for(let i=0;i<n;i++){
    w.step();steps++;
    assert.ok(Number.isFinite(P.x+P.y+P.z+P.vx+P.vy+P.vz+P.stam));
    if(P.state==='glide')flight++;
 }
}
function turn(hz,delay){
 const time=w.clock;
 assert.ok(w.thoughtStart());
 for(let n=0;n<hz*delay;n++)w.thoughtWind(Math.min(1/hz,delay-n/hz));
 const tick=w.rewindTicks(delay,.27,1.92,.911,1.912);
 assert.equal(t.cursor,Math.min(t.count-1,tick));
 assert.equal(t.cursor,w.thoughtCheck());
 const a=w.thoughtPose({},w.thoughtCell(t.cursor));
 assert.ok(w.thoughtChoose());
 assert.equal(w.clock,time);assert.deepEqual(w.thoughtPose({}),a);
 assert.equal(P.matches,2);
 assert.equal(w.STAT.struck,1);
 holds++;
}
const newDay=day=>{
 w.resetRun();w.freshJournal();w.setWX(w.makeWeather(day));
 w.journal.yesterday=w.yesterdayBook(book);IN.pitch=.125;
};
for(let d=0;d<total;d++){
 const day=new Date(Date.UTC(2026,11,25+d)).toISOString().slice(0,10);
 const hz=[24,30,48,60,90,120,144,165,240][d%9];
 newDay(day);
 IN.x=1;go(792);
 assert.ok(w.thoughtStart());w.thoughtWind(4.1);
 assert.equal(t.cursor,720);assert.ok(w.thoughtChoose());
 IN.x=0;go(94);
 assert.equal(t.echo.apart,true);
 IN.x=1;IN.sprint=true;go(165);
 assert.ok(t.echo.met);met++;
 newDay(day);go(240);IN.use=1;go(276);
 IN.jump=1;go(36);IN.jump=1;go(372);IN.y=1;go(433);
 assert.equal(P.state,'glide',day);
 minHeight=Math.min(minHeight,P.y);maxHeight=Math.max(maxHeight,P.y);
 turn(hz,2.32);assert.equal(P.state,'glide',day);
 IN.y=1;IN.x=d%2?-.72:.72;go(229);
 assert.ok(t.echo?.apart,day);assert.equal(t.echo.met,false);
 assert.equal(w.STAT.falls,0);
 turn(hz,1.72);assert.equal(P.state,'glide');
 IN.x=0;IN.y=1;go(146);
 assert.equal(w.STAT.falls,0);assert.ok(P.y>21,day);
 assert.ok(t.echo);
 const s=w.unpackJourney(w.packJourney(w.snapshot()));
 assert.ok(w.loadRecord(s));assert.ok(w.knowsThought());
 assert.equal(t.count,0);assert.equal(t.echo,null);
 go(61);assert.ok(w.thoughtReady());resumed++;
 if((d+1)%60===0)console.log('Island rewind',day,holds,'air branches,',met,'reunions,',resumed,'reloads');
}
console.log(JSON.stringify({forecasts:total,holds,met,resumed,maxHeight,minHeight,steps,gliding:flight}));
