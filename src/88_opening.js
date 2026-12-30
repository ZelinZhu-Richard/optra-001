/* The first two leaves share a bookmark. Give both a fixed reading order
   so a change in aspect ratio never strands the controller in a corner. */
function frontRows(more,cancel){
 const middle=more?[['turnDoor','wingsDoor'],['noonDoor','sunRoadDoor'],['daily','matinee'],['openCards','frontBack']]:
                     [['folioDoor'],['companyDoor'],['guide','morePaths']];
 return [['begin'],...middle,['silverDoor','minuteDoor'],[...(cancel?['unqueue']:[]),'titleFiles','titleSound','fullscreen']];
}
function frontNext(more,cancel,from,nav){
 const rows=frontRows(more,cancel);
 const i=rows.findIndex(row=>row.includes(from));
 if(i<0)return 'begin';
 const row=rows[i],j=row.indexOf(from);
 if(nav==='up'||nav==='down'){
    const next=rows[(i+(nav==='up'?-1:1)+rows.length)%rows.length];
    return next[Math.min(j,next.length-1)];
 }
 if(nav!=='left'&&nav!=='right')return from;
 if(row.length===1)return nav==='right'&&from!=='minuteDoor'?'minuteDoor':'begin';
 return row[(j+(nav==='left'?-1:1)+row.length)%row.length];
}
function frontStep(nav){
 const id=frontNext(!$('extraChoices').hidden,!$('firstMail').hidden&&!$('unqueue').hidden,document.activeElement?.id,nav);
 $(id).focus({preventScroll:true});
}
function frontTurn(more){
 const leaf=$(more?'extraChoices':'frontList');
 if(!leaf.hidden)return;
 $('extraChoices').hidden=!more;
 $('frontList').hidden=more;
 leaf.classList.add('unfold');
 $(more?'frontList':'extraChoices').classList.remove('unfold');
 $(more?'turnDoor':'morePaths').focus({preventScroll:true});
 if(AC&&AC.state==='running'&&!muted)sfx('fold');
}
function frontBack(){
 if(!$('firstMail').hidden&&!$('unqueue').hidden){$('unqueue').click();return;}
 frontTurn(false);
}
function frontKey(e){
 if(e.altKey||e.metaKey||e.ctrlKey||e.isComposing||e.defaultPrevented)return;
 if(e.code==='Escape'){
    if($('extraChoices').hidden)return;
    e.preventDefault();if(!e.repeat)frontBack();return;
 }
 if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))return;
 e.preventDefault();
 frontStep(e.code.slice(5).toLowerCase());
}
$('morePaths').onclick=()=>frontTurn(true);
$('frontBack').onclick=()=>frontTurn(false);
