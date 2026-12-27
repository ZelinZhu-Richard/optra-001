/* The other hand. Four signs, two hands to each signature. Equipment,
   recovery and movement belong to an individual. The pair shares its
   life, burst and dodge windows even while both bodies are on stage. */
const CREW_PARTNERS=[
 {
    id:'calder',name:'Calder',element:'Ember',role:'Boxer',class:'Pistons',job:'The stoker',
    color:0xff7137,bright:0xffeb9a,ink:0x8c301b,cloth:0x9e3821,
    hp:1250,atk:1,weight:1.36,reach:.535,height:1.84,radius:.424,run:7.11,
    skill:'Flashpoint',burst:'Full steam',heavy:'Piston cross',cd:620,
    practice:'Land punches to stoke the pistons. Spend all six bars at once with Flashpoint or a charged cross.',
    gift:'Launch a foe with a rising hook. Each bar of heat adds an explosion. Fill the gauge to set the ground alight.',
    finish:'Rush forward behind a barrage of fists. Finish with a double blow and bank six bars of heat.',
    bio:'Built the pistons to stamp letters when the press broke. It took three mornings to get the envelopes off the ceiling.',
    line:'Stand back. I made a few adjustments.',
    arms:[
      ['Boilermakers','A full vent leaves a patch of live embers.'],
      ['Whistle Stop','Perfect dodges fill the furnace. Every vent gives you stamina.'],
      ['Downstroke','Full heat doubles the guard damage of Piston cross and sends a second shock.'],
      ['Hearth','Switch out to share heat. Each bar heals the next fighter and charges their burst.']
    ]
 },
 {
    id:'tavi',name:'Tavi',element:'Wind',role:'Lancer',class:'Wind lance',job:'The high courier',
    color:0x63ffcb,bright:0xfaffdf,ink:0x1d7864,cloth:0x1b8b82,
    hp:980,atk:1,weight:.81,reach:2.482,height:1.74,radius:.34,run:7.55,
    skill:'Pole vault',burst:'Cloud migration',heavy:'Corkscrew',cd:696,
    practice:'Vault through a target and keep attacking. Land three air cuts for a stronger dive. Hold and release heavy to dive.',
    gift:'Plant the lance, launching you and nearby foes. Midair hits keep you aloft and load your next dive.',
    finish:'Call down a flock of wind lances. They lift and pin the target before landing together.',
    bio:'Lived above the fog so long that she knew all the chimneys by name before she saw her first street.',
    line:'I can see the roof from here.',
    arms:[
      ['Reedwing','Air hits shorten the wait for Pole vault.'],
      ['Tailwind','A dive with three feathers launches you back into the air.'],
      ['Needlefish','The last ground thrust sends a piercing gust through distant targets.'],
      ['Nestling','Pass your feathers to the next fighter as a volley of homing darts.']
    ]
 },
 {
    id:'vale',name:'Vale',element:'Ink',role:'Stargazer',class:'Orrery',job:'The astronomer',
    color:0x7f9eff,bright:0xcefaff,ink:0x28266f,cloth:0x303289,
    hp:1090,atk:1,weight:.95,reach:.54,height:1.88,radius:.376,run:6.82,
    skill:'Little bear',burst:'Night chart',heavy:'Parallax',cd:858,
    practice:'Set three stars around an enemy. Shots and allies lead them to new targets. A charged ray fires from every star.',
    gift:'Draw a moving constellation. Cross its lines to recover. Allies can keep the stars firing after you switch.',
    finish:'Turn the sky upside down. A great orrery showers the ground with starlight, healing the party with every pulse.',
    bio:'Charts the stars reflected in rain barrels. When a new star appeared in the cellar he put on his best coat and climbed down.',
    line:'Tonight we have company.',
    arms:[
      ['Blue Meridian','Every third star volley restores the active fighter.'],
      ['Umbra','Parallax consumes the stars in a powerful implosion.'],
      ['South Pole','The constellation draws foes inward and lasts two seconds longer.'],
      ['Waxing Moon','When you leave a constellation behind, stars fire twice as often for three seconds.']
    ]
 },
 {
    id:'fenna',name:'Fenna',element:'Brass',role:'Warden',class:'Gong & mallet',job:'The bellkeeper',
    color:0xffc85a,bright:0xfff7bb,ink:0x78502c,cloth:0x593651,
    hp:1660,atk:1,weight:1.77,reach:1.196,height:1.91,radius:.464,run:6.35,
    skill:'Sound check',burst:'Grand peal',heavy:'Reverberate',cd:765,
    practice:'Hold heavy to face an incoming attack. Catch it on the gong, then release the stored notes with a shockwave.',
    gift:'Ring the gong to deflect projectiles and answer a melee hit. A counter fills three notes and protects the team.',
    finish:'Raise a cathedral of bells. Every toll breaks guards and refreshes a shield that stays with the party.',
    bio:'The only child on the island who slept through a storm. Her mother hung a tiny bell over the bed to wake her for breakfast.',
    line:'That was the little bell.',
    arms:[
      ['Old Quarter','A perfect catch stores an extra note.'],
      ['Doorbell','A release with three notes heals the company behind your shield.'],
      ['Quarry','Stored notes crack extra armour and a full peal stuns a crowd.'],
      ['Curfew','Hand off stored notes as a shield that answers the next hit with a brass wave.']
    ]
 }
];
const CREW_ROSTER=[...CREW_CAST,...CREW_PARTNERS];
const crewRole=a=>a.role??a.slot;
const crewPartner=a=>crewRole(a)>=4&&crewRole(a)<8;
const crewCharacter=i=>i===8?CREW_KEEPER:CREW_ROSTER[i];
const crewBio=a=>crewCharacter(crewRole(a));
const crewActorRole=(hand,i)=>i+((hand>>i)&1)*4;
const crewHandArms=(book,role)=>role>=4?book?.otherArms:book?.arms;
const crewRoleArm=(book,role)=>role===8?+(!!book?.crane?.home&&!!book.crane.guest):crewHandArms(book,role)?.[role%4]||0;
const crewOwner=(q,e)=>(q.people||q.roster)[e.ownerRole??e.role??e.slot];
const crewRanged=a=>crewRole(a)===1||crewRole(a)===6;
const crewTwoHands=a=>[2,4,7].includes(crewRole(a));
const crewMoveTable=a=>crewRole(a)===8?CREW_KEEPER_MOVES:crewPartner(a)?CREW_OTHER_MOVES[a.slot]:CREW_MOVES[a.slot];

function crewBindVitals(other,lead){
 for(const key of ['hp','max','energy','burstWait','rushWait','dodgeLock','evade']){
    Object.defineProperty(other,key,{enumerable:true,get(){return lead[key];},set(n){lead[key]=n;}});
 }
}
function crewRoster(q,pos,hand){
 q.hand=0;
 q.roster=q.heroes.slice();
 q.reserve=q.heroes.map((lead,i)=>{
    const other=crewActor(i,pos,q.book,q.level,i+4);
    // Avoid a per-step sync race if the reserve lands a blow or
    // drinks a potion in the same tick as the new lead.
    crewBindVitals(other,lead);
    q.roster.push(other);
    return other;
 });
 for(let i=0;i<4;i++)if(hand>>i&1)crewFlipHand(q,i);
}
function crewFlipHand(q,i){
 const current=q.heroes[i];
 q.heroes[i]=q.reserve[i];q.reserve[i]=current;
 q.hand^=1<<i;
}
function crewHandoff(q){
 if(q.ember)return false;
 const i=q.front,b=q.reserve[i];
 if(q.tagCool||b.entry||b.stay||b.action||b.hp<=0)return false;
 return crewTag(q,i,false,true);
}
