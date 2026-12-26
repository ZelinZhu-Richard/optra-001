/* The Swallow's stamp is a margin of the adventure, never a fourth
   timed trial. A dive can begin anywhere the mail goes. */
function swoopCall(){
 const q=trip.swoop;
 if(!q||P.state!=='glide'||!canSwoop())return '';
 if(q.armed){
    const gold=q.depth<=swoopLow;
    const key=touchHints()?'Tap Lift':padUI?'Release RT':'Release Shift';
    return '<kbd>'+key+'</kbd> '+(gold?'Gold swoop':'Swoop');
 }
 if(q.tick<swoopTicks){
    if(q.chain===3&&trip.brush?.first)return 'Swallow stamp  ·  Look on your wing';
    const tag=q.low?'Gold swoop':'Swoop';
    return q.chain<3&&journal.swoops.best<3?tag+'  ·  '+q.chain+' of 3':tag+'  ×  '+q.chain;
 }
 if(q.fall>1.31&&q.depth<11&&P.stam>7&&journal.swoops.total===0)return 'Wait for green';
 return '';
}
function swoopNote(){
 const b=journal.swoops;
 const action=key('Hold Shift to dive. Release on green to swoop.','Tap Dive while moving. Tap Lift on green to swoop.');
 const status=b.best>=3?'The swallow is stamped on your letter.':'String three swoops together without closing the letter to earn the swallow stamp.';
 const stats='Best chain  '+b.best+'   ·   '+b.gold+' gold   ·   '+b.total+' total';
 return `<article class="wildSwoop"><svg viewBox="0 0 100 100" aria-hidden="true">
    <circle cx="50" cy="50" r="44" fill="${b.best>=3?'#167779':'#eee0be'}" stroke="#cda157" stroke-width="3"/>
    <path d="M13 49 67 21 51 44 87 35 66 54 52 58 33 79 38 58Z" fill="${b.best>=3?'#fff5cb':'#52716d'}"/>
    <path d="m42 50 22-26-13 23 25-7-22 13-19 21z" fill="#efac43"/>
    <circle cx="26" cy="46" r="2.6" fill="#1b3947"/>
   </svg><div><h3>The swallow’s stamp</h3>
   <p>Anywhere over land, steer toward an open slope. ${action} Wait until gold to spring higher. ${status}</p>
   <b>${stats}</b></div></article>`;
}
onSwoop=(q,old)=>{
 const card=mode==='postcard'&&trip.swallow&&!cardDesk.seeking;
 if(mode!=='play'&&!card)return;
 if(!card){runLatch=false;$('pRun').classList.remove('dn');}
 const first=old<3&&q.chain>=3;
 trip.brush.first=first;
 if(first)printPage();
 if(!card&&q.chain>old)saveT=7;
 const brush=trip.brush;
 puff(brush.x,brush.y+.15,brush.z,CALM?5:q.low?22:14,q.low?'star':'scrap');
 soundSwoop(q,first);
};
function soundSwoop(q,first){
 if(AC&&!muted&&AC.state==='running'){
    const k=.64+.36*q.power;
    noise(.422,.154*k,'bandpass',257,1784,1.14);
    noise(.258,.17*k,'lowpass',470,78,.61,.056);
    for(let j=0;j<3;j++)noise(.078,.066*k,'highpass',3310,676,.9,.048*j);
    paperVoice(1,1+Math.min(q.chain,6),.042,.7,.067*k,-.29);
    if(q.low||first)paperVoice(2,6+Math.min(q.chain,4),.159,1.11,.055,.36);
    if(first)paperVoice(1,12,.35,2.04,.067,.066);
 }
};
