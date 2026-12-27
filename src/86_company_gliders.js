function crewGliderOpen(d,key,shop=false){
 const q=d.q;
 if(q.pleat)q.pleat.workshop=0;
 if(!crewGliderAccess(q))return;
 if(shop){
    d.suspended=true;
    crewSilence(d);
 }
 const i=key??q.book.pleat.wing;
 d.workbench={key:i,shop,since:d.age,last:d.age,turn:0,angle:-.036,tilt:1.066,pitch:1.066};
 crewChange(d,'gliders',shop?'wingfit':'pattern-'+i);
}
function crewGliderLeave(d){
 const r=d.workbench;
 if(r?.show)crewGliderClose(r.show);
 d.workbench=null;
}
function crewGliderBack(d){
 if(d.workbench?.shop)crewUnpause(d);
 else crewChange(d,'rest','gliders');
}
function crewGliderCommand(d,word,n){
 const r=d.workbench;
 if(d.part==='rest'&&word==='gliders'){crewGliderOpen(d);return;}
 if(!r||d.part!=='gliders')return;
 if(word==='wingback'){crewGliderBack(d);return;}
 if(word==='pattern'&&Number.isInteger(n)&&n>=0&&n<5){
    if(n!==r.key){
       r.key=n;r.since=d.age;r.turn=r.angle=0;r.tilt=r.pitch=1.066;
       crewChime('wear',Math.max(n-1,0));
    }
    d.dirty=true;
    crewChange(d,'gliders','pattern-'+n);
    return;
 }
 if(word==='wingfit'){
    if(r.key!==d.q.book.pleat.wing){
       if(!crewGliderTake(d.q,r.key))return;
       d.book.pleat=d.q.book.pleat;
       crewStore(d);crewChime('wear',Math.max(0,r.key-1));
    }
    crewUnpause(d);
    return;
 }
 if(word==='wingflip'){
    r.tilt=r.tilt>0?-1.093:1.066;
    crewChange(d,'gliders','wingflip');
 }
 if(word==='wingleft'||word==='wingright')r.turn+=word==='wingleft'?-.719:.719;
 d.dirty=true;
}
function crewGliderKey(d,e){
 const key=e.code,r=d.workbench;
 let word='',n;
 if(['ArrowLeft','ArrowRight'].includes(key)){
    word='pattern';n=(r.key+(key==='ArrowLeft'?4:1))%5;
 }else if(key==='KeyF')word='wingfit';
 else if(key==='KeyT')word='wingflip';
 else if(key==='KeyA')word='wingleft';
 else if(key==='KeyD')word='wingright';
 else return;
 e.preventDefault();if(!e.repeat)crewGliderCommand(d,word,n);
}

/* The compass controls form a column beside the pattern row on a
   wide screen. Keep the same navigation after a layout change or
   auto-scroll. Cycle the row, face the model, then confirm. */
function crewGliderPad(d,page,f){
 const r=d.workbench,{nav,tap}=f;
 if(!r||tap&(PAD.b|PAD.menu))return false;
 const focus=key=>padFocus(page.querySelector('[data-cr="'+key+'"]'));
 const selected=()=>focus('pattern-'+r.key);
 if(tap&(PAD.lt|PAD.rt|PAD.y)){
    crewGliderCommand(d,tap&PAD.y?'wingflip':tap&PAD.rt?'wingright':'wingleft');
    selected();return true;
 }
 if(nav==='left'||nav==='right'||tap&(PAD.lb|PAD.rb)){
    const prev=nav==='left'||tap&PAD.lb;
    crewGliderCommand(d,'pattern',(r.key+(prev?4:1))%5);
    return true;
 }
 const choice=page.querySelector('[data-cr="wingfit"]');
 const current=document.activeElement?.dataset?.cr;
 if(nav==='up'){selected();return true;}
 if(nav==='down'){
    if(choice)padFocus(choice);
    else page.querySelector('.crWingLock')?.scrollIntoView({block:'nearest',behavior:'instant'});
    return true;
 }
 if(tap&PAD.a&&current?.startsWith('pattern-')){
    if(choice)choice.click();
    return true;
 }
 return false;
}
