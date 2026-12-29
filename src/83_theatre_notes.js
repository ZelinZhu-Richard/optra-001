/* The player's own letter stays sealed until it is found. Nothing
   in this little guide can add to the satchel or light a house. */
const toySpan=9;
const toyTimings=[
 [1.34,2.84,4.05,5.99,7.438],
 [1.04,2.63,3.926,5.461,7.426],
 [.741,1.831,3.876,5.116,7.183],
 [.919,2.472,4.328,5.894,7.131],
 [.533,2.021,3.684,5.504,7.361],
 [.672,2.036,3.163,4.797,6.593]
];
const toySites=['Blotter Fen','The Dog-Ear','Vellum Falls','The Inkwell','The Spindle','The Old Post'];
function toyBeat(i,t){
 let j=0;
 for(const at of toyTimings[i])if(t>=at)j++;
 return j;
}
function toyLines(i){
 const k=key;
 const match=k('F','Match'),grab=k('E','Grab'),drop=k('E','Put down');
 return [
    ['Look for a ring of dry paper in the fen.',
     'Stand upwind and strike a match with '+match+'.',
     k('Aim into the hedge. Press F to throw.','Aim into the hedge and tap Throw.'),
     'Wait for the fire to pass.',
     'Walk into the break in the hedge.',
     'Pick up the Reed letter. Gliding in from above works too.'],
    ['Look up under the folded arch.',
     'Stand a few steps back. Light a match with '+match+'.',
     k('Aim high. On the gold diamond, press F.','Aim high. On the gold diamond, tap Throw.'),
     'Keep clear while the string burns.',
     'Wait for the parcel to land, then walk over it.',
     'The Star letter is for the lantern maker.'],
    ['Listen for falling water beyond the rain garden.',
     'Step into the pool below Vellum Falls.',
     'Swim straight into the falling water.',
     'Pass through the curtain. There’s a cave inside.',
     'Climb the shelf on the far side.',
     'Look for the Drop letter on the shelf.'],
    ['Find the glass weight on the northwest shore.',
     'Pick it up with '+grab+'.',
     'Walk into the lake with the weight.',
     'Keep hold of the glass and cross the lake bed.',
     'When you have the Wing letter, drop the weight with '+drop+'.',
     'Swim back to the light.'],
    ['Find the gold stitches on the offshore stack.',
     'Push into the wall to climb. Rest on the gold tab.',
     'Cross to the red bookmark. Stop moving to refill your pleats.',
     'Climb to the blue tab. Blue stitches mean wet rock.',
     'Wait for gold. Climb the last stretch.',
     'Walk across the top to the Sun letter.'],
    ['Find the old chimney on the north slope.',
     'Step under the awning to stay dry.',
     'Use '+match+' to light the grate.',
     k('Press Space to jump, then Space again to glide.','Tap Jump, then tap Open.'),
     'Stay in the hot air until you reach the shelf.',
     'Land on the high shelf. You can also drop in from the roof.']
 ][i];
}
