import fs from 'node:fs';
import {rngOf} from './rng.mjs';
const files=['00_util.js','42_bestiary.js','44_duel.js','45_review.js','45_star_dive.js'];
const src=files.map(file=>fs.readFileSync(new URL('../src/'+file,import.meta.url),'utf8')).join('\n');
export const D=new Function(src+'\nreturn {duelPicture,takePicture,inkFrameAt,findFold,ARENA,GUARDIANS,DUEL_RULES,INK_MOVES,SWORD_MOVES,DUEL_DT,newDuel,orderDuel,duelStep,betweenDuelists,enemyRange,ringLength,onStripe,rayAngles,markDrops,incoming,wound,chooseMove,beginAction};')();
const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
export function control(d,kind,rand,pace=.18){
 const {input,p,b}=d;
 input.x=input.y=0;input.held='';
 const gap=distance(p,b)-d.card.radius;
 const walk=k=>{input.y=gap>k?1:0;};
 if(kind==='still')return;
 if(kind==='mash'||kind==='smash'){walk(1);input.held=kind==='mash'?'cut':'heavy';return;}
 if(kind==='pace'){input.x=.7;input.y=gap>1?1:.05;input.held='cut';return;}
 const threat=D.INK_MOVES[b.move];
 const leading=b.state==='wind',time=leading?b.duration-b.age:99;
 const expected=leading?time+({wave:distance(p,b)/threat.speed,fan:Math.max(0,gap)/threat.speed,rush:.205}[threat.shape]||0):time;
 let incoming=expected;
 for(const q of d.shots)incoming=Math.min(incoming,distance(q,p)/Math.hypot(q.dx,q.dz));
 for(const s of d.seals)if(!s.hit&&s.kind==='wave')incoming=Math.min(incoming,(distance(s,p)-s.r)/D.INK_MOVES[s.move].speed);
 const timing=kind==='trained'?.25:.26+rand()*.08;
 if((b.state==='wind'||b.state==='strike')&&['rush','beam','spokes','drops'].includes(threat.shape)){
    input.x=1;input.y=gap>5?.35:0;
 }else walk(1);
 if(p.action&&D.SWORD_MOVES[p.action].span-p.age>.145)return;
 if(incoming<=timing&&incoming>-.11&&p.iframes<.13){
   input.y=1;input.x=threat?.shape==='rush'||threat?.shape==='beam'?1:0;
   D.orderDuel(d,'roll');return;
 }
 if(b.state==='change')return;
 if(b.state==='stagger'&&gap<3.24){D.orderDuel(d,'cut');return;}
 if(incoming<.46)return;
 if(p.hp<48&&p.heals>0&&incoming>.91){D.orderDuel(d,'mend');return;}
 if(p.ink>=100&&gap<9.5){D.orderDuel(d,'gale');return;}
 if(gap<2.12){
   const big=kind==='trained'&&incoming>1.18&&b.state!=='wind'&&p.combo===0;
   D.orderDuel(d,big?'heavy':'cut');
 }
}
export function run(index,level,kind,seed=1,rate=0,cb){
 const rand=rngOf(seed),d=D.newDuel(index,level);
 const pace=rate||(kind==='trained'?.1:kind==='reader'?.242:.165);
 let next=0,peak=0,used=[],states=[],last;
 for(let i=0;i<120*300&&!d.outcome;i++){
   if(i>=next){control(d,kind,rand,pace);next=i+Math.round(120*pace*(.72+.58*rand()));}
   D.duelStep(d);
   peak=Math.max(peak,d.record.perfect);
   if(d.b.state==='wind'&&last!=='wind')used.push(d.b.move);
   if(last!==d.b.state)states.push(d.b.state);
   last=d.b.state;if(cb)cb(d);
 }
 return {d,used,states};
}
if(process.argv[1]?.endsWith('duel_bench.mjs')){
 for(const level of [0,1,2])for(const [i,card] of D.GUARDIANS.entries()){
   const info=[];
   for(const kind of ['still','mash','smash','pace','reader','trained']){
     const {d,used}=run(i,level,kind,14);
     info.push(kind+' '+d.outcome+' '+d.real.toFixed(1)+'s hp '+d.p.hp+'/'+d.b.hp+' '+used.length+' tells '+d.record.perfect+' perfect '+d.record.stagger+' breaks');
   }
   console.log(card.name,D.DUEL_RULES[level].name+'\n'+info.join('\n'));
 }
}
