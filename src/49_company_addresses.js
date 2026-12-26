/* The court tells the story of the last ferry. Bellwater begins with
   the letter Harrow left on the jetty. These are open addresses, not
   stages. A courier can meet a keeper before hearing about their ward. */
const CREW_ADDRESSES=[
 {hero:0,ward:2,isle:2,title:'Two matches',person:'Aunt Coral',keeper:'cinder',arm:'Breadknife',
    note:'The ovens went cold on the night of the flood. One of the loaves is still warm inside. Will you bring it home?',
    slip:'To the baker at Number Nine. I paid for a summer’s worth of bread. Give it to the first hungry child you see.',
    after:'Mother always cut right through the bottom of the loaf. So you’d get a little crust, even if you were last.'},
 {hero:1,ward:4,isle:9,title:'The string',person:'Pip',keeper:'winder',arm:'Swallowtail',
    note:'My brother’s red kite is still circling Needle Point. The mill won’t give it back. He tucked a letter under the tail.',
    slip:'Sen, I got the string round a chimney just like you said. There are twenty of us here. Please send more kites.',
    after:'That’s why he never let go. Every loop I tied, he used to pull another person up.'},
 {hero:2,ward:3,isle:6,title:'A spare line',person:'Headmistress Yen',keeper:'lacquer',arm:'Twin Margins',
    note:'Go to the Last Library. Bring me the final leaf of the school register. One of the children wrote on it in violet.',
    slip:'Someone has to write down the name of the lady writing down our names. It is Miri. She has ink on her nose.',
    after:'I’d left a line for whoever was still out there. How did she know it was for me?'},
 {hero:3,ward:5,isle:14,title:'The paid fare',person:'Pilot Lio',keeper:'toll',arm:'Copper Moon',
    note:'A forged penny has been ringing in the foundry for years. There’s a tiny message stamped on the back.',
    slip:'Orris, I’m very sorry I paid you with the button off your coat. I was seven. Here is a real penny.',
    after:'I cut those buttons off myself. A boat has to take a fare. Those were the rules.'}
];
const CREW_WARD_AT=[-1,-1,0,2,1,3,-1,-1];
const crewBit=(word,i)=>!!(word&1<<i);
const crewCountBits=n=>{let k=0;for(n>>>=0;n;n&=n-1)k++;return k;};
function crewJobPlace(i){
 const ad=CREW_ADDRESSES[i],s=CREW_ISLE[ad.isle];
 return {x:s[2],y:s[4],z:s[3],title:s[1],kind:'keeper',id:i};
}
function crewAddressKnown(p,id){
 return crewBit(p.sent,id)||crewBit(p.held,id);
}
function crewWindMap(i){
 return CREW_ADDRESSES.findIndex(x=>x.ward===i);
}
