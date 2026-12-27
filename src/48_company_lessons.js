/* Free spars. Award each stitch exactly once, from the same
   contacts that took place in the fight. A lesson never changes the
   story weapon list. Progress is banked as soon as a stitch lands. */
const CREW_LESSONS=[
 [
   ['combo',6,'Chain six hits','Stay in reach and hold Attack. Hit again before the little line runs out.'],
   ['links',1,'Timed switch','Change couriers the instant a cut connects. Watch the bright rim of each portrait.'],
   ['fire',1,'Make a firestorm','Use Tuck’s Kindle, then call Sen and catch the same target in her Crosswind.']
 ],[
   ['perfect',1,'Perfect dodge','Dodge in the final flash before contact. A perfect dodge gives back all the stamina it cost.'],
   ['counter',1,'Parry a strike','Stand inside the red arc with Tuck. Use Kindle just before the paper cutter makes contact.'],
   ['cross',1,'Counter by switching','Switch to a fresh courier at the very last instant before an enemy hits. Stay within reach.']
 ],[
   ['return',1,'Send a quill back','Use Tuck’s Kindle as the incoming red arrow reaches you. The returning bolt finds its own way.'],
   ['ranged',6,'Land six arrows','Switch to Sen. Hold Attack to let her lead the target and loose a string of arrows.'],
   ['flying',1,'Fire from the air','Jump as Sen, then attack before touching down. Hit the archer with an airborne arrow.']
 ],[
   ['charged',2,'Perfect charge','Hold Heavy until the centre turns gold. Let go before it fades. Do this twice.'],
   ['breaks',1,'Crack the shell','Use Orris’s heavy swings and the broad strike at the end of his normal string to fill the gold bar.'],
   ['exposed',1,'Hit a broken guard','Press the attack as soon as the enemy slumps. Your blows are stronger until the guard recovers.']
 ],[
   ['pairs',3,'Mix three reactions','Apply two different colours to Harrow. Change one courier for the next pair. The same reaction only counts once.'],
   ['casts',4,'Use every skill','Use a skill, switch and repeat with each courier. A skill keeps moving through a switch.'],
   ['combo',40,'Chain forty hits','Cast a vortex, a burning trail or Miri’s copy. Keep attacking while the field does its work, and dodge to protect your chain.']
 ],[
   ['clear',1,'Jump a low attack','Jump over Wheelhouse or Breaker when you see the low band coming. Open the letter at the top of your jump.'],
   ['links',2,'Timed switch','Switch on impact twice. Each bright portrait offers a partner for a stronger strike.'],
   ['chorus',1,'Four Signatures','Call the whole party with the seal. In practice it starts full. In the story, land every colour and build the seal with reactions.']
 ],[
   ['punch',6,'Land six punches','As Calder, close the gap and hold Attack. Watch the six Heat bars above your health fill.'],
   ['pressure',1,'Vent all six bars','At six bars, stand beside a post and use Skill or release Heavy. The steam must hit.'],
   ['ignite',1,'Double ignition','After a hit, hand off to Tuck before the rim fades. His incoming strike must land.']
 ],[
   ['pole',1,'Pole vault','As Tavi, use Skill in front of a post to launch yourself.'],
   ['skylark',1,'Hit from the air','Hold Attack near the post as you rise. A clean strike holds you up.'],
   ['dive',1,'Dive into a post','Jump or vault close to a post. Tap Heavy in the air to drive the spear down through it.']
 ],[
   ['chart',1,'Set three stars','Use Vale’s Skill to pin Little Bear to one of the posts.'],
   ['relay',1,'Shoot from reserve','Switch away from Vale. While the stars are up, hit a post to fire a star from the bench.'],
   ['parallax',1,'Cross the beams','Bring Vale back before the stars go dark, or draw them again. Hit with Heavy while Little Bear is up.']
 ],[
   ['brace',1,'Catch a quill','Face the archer as Fenna. Hold Heavy as a red arrow comes close.'],
   ['reflect',1,'Return the arrow','Raise Heavy at the last instant, or use Skill just before the arrow hits. The returned arrow must connect.'],
   ['answer',1,'Answer with the gong','Close the gap with a lit bar. Release Heavy beside the archer. A block or Skill gives you a bar.']
 ],[
   ['living',1,'Call a companion','Use Skill. Each companion stays for six seconds, even when you switch.'],
   ['living',2,'Gather two','Switch to another courier and use Skill before the first companion leaves.'],
   ['gathered',3,'Send three together','Call a third companion. Land a heavy hit near a post to send them in the order you called them.']
 ]
];
function crewLessonCard(id){
 return {id,cursor:0,flags:0,done:0,values:[0,0,0],facts:{return:0,counter:0,cross:0,flying:0,exposed:0,clear:0}};
}
function crewLessonValue(q,key){
 const s=q.stats;
 if(key==='living')return q.beasts?.filter(b=>!b.dive).length||0;
 if(key==='gathered')return q.bestParade||0;
 if(key==='pairs')return s.react.filter(n=>n>0).length;
 if(key==='casts')return s.casts.filter(n=>n>0).length;
 if(key==='fire')return s.react[0];
 return q.lesson.facts[key]??s[key]??0;
}
function crewStudyPartner(q,f,e){
 const contact=e.type==='strike'||e.type==='block';
 if(e.role===4&&contact&&e.kind==='edge'&&!e.passive)f.punch=(f.punch||0)+1;
 if(e.type==='steam'&&e.vent&&e.landed&&e.full)f.pressure=1;
 if(e.type==='duet'&&e.fromRole===4)f.ignite=1;
 if(e.role===5&&e.type==='vault')f.pole=1;
 if(e.role===5&&contact&&e.airborne)f.skylark=1;
 if(e.type==='dive'&&e.role===5)f.dive=1;
 if(e.type==='field'&&e.kind==='chart')f.chart=1;
 if(e.type==='twinkle'&&e.n<3&&crewRole(crewLead(q))!==6)f.relay=1;
 if(contact&&e.role===6&&e.kind==='ray'&&e.passive)f.parallax=1;
 if(e.type==='brace'&&e.role===7)f.brace=1;
 if(contact&&e.role===7&&e.kind==='return')f.reflect=1;
 if(e.type==='peal'&&e.n>0&&e.landed)f.answer=1;
}
function crewLessonTick(q){
 const l=q.lesson;
 if(!l||l.flags===7)return;
 // Only the events since the last active simulation frame are needed.
 for(let j=q.events.length-1;j>=0;j--){
    const e=q.events[j];
    if(e.id<=l.cursor)break;
    if(l.id>=6)crewStudyPartner(q,l.facts,e);
    if(e.type==='parry')l.facts[e.projectile?'return':'counter']++;
    if(e.type==='cross')l.facts.cross++;
    if(e.type==='clear')l.facts.clear++;
    if(e.type==='strike'||e.type==='block'){
       if(e.slot===1&&e.airborne)l.facts.flying++;
       if(e.exposed)l.facts.exposed++;
    }
 }
 l.cursor=q.serial;
 const list=CREW_LESSONS[l.id];
 for(let j=0;j<list.length;j++){
    const [key,n]=list[j],bit=1<<j;
    l.values[j]=Math.min(n,crewLessonValue(q,key));
    if(l.flags&bit||l.values[j]<n)continue;
    l.flags|=bit;l.done=crewCount(l.flags);
    crewEvent(q,'stitch',crewLead(q),{lesson:l.id,skill:j,flags:l.flags});
 }
}
function crewLessonSave(book,q){
 const l=q.lesson;
 if(!l||!q.lab||q.playlist?.type!=='lab'||l.id!==q.playlist.id)return false;
 const before=book.practice[l.id];
 book.practice[l.id]|=l.flags&7;
 return before!==book.practice[l.id];
}
const crewStitches=b=>b.practice.reduce((n,k)=>n+crewCount(k),0);
function crewLessonNext(q){
 const l=q.lesson;
 if(!l)return null;
 const j=CREW_LESSONS[l.id].findIndex((s,j)=>!(l.flags&1<<j));
 if(j===-1)return null;
 const [key,total,title,help]=CREW_LESSONS[l.id][j];
 return {j,key,total,title,help,value:l.values[j]};
}
