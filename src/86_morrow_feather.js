/* A direct invitation into the short flight. This is still the film
   pilot’s actual replay. The camera moves once and comes to rest. */
function morrowFeather(){
 morrowOpen(null,true);
 const d=sparkFlight?.board;
 if(!d?.viewer)return;
 d.fromSilver=true;
 d.viewer.cover={time:CALM?5:0};
 $('morrowBoard').classList.add('featherBill');
 show('morrowViewer',false);show('morrowTitle',false);show('silverBill',true);
 $('morrowBack').lastElementChild.textContent='Game menu';
 $('morrowBack').setAttribute('aria-label','Game menu');
 d.head=null;d.dirty=true;morrowBoardFrame(sparkFlight,0);
 morrowFocus($('silverFly'));
}
function morrowUncover(d){
 if(!d.viewer?.cover)return;
 d.viewer.cover=null;
 show('silverBill',false);
 $('morrowBoard').classList.remove('featherBill');
}
function morrowFeatherKey(d,e){
 const k=e.code,move=KEY[k];
 if(k==='Escape')morrowExit(d);
 else if(k==='Tab')morrowNav(e.shiftKey?-1:1,true);
 else if(move)morrowNav(['l','cl'].includes(move)?'left':['r','cr'].includes(move)?'right':['f','cu'].includes(move)?'up':'down');
 else if(k==='KeyR'||k==='Space'&&!document.activeElement.matches('button'))morrowRescueRun(d);
 else return;
 e.preventDefault();
}
function morrowFeatherPad(d,f){
 if(f.tap&PAD.b)morrowExit(d);
 else if(f.tap&(PAD.menu|PAD.y))morrowRescueRun(d);
 else if(f.tap&PAD.a){
    const b=document.activeElement;
    if($('morrowBoard').contains(b)&&b.matches('button'))b.click();
    else morrowRescueRun(d);
 }else if(f.nav)morrowNav(f.nav);
}
$('silverDoor').onclick=()=>{if(mode==='title')morrowFeather();};
$('silverFly').onclick=()=>morrowRescueRun(sparkFlight?.board);
$('silverSee').onclick=()=>{
 const d=sparkFlight.board;
 morrowUncover(d);morrowReview(d);morrowFocus($('morrowTry'));
};
