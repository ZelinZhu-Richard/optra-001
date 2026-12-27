/* The Foldsmith. These are still the eight couriers' own weapons.
   A paper familiar belongs to a pattern, not a portrait on the field.
   Its damage and its colour stay with its maker across tags. */
const CREW_BEAST_TIME=6*CREW_HZ;
const CREW_BEASTS=[
 {name:'Foxfire',animal:'Fox',call:'The fox echoes two light cuts. A heavy hit sends it through the target twice.',tone:0xff572e,
    letter:'I folded a thief to steal back my matches. He brought me a live coal.'},
 {name:'High Perch',animal:'Kestrel',call:'A kestrel hunts from above. A heavy hit calls down three homing feathers.',tone:0x16c9a0,
    letter:'She circles the last house on the cliff. I wonder what they left in the window.'},
 {name:'Twinned Tides',animal:'Carp',call:'Two carp mend the party as they swim. Land a heavy hit to draw a healing figure eight.',tone:0x279bff,
    letter:'The white fish follows the blue. When they turn I forget which is leading.'},
 {name:'Brass Horn',animal:'Ram',call:'The ram cracks a guard on your first strike. A heavy hit sends it charging through shields.',tone:0xffb84e,
    letter:'Her horns are cast from a pair of spare house keys. She opens anything.'},
 {name:'Second Dawn',animal:'Firebird',call:'A firebird copies the heat spent on Flashpoint. A heavy hit turns it into a wider eruption.',tone:0xff4219,
    letter:'We burned the first draft. The second wrote itself in the ash.'},
 {name:'Skimmer',animal:'Dragonfly',call:'The dragonfly echoes air cuts and keeps foes aloft. Land a heavy hit to launch them again.',tone:0x2ef8b1,
    letter:'I sewed a pair of wings to the wind. It asked for two more.'},
 {name:'Night Ferry',animal:'Manta',call:'A manta catches one incoming shot. Land a heavy hit to drop a star, twice as bright with a catch.',tone:0x7884ff,
    letter:'A fish as big as the night sky took my fare and carried me across the moon.'},
 {name:'Bellback',animal:'Tortoise',call:'A tortoise raises a shield. A heavy hit shakes the ground with every blow it absorbed.',tone:0xffba42,
    letter:'It took him a year to reach my door. His back was covered in signatures.'}
];
for(const [i,pattern] of CREW_BEASTS.entries())CREW_ROSTER[i].arms.push([pattern.name,pattern.call]);
// A corrupted high bit must never award a full set.
const crewBeastMask=n=>Number.isInteger(n)&&n>=0&&n<256?n:0;
