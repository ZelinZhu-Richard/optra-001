/* Each stolen seal has an elemental pair. The two couriers may
   arrive in either order. A reflected impression tears the same
   paper, and ordinary attacks still wear it away. */
const CREW_COUNTERS=[-1,0,4,1,3,2,5];
function crewEmboss(q,g){
 g.plate=null;
 if(g.id===0||g.id>6&&g.id!==CREW_LEADER)return;
 const captain=g.id===CREW_LEADER,off=crewCarbonSeals(q.carbon.ledger);
 g.plate={next:0,closed:false,broken:0,active:-1,n:0,
    types:captain?[off%6,(off+3)%6,(off+1)%6,(off+4)%6]:[CREW_COUNTERS[g.id]],
    threshold:captain?[1,.749,.542,.273]:[1]};
 crewEmbossNext(q,g);
}
function crewEmbossNext(q,g){
 const b=g.plate;
 if(!b||b.n>=b.types.length||q.t<b.next)return;
 const owner=g.enemies[0];
 if(g.id===CREW_LEADER&&(!owner?.hp||owner.hp/owner.max>b.threshold[b.n]||owner.open))return;
 b.closed=true;b.active=b.types[b.n++];b.since=q.t;
 for(const o of g.enemies)if(o.hp)o.plate=b;
 if(b.n>1)crewEvent(q,'lacquer',owner,{foe:owner.id,pair:b.active});
}
function crewEmbossFactor(q,o,h,a){
 if(!o.plate?.closed||h.kind==='overprint'||h.kind==='shell'||h.kind==='counter')return 1;
 if(h.element&&!h.reaction){
    const pair=CREW_PAIRS[o.plate.active].pair;
    if(pair.includes(a.slot))return .875;
 }
 if(o.open||h.reaction||o.cracked)return .845;
 return [.758,.515,.389][q.level];
}
function crewEmbossBreak(q,o,a,pair=-1){
 const b=o?.plate;
 if(!b?.closed||pair!==-1&&b.active!==pair)return false;
 const g=q.field.nests[o.nest],c=q.carbon;
 b.closed=false;b.broken++;b.next=q.t+368;
 for(const enemy of g.enemies){
    if(!enemy.hp)continue;
    enemy.shield=0;enemy.cracked=Math.max(enemy.cracked,326);
    if(!enemy.open)crewCrack(q,enemy,a,enemy.poise*(enemy.boss?.421:.815));
 }
 c.ink=100;
 crewPower(q,12);
 for(const slot of CREW_PAIRS[b.active].pair)crewEnergy(q.heroes[slot],15);
 crewEvent(q,'unfold',o,{foe:o.id,slot:a.slot,pair:b.active});
 crewCarbonAnnounce(q,'tear',b.active);
 return true;
}
