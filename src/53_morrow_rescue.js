/* A second chance at the two knots from the film. Use the same moves,
   hit tests and clock as Vesper's post. Only this copy has short cords.
   The opening and the race keep their own records. */
function morrowTether(grade,q){
 const d=newDuel(0,0);
 d.dawn={side:q.side,save:q.save,roll:grade};
 d.card={...d.card,hp:240,poise:70,shift:.55};
 d.b.hp=d.card.hp;
 d.p.ink=grade===2?100:grade===1?60:d.p.ink;
 return d;
}
function morrowSwing(){
 return {x:0,y:groundAt(0,187),z:187,dive:1,tick:0,roll:0};
}

function morrowSilverWing(d){
 const q=d.dawn;
 return !!(q&&d.outcome==='won'&&q.save===2&&(q.roll===null||q.roll===2)&&d.record.damage===0);
}
function morrowEncore(d){
 if(!d.dawn||d.outcome!=='won')return 'retry';
 if(d.dawn.save!==2)return 'beat';
 if(d.dawn.roll!==null&&d.dawn.roll!==2)return 'swing';
 return 'retry';
}
