/* A cup borrows the existing challenge court. All of its clocks, including
   the blue mark, come from the controls in the three winning letters. */
let cupBoard=null;
async function cupVerify(entry,valid){
 if(!entry)return null;
 const matches=[];
 for(const item of entry.items){
    if(!valid())return null;
    const work=await quillCheck(item,valid);
    if(!work||!valid())return null;
    matches.push(work);
 }
 return matches.length===3?matches:null;
}
function cupOpen(viaStudio=false,full=false,focus=-1,shared=null){
 if(mode!=='title'||duel||noPicture||document.querySelector('dialog[open]'))return;
 const root=$('quillCup');
 const matches=shared?shared.map(m=>m.item):cupLetters.map((_,i)=>cupEntry(i,false));
 if(matches.some(item=>!item))return;
 cupBoard={viaStudio,matches,shared,full,pending:false};
 show('cupSwitch',!shared);
 setText('cupTitle',shared?'Mailed Cup':'Quill Cup');
 setText('cupAbout',shared?(full?'Full duels':'Closing strokes'):
    'Beat Tuck’s combined time across all three courts.');
 cupBusy(cupBoard,false);
 cupLength(full);
 root.showModal();
 root.scrollTop=0;
 const button=focus<0?$('cupStart'):$('cupCourts').querySelector('[data-court="'+focus+'"]');
 button.focus({preventScroll:true});
}
function cupLength(full){
 const board=cupBoard;
 if(!board||board.pending||board.shared&&board.full!==full)return;
 board.full=full;
 $('cupFull').setAttribute('aria-pressed',String(full));
 $('cupFinish').setAttribute('aria-pressed',String(!full));
 let total=0;
 for(const b of $('cupCourts').children){
    const i=Number(b.dataset.court),item=board.matches[i];
    const target=item.pen.ticks-(full?0:item.start);
    total+=target;
    b.querySelector('b').textContent=cupTime(target);
    b.setAttribute('aria-label',GUARDIANS[i].name+' · '+(full?'Full duel':'Last cut')+' · '+cupTime(target));
 }
 $('cupStart').querySelector('b').textContent=cupTime(total);
 setText('cupNote',board.shared?'Beat the time on this print. Choose a guardian to try one duel.':
    'Choose a guardian to try one duel. Your adventure stays on the island.');
}
function cupBusy(board,on){
 if(cupBoard&&cupBoard!==board)return;
 board.pending=on;
 $('quillCup').setAttribute('aria-busy',String(on));
 for(const b of $('quillCup').querySelectorAll('button'))if(b.id!=='cupClose')b.disabled=on;
}
async function cupTake(index){
 const board=cupBoard,root=$('quillCup');
 if(!board||board.pending||!root.open||mode!=='title'||duel||noPicture)return;
 const single=index!==-1;
 if(single&&!board.matches[index])return;
 const valid=()=>cupBoard===board&&root.open&&mode==='title'&&!duel&&!noPicture;
 const matches=[];
 startSound();cupBusy(board,true);
 try{
    for(const i of single?[index]:board.matches.keys()){
       setText('cupNote','Opening '+GUARDIANS[i].name+'’s letter…');
       const work=board.shared?.[i]||await quillCheck(cupEntry(i,board.full),valid);
       if(!work||!valid())return;
       matches.push(work);
    }
    const cup={matches,rounds:[],prints:[],full:board.full,viaStudio:board.viaStudio,single,shared:board.shared};
    cupBoard=null;root.close();
    quillOpen(matches[0],cup);
 }finally{
    cupBusy(board,false);
    if(cupBoard===board&&root.open){
       setText('cupNote','Couldn’t open the original duel. Try again.');
       $('cupStart').focus({preventScroll:true});
    }
 }
}
function cupClose(){
 const board=cupBoard;
 if(!board||$('quillCup').open)return;
 cupBoard=null;
 if(location.hash==='#cup'||location.hash.startsWith('#cup-')){
    try{history.replaceState(history.state,'',location.href.split('#')[0]);}catch{}
 }
 if(mode!=='title'||document.querySelector('dialog[open]'))return;
 if(board.viaStudio){
    studioBill();$('cupDoor').focus();
 }else $($('extraChoices').hidden?'morePaths':'matinee').focus({preventScroll:true});
}
$('cupDoor').onclick=()=>studioPlay(()=>cupOpen(true));
$('cupClose').onclick=()=>$('quillCup').close();
$('quillCup').addEventListener('close',cupClose);
$('cupFinish').onclick=()=>cupLength(false);
$('cupFull').onclick=()=>cupLength(true);
$('cupStart').onclick=()=>cupTake(-1);
for(const b of $('cupCourts').children)b.onclick=()=>cupTake(Number(b.dataset.court));
async function cupInvite(entry,req,hash=null){
 const valid=()=>req===titleRequest&&mode==='title'&&!noPicture&&
    (hash===null||hash===location.hash)&&!document.querySelector('dialog[open]');
 if(!valid())return;
 titlePaper('Checking the three courts…');
 const shared=await cupVerify(entry,valid);
 if(req!==titleRequest)return;
 titlePaper('');
 if(!valid())return;
 if(shared){cupOpen(false,entry.full,-1,shared);return;}
 titlePaper('Couldn’t replay all three duels. Ask for the original Cup PNG.');
 titleDropTimer=setTimeout(()=>titlePaper(''),2800);
}
function followCup(){
 const hash=location.hash;
 if(hash==='#cup')cupOpen();
 else if(hash.startsWith('#cup-')&&mode==='title'&&!document.querySelector('dialog[open]')){
    cupInvite(cupDecode(hash.slice(5)),++titleRequest,hash);
 }
}
addEventListener('hashchange',followCup);

function cupAdvance(){
 const a=duel;
 if(mode!=='duelResult'||a?.edit||!a?.race?.cup)return;
 const next=cupNext(a.race,a.d);
 if(!next)return;
 next.cup.prints=[...a.race.cup.prints,cupPacket(a)];
 moveCourt(next.item.index);
 quillStart(next);
}
function cupAgain(){
 const cup=duel?.race?.cup;
 if(mode!=='duelResult'||duel.edit||!cup||cup.single)return;
 const race=quillRace(cup.matches[0]);
 race.cup={...cup,rounds:[],prints:[]};
 moveCourt(race.item.index);
 quillStart(race);
}
function cupScoreSheet(pause){
 const {d,race}=duel,{cup}=race;
 const paper=$('duelSheet'),bar=paper.querySelector('.underDuel');
 const home=bar.querySelector('[data-duel="home"]');
 home.textContent='Cup menu';
 const cap=paper.querySelector('.cap');
 cap.textContent=cup.single?'Quill Cup · Practice':'Quill Cup · '+(cup.rounds.length+1)+' / '+cup.matches.length;
 if(cup.single||pause)return;
 const line=quillScore(race,d),score=cupSplit(cup.rounds,line);
 const complete=score.count===cup.matches.length;
 const summary=document.createElement('div');
 summary.className='cupSplit';
 const count=document.createElement('span'),margin=document.createElement('strong');
 count.textContent='Total · '+cupTime(score.ticks);
 margin.textContent=score.count===0?'No rounds yet':score.lead===0?'Level':
    cupTime(score.lead)+(score.lead>0?' ahead':' behind');
 summary.append(count,margin);
 paper.querySelector('.courtChoices').before(summary);
 if(!line.won)return;
 const main=$('duelMain');
 const retry=document.createElement('button');
 retry.dataset.duel='retry';retry.textContent='Retry';bar.prepend(retry);
 if(complete){
    setText('challengeName',score.lead>0?'Cup won':score.lead===0?'A dead heat':'Three courts clear');
    const time=score.ticks+score.lead;
    const verdict=score.lead>0?(cup.shared?'You beat the mailed time of ':'You beat Tuck’s ')+cupTime(time)+'.':
       score.lead<0?'Beat '+cupTime(time)+' to win the Cup.':'You matched '+(cup.shared?'the print':'Tuck')+'. One tick faster wins.';
    paper.querySelector('.lore').textContent=verdict+(score.hurt===0?' All three without a scratch.':'');
    paper.querySelector('.fightClock').textContent=cupTime(score.ticks);
    const splits=[...cup.rounds,line];
    for(const [i,b] of paper.querySelectorAll('.quillTimes div').entries()){
       b.querySelector('b').textContent=cupTime(splits[i].ticks);
       b.lastChild.textContent=GUARDIANS[cup.matches[i].item.index].name;
    }
    count.textContent=(cup.shared?'Rival':'Tuck')+' · '+cupTime(time);
    if(score.lead>0){
       const prize=document.createElement('span');
       prize.className='cupPrize'+(CALM?'':' cupLand');
       prize.innerHTML='<svg aria-hidden="true"><use href="#iQuillCup"/></svg>';
       $('challengeName').prepend(prize);
    }
    retry.textContent='Retry last';
    main.dataset.duel='cupAgain';
    main.firstChild.textContent='Race again ';
    if(duel.pen&&cup.prints.length===2&&cup.prints.every(Boolean)){
       main.insertAdjacentHTML('afterend','<button type="button" class="alt" id="cupMail">Pass the Cup</button>');
       $('cupMail').onclick=cupPressOpen;
    }
    return;
 }
 const next=cup.matches[score.count].item;
 setText('challengeName',d.card.name+' freed');
 paper.querySelector('.lore').textContent='Next · '+GUARDIANS[next.index].name+' at '+GUARDIANS[next.index].home+'. The clock waits for your first move.';
 main.dataset.duel='cupNext';
 main.firstChild.textContent='Face '+GUARDIANS[next.index].name+' ';
}
