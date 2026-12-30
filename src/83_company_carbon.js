/* Each marginal note is paired with one of Tuck's six letters. Read
   in any order, they name the hand aboard the Second Morning. */
const CREW_REPLIES=[
 ['Sen','I tried to make a kite out of this reed. The maker gave it back to me as a little boat.','For a child who had never seen the sea. The child signed here in green.'],
 ['Orris','A lantern with two handles. My sister made them so we’d have to walk home together.','There’s a mark on the glass. A small R, written backwards.'],
 ['Miri','A gardener once sent me a packet of rain. By the time it reached me, the address had run.','I knew who it was for. There was a daisy pressed into the flap.'],
 ['Sen','Every night the crane flies one circle more than she needs to. I thought she liked the view.','See the girl on her wing? She was teaching her to find this house in the dark.'],
 ['Tuck','There are two thumbprints on the tin. One in soot. One in flour.','The miller kept a coal for someone who never came back for breakfast.'],
 ['Miri','The night clerk made a copy of every letter that went to sea. In case a ship went down.','Look where she sent them. Captain Rusk, care of the morning tide.']
];
function crewCarbonLines(q,t){
 const p=q.carbon.ledger,count=crewCarbonSeals(p);
 const touch=touchUI&&!padUI;
 const art=padUI?'LS':touch?'Art':'C',copy=padUI?'LT + LS':touch?'Overprint':'V',solo=padUI||touch?'Pause and choose Go solo':'Press H';
 const target=t.kind==='rescue'&&crewCarbonAim(q);
 switch(t.kind){
    case 'call':return [
       t.sender?[crewCharacter(t.sender).name,[
          '',
          'Keep the arrow. I’ll come too. See that cloud up there? Look for the sails.',
          'Give me your hand. That cut needs a stitch. And that cloud has a captain.',
          'I thought you’d never ask. See the ship up there? That’s where I lost my anchor.'
       ][t.sender],'fleet']:['The Carbon Fleet','The first ship sailed across the sky. For three mornings, we took it for a cloud.','fleet'],
       ['Captain Rusk','Six letters went missing on this island. Hand over the originals. I have a crew to bring home.','rusk'],
       ['Miri','She’s lifting the colours off the seals. Even our footsteps are coming out twice.','miri'],
       ['Four couriers','Clear a patrol to learn Overprint. Recover any four colours to draw out Captain Rusk.','group'],
       ['Mount Quire',art+' uses your field art. '+solo+' to go back to Tuck and deliver letters. The party will wait.','lead']
    ];
    case 'first':return [
       ['Overprint','Ink remembers three seconds. Fill the gauge with hits and counters, then use '+copy+' to repeat your strikes.','miri'],
       ['Stolen print','The fleet can copy you too. Dodge, parry or switch as the red marks close to turn the whole attack against them.','group']
    ];
    case 'seal':{
       const [name,line,reply]=CREW_REPLIES[t.id-1],mark=CREW_COLOURS[t.id-1];
       const lines=[[name,line,name.toLowerCase()],['A note in the margin',reply,'mark'],[mark[0]+' restored',mark[2],'lead']];
       if(!t.memory&&count===4&&!crewFlagship(p))lines.push(['Orris','Her anchor just dropped. Look for the black ship over the meadow south of the mountain.','fleet']);
       if(!t.memory&&count===6)lines.push(['A seventh address','Find all six lost letters, light the lamp and answer Rusk at the very top of Mount Quire.','peak']);
       return lines;
    }
    case 'dusk':return [
       ['Captain Rusk','If I could copy this place down to the last window, I thought they might wake up in their own beds.','sinking'],
       ['Orris','Who was on your ship?','orris'],
       ['Captain Rusk','My whole street. They left me a window at the front in case I got back early.','home'],
       ['The Second Morning',count===6?'A blank sheet slips from the captain’s coat. It smells of woodsmoke. Take it to the lamp.':'The sailors’ names have washed away. Recover all six colours to read the last address.','peak']
    ];
    case 'address':return [
       ['A blank sheet','The light must shine through six original letters. You’ve found '+STAT.found.length+' of six. '+(STAT.done?'The lamp is lit.':'The summit lamp is dark.'),'peak'],
       ['Tuck',solo+' to collect letters and tend the lamp. Call us back at the summit when you’re ready.','tuck']
    ];
    case 'dawn':return [
       ['The last reply','The lamp warmed the sheet. A daisy came up first. Then the thumbprints. Then all the windows on one small street.','street'],
       ['Captain Rusk','You left the light on.','return'],
       ['Tuck','I had a match.','tuck'],
       ['A second morning','Six windows opened at once. From the one at the front, somebody waved.','sunrise']
    ];
    case 'rescue':return [
       ['All hands back','Your party fell. The colours you recovered are safe. Regroup on dry ground'+(target?' and try a different approach.':'.'),'rescue']
    ];
    default:return [['Mount Quire','The ink has dried.','lead']];
 }
}
function crewCarbonCard(d){
 const q=d.q,t=q.carbon.dialog,lines=crewCarbonLines(q,t);
 const [speaker,body]=lines[d.reading],last=d.reading+1===lines.length;
 const place=t.kind==='call'?'Mount Quire':t.kind==='seal'?CREW_CARBON[t.id][0]:
    t.kind==='dawn'?'The last reply':t.kind==='first'?'New ability':'The Carbon Fleet';
 const done=t.memory?'Back to map':t.kind==='dawn'?'Stay on the island':t.kind==='rescue'?'Regroup':t.kind==='call'?'Set out':'Continue';
 return `<section class="crStory" aria-label="${speaker}">
   <div class="crStoryCap"><div class="crCap">${crewIcon('seal')} ${place}</div>
   ${!last?crewButton('dismiss','Skip','Skip','crSkip'):''}</div>
   <div class="crStoryWords">
     <div class="crPages" aria-label="Page ${d.reading+1} of ${lines.length}">${lines.map((_,i)=>`<i class="${i===d.reading?'on':''}"></i>`).join('')}</div>
     <div class="crStoryLine" aria-live="polite"><h2>${speaker}</h2><p>${body}</p></div>
     <div class="crResponse">
       ${last&&!t.memory&&!['call','dawn','rescue'].includes(t.kind)?crewButton('atlas','Map','chart','crTake'):''}
       ${crewButton('forward',last?done:'Next','right','crRead')}
     </div>
   </div>
 </section>`;
}
