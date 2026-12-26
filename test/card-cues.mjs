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
