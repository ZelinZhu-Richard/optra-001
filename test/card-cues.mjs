import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {boot} from './core.mjs';

const w=boot();
const code=readFileSync(new URL('../src/87_card_cues.js',import.meta.url),'utf8');
const cardDesk={};
const cue=new Function('w','cardDesk',`
 const {P,IN,trip,groundAt,swoopLow,swoopTicks,lineRide,onSilkLine,silkTarget,sweetArc,silkDist,eyeAt,skyfish,paperBird,wingCall,
        skiff,isSailing,loftedSkiff,seaLevel,THINGS}=w;
 let touchUI=false,padUI=false,burntCells=0;
 ${code}
 return (a,t,p)=>{touchUI=t;padUI=p;burntCells=w.burntCells;return cardCue(a);};
 `)(w,cardDesk);
for(const [i,act] of w.postcardActs.entries()){
 test(act.id+' has a readable takeover and physics panel at every tick, including missed opportunities',()=>{
    const a=w.makePostcard(i);
    const check=()=>{
       for(const [touch,pad] of [[false,false],[true,false],[false,true]]){
          const {prompt,verb,facts,value,result}=cue(a,touch,pad);
          assert(prompt&&verb&&value&&facts[0]);assert.equal(facts.length,5);
          for(const line of facts.slice(1))assert(line.length===2&&line.every(Boolean));
          assert(!/undefined|NaN|Infinity/.test(JSON.stringify({prompt,value,verb,facts,result})));
          if(touch)assert(!prompt.includes('<b>'));
          if(i===3&&a.tick===0&&!touch&&!cardDesk.armed)assert(prompt.includes('X'));
       }
    };
    cardDesk.running=true;
    for(let t=0;t<=act.length;t++){
       cardDesk.manual=false;cardDesk.armed=false;check();
       cardDesk.manual=true;check();
       cardDesk.armed=true;cardDesk.manual=false;check();
       a.advance();
    }
    a.seek(i===0?664:0);a.branch();
    cardDesk.armed=false;cardDesk.manual=true;
    while(a.tick<act.length){a.drive(w.cardWord(i===0?.72:0,0));check();}
    assert.equal(a.score.stamps,0);
 });
}

test('the transfer prompt offers a real approach and uses the current input device',()=>{
 const a=w.makePostcard(5),end=a.act.length;
 a.seek(end);
 const prompt=()=>cue(a,false,false).prompt;
 assert.match(prompt(),/train/);
 const original=a.words[333];
 a.words[333]=1024;assert.doesNotMatch(prompt(),/train/);
 a.words[333]=original;
 a.seek(a.act.cue);a.branch();
 Object.assign(cardDesk,{manual:true,connection:true});
 assert.match(prompt(),/W \+ Shift/);
 assert.match(cue(a,true,false).prompt,/Dive together/);
 assert.match(cue(a,false,true).prompt,/RT/);
 while(a.tick<1090)a.drive(w.cardWord(0,1,false,false,true));
 assert.equal(a.score.change,1083);
 assert.equal(a.score.car,6);
 assert.match(prompt(),/crown/);
 assert.match(cue(a,false,false).value,/Car 06/);
 a.seek(end);
 assert.doesNotMatch(prompt(),/Catch two/);
 cardDesk.connection=false;
});
