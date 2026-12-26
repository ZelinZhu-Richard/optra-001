/* All three films can be opened without a file or a network.
   The private ticket on this programme is separate from the island. */
const TICKET_KEY='deckle-second-ticket-v1';
let studioLast=null;
function studioPrint(){
 const item=studioLast||store.get(TICKET_KEY);
 return typeof item==='string'?ticketReadCode(item):null;
}
function studioBill(){
 if(mode!=='title')return;
 const r=studioPrint();
 show('studioLatest',!!r);
 if(r)$('studioLatest').querySelector('b').textContent=shiftTime(r.shutter);
 $('programme').showModal();
 $('ticketDoor').focus({preventScroll:true});
}
function studioPlay(action){
 if(mode!=='title')return;
 $('programme').close();
 action();
}
$('studioClose').onclick=()=>$('programme').close();
$('studioMail').onclick=()=>studioPlay(()=>openMinute());
$('studioStorm').onclick=()=>studioPlay(openMatinee);
$('ticketDoor').onclick=()=>studioPlay(()=>openTicket());
$('ticketPractice').onclick=()=>studioPlay(()=>openTicket(firstTicket(1120),'practice'));
$('studioLatest').onclick=()=>studioPlay(()=>openTicket(studioPrint(),'own'));
$('studioOpen').onclick=()=>$('studioFile').click();
$('studioFile').onchange=e=>{
 const file=e.target.files?.[0];
 e.target.value='';
 if(file)studioPlay(()=>openAtTitle(file));
};
