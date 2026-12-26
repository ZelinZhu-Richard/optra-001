/* The display in Minnow's lid. The printed instrument scales line up
   with the names on the map. All actions in menus are focusable. */
const underNotes=[
 'I made two mats from that last bundle of reeds. One for muddy shoes. One for a pair of boots small enough to leave beside the stove.',
 'I counted the lanterns again this morning. The seventh wasn’t for sale. It still had your little teeth marks around the handle.',
 'You used to call the underside of a leaf a dry day. Even in a downpour I could hear you laughing under there.',
 'That first white bird had a crooked wing. You kept trying to mend it. The crooked one was the only one that could turn.',
 'Remember the night the flour came down like snow? I found the print of your hand high on the mill door. You stood on my boots to reach it.',
 'I kept your desk the way you left it. One match in the drawer. Half a sheet in the press. A place to write back.'
];
const wetKey=(key,mobile,gamepad)=>padUI?gamepad:touchHints()?mobile:key;
const wetPing=()=>wetKey('J','Ping','X'),wetHook=()=>wetKey('E','Hook','Y'),wetDash=()=>wetKey('F','Burst','B');
const wetGo=()=>wetKey('W','stick up','stick up');
const wetGuide=()=>wetKey('G','Guide','RB');
const diveTime=t=>(t/120).toFixed(2)+' s';
const diveMeters=(d,key)=>Math.round(distanceTo(d.q.p,whereBelow(d,key)))+' m';
const wetTicket=(id,name,first=false)=>'<button type="button" data-wet="'+id+'"'+(first?' class="brassButton"':'')+'>'+name+'</button>';
const wetOptions=(...tickets)=>'<div class="bathTickets">'+tickets.filter(Boolean).join('')+'</div>';
const wetTitle=(cap,title,big=false)=>'<div><p class="bathFlag">'+cap+'</p></div><h2 id="bathTitle"'+(big?'':' class="bathSmall"')+'>'+title+'</h2>';
const wetText=text=>'<p>'+text+'</p>';
const wetAside=text=>'<p class="bathAside">'+text+'</p>';
function waterKeys(b){
 const list=padUI?[
    ['Stick',b?'Orbit':'Pilot'],['A / LT','Rise / dive'],['X','Ping'],['Y','Hook'],['B','Burst'],b?['Stick ↓','Pull']:['RB','Guide'],['View','Chart'],['Menu','Pause']
 ]:touchHints()?[
    ['Stick',b?'Orbit':'Pilot'],b?['Stick ↓','Pull']:['Drag','Look'],['Ping','Sonar'],['Hook','Interact'],['Burst','Dodge'],b?['Dive','Sink']:['Guide','Auto steer']
 ]:[
    ['W S',b?'In / pull back':'Drive / reverse'],['A D',b?'Orbit':'Turn'],
    ['Space','Rise'],['Shift','Dive'],['J','Ping'],['E','Hook / use'],['F','Burst'],b?['V','Camera']:['G','Guide'],['M','Chart'],['Esc','Pause']
 ];
 return '<div class="bathKeys">'+list.map(([key,action])=>'<div><kbd>'+key+'</kbd>'+action+'</div>').join('')+'</div>';
}
function wetAimText(d,key=d.q.focus){
 const q=d.q;
 switch(key){
   case 'gate':return 'Send a ping through the gate. The brass bell will answer.';
   case 'chord':return 'Send one ping from the middle of the triangle. All three bells have to sing together.';
   case 'race':return q.run?'Pass through the lit rings in order. Use a burst on the straights.':'Hook the first golden ring. Ride the current through twelve rings. Finish in 12 seconds for gold or 14 for silver.';
   case 'tow':return q.flags&4?'The foundry bell is back on its stand.':q.tow?'Bring the bell into the brass cradle. Allow room for the line to bend around the rooftops.':'Hook the missing bell from within 22 m. Tow it home through the arch.';
   case 'shell':return q.flags!==7?'Wake all three districts to open the press.':q.shell?'Ping a lock and hook it. Hold reverse until the tooth comes free. A last-moment ping or burst can stop a stamp.':'Use the winch to free the six locks. Switch on Guide before entering for a gentler fight.';
   case 'lamp':return q.lantern?'The light now burns on both sides of the page.':q.clear?'Collect six echoes. Ring the lamp at 115 m to read the last address.':'Free the Typesetter to reveal the light under Mount Quire.';
   case 'lodge':return 'This is where you entered. You can surface anywhere from the pause menu.';
   case 'none':return q.lantern?'The other light is burning. Race your best run or revisit the Typesetter.':'Choose a place on the chart or follow the current.';
 }
 const target=whereBelow(d,key);
 return target&&q.houses&1<<target.i?underNotes[target.i]:'A second impression of a letter. Get within 22 m and send a ping.';
}
function wetStatus(q){
 return lightsBelow(q)+' / 3 districts   ·   '+lettersBelow(q)+' / 6 echoes'+(q.best?'   ·   Reef '+diveTime(q.best):'');
}
function diveMenu(w){
 const {d}=w,q=d.q;
 const go=wetTicket('go',w.first?'Begin descent':'Resume dive',true);
 const home=wetTicket('shore','Return to island');
 const pause=w.part==='pause';
 const info=q.shell?'The Typesetter':nameBelow(d);
 const resume=wetTicket('resume','Resume',true);
 if(w.part==='ready'){
    return wetTitle(w.first?'A voyage from Flyleaf':'Diving log · '+Math.round(-q.p.y)+' m',
       '<em>The </em>Underprint',true)+wetText(w.first?
       'On the back of Mount Quire, a town lies under water. Pilot Minnow through its streets. Wake the bells and listen for a reply.':wetStatus(q))+
       waterKeys(q.shell)+wetOptions(go,home)+wetAside(w.first?'Take your time. Minnow carries all the air you need.':q.clear?'Fastest release '+diveTime(q.record)+'  ·  Bellstep earned':'Both sides of the page are saved together.');
 }
 if(w.part==='chart')return plateList(w);
 if(pause&&w.cut){
    const reel=lowerFilms[w.cut],frame=sceneBelow(w.cut,w.backTime,CALM);
    const name={dawn:'The Underprint',press:'The Typesetter',unbound:'Six locks open',reply:'Dear Tuck'}[w.cut];
    return wetTitle('Scene paused · '+(1+(frame?.index||0))+' / '+reel.length,name)+
       wetText(frame?.take.line||'')+wetOptions(wetTicket('resume','Resume scene',true),wetTicket('again','Restart scene'),wetTicket('skip','Skip scene'))+
       wetOptions(wetTicket('audio',muted?'Sound off':'Sound on'),home);
 }
 if(pause){
    const cmd=w.cut?'':q.shell?wetTicket('withdraw','Leave fight'):q.run?wetTicket('leaveRace','Leave race'):
       q.carried&&!(q.flags&4)?wetTicket('recall','Recall bell'):'';
    return wetTitle('Dive paused · '+Math.round(-q.p.y)+' m',info)+wetText(wetAimText(d))+
      waterKeys(q.shell)+wetOptions(resume,!w.cut&&wetTicket('chart','Chart'),!w.cut&&wetTicket('log','Echoes'),!w.cut&&wetTicket('photo','Camera'),
        q.lantern&&!q.tow&&!q.shell&&!q.run&&wetTicket('replay','Watch the reply'))+
      wetOptions(cmd,!w.cut&&!q.tow&&!q.shell&&(q.best||q.run)&&wetTicket('reef',q.run?'Restart race':'Race again'),!w.cut&&wetTicket('lodge','Back to stair'),wetTicket('audio',muted?'Sound off':'Sound on'),home)+
      wetAside(lastSaved?'Both sides saved. Returning to the island keeps this dive.':'This dive is in memory. Download a copy from the journal on shore.');
 }
 if(w.part==='story'||w.part==='log')return whisperBook(w);
 if(w.part==='report'){
    if(w.page==='spilled')return wetTitle('Hull repaired','Ink in the gears')+
       wetText('The press slipped its catch. Ping just before a stamp lands, or burst through it. Hold reverse while the hook is attached.')+
       wetOptions(wetTicket('rematch','Try again',true),!q.guided&&wetTicket('gentle','Try with guide'),wetTicket('resume','Swim free'));
    if(w.page==='reply')return wetTitle('The other light','Dear Tuck')+
       wetText('“You always carried our letters up the hill. Tonight we climbed down with one of our own. Welcome home.”')+
       wetAside('Signed by six hands. The lantern on the underside of the page is lit.')+
       wetOptions(wetTicket('resume','Stay below',true),wetTicket('replay','Watch again'),home);
    return wetTitle('The Typesetter','Six locks open')+
       wetText('Six letters left imprints here. Find them to read the address on the lamp.')+
       wetText('Bellstep earned. On land, ring with '+(padUI?'B':touchUI?'Bell':'Q')+' and jump when the gold ring returns.')+
       wetAside('Fastest release '+diveTime(q.record)+(q.unmarked?' · Clean hull':'')+' · '+lettersBelow(q)+' echoes found')+
       wetOptions(wetTicket('resume','Follow the echoes',true),wetTicket('chart','Chart'),home);
 }
 return '';
}
function whisperBook(w){
 const q=w.d.q,any=!!q.houses;
 const i=q.houses&1<<w.detail?w.detail:MAIL.findIndex((_,j)=>q.houses&1<<j);
 const lines=MAIL.map((m,j)=>{
    if(!(q.houses&1<<j))return '';
    return '<button data-whisper="'+j+'" aria-pressed="'+(j===i)+'"><i>'+sealDrawing(m)+'</i><span>'+m.recipient+'</span><b>'+m.place+'</b></button>';
 }).join('');
 const body=any?'“'+underNotes[i]+'”':'Send a ping near a letter seal to hear what was pressed onto the page beneath it.';
 return wetTitle(lettersBelow(q)+' / 6 echoes',any?MAIL[i].recipient:'Letters below')+
   wetText(body)+(lines?'<div class="bathLog">'+lines+'</div>':'')+wetOptions(wetTicket('resume','Continue',true),wetTicket('chart','Chart'),wetTicket('back','Back'));
}
function waterPanels(w,focus=true){
 const part=w.part,helm=part==='helm',paper=part==='ready'||w.paused;
 $('underprint').classList.toggle('touch',touchUI&&!padUI);
 show('bathAim',helm);show('bathReticle',helm);
 show('bathInstruments',helm);show('bathTouch',helm&&touchUI&&!padUI);
 show('bathHelp',helm&&(!touchUI||padUI));
 show('bathPanel',paper);show('bathPhoto',part==='photo');show('bathFilm',part==='cut');
 if(paper){
    const sheet=$('bathPanel');
    sheet.dataset.page=part;
    show('bathFront',part==='chart');
    $('bathText').innerHTML=diveMenu(w);
    if(part==='chart')drawWaterChart(w);
    if(focus){
       sheet.scrollTop=0;
       const button=sheet.querySelector('.brassButton')||sheet.querySelector('button');
       button?.focus({preventScroll:true});
    }
 }else{
    if(helm)writeDiveHelp(w);
    if(focus)canvas.focus({preventScroll:true});
 }
}
