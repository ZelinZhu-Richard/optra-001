/* The Second Morning. Every station is on the original relief, clear
   of the flue, ferry, letter drops and their unfolding bridges.
   1..6 are paired with MAIL. A party can start at any address. */
const CREW_CARBON=[
 ['First impression',1,164,'snip hound'],
 ['Blotter Fen',-92,75,'!quill hound snip'],
 ['The Dog-Ear',132,75,'!lance kite quill'],
 ['Rain garden',118,-66,'wall !binder snip'],
 ['Sitting Crane',102,-115,'!kite quill lance hound'],
 ['West mill',-122,55,'stamp !snip binder'],
 ['North sorting house',-57,-127,'!wall hound lance quill'],
 ['Salt on the page',-151,-27,'kite kite !binder'],
 ['Runaway scissors',69,136,'snip snip !snip'],
 ['A precarious post',-49,-42,'!lance !kite'],
 ['The high road',53,-20,'!hound hound !quill'],
 ['Night shift',26,-143,'!stamp binder lance'],
 ['A flock of bills',117,10,'quill !quill kite'],
 ['The Second Morning',7,75,'rusk']
];
const CREW_COLOURS=[
 ['Reed',0xa7db66,'Each perfect dodge or parry fills an extra quarter of the ink gauge.'],
 ['Star',0xff972e,'Friendly prints bend toward nearby enemies, following a moving target.'],
 ['Drop',0x59caff,'A successful Overprint heals the party for 16% of maximum health.'],
 ['Wing',0xcd9cff,'Firing Overprint restores your stamina and readies your travel skill.'],
 ['Sun',0xffda54,'Your prints break through front guards and deal double guard damage.'],
 ['Moon',0xff739a,'Turning a hostile print gives all four couriers 40 burst energy.']
];
const CREW_LEADER=13,CREW_QUILL=14;
const crewCarbonSeals=p=>crewCountBits(p.won&126);
const crewFlagship=p=>crewBit(p.won,CREW_LEADER);
function crewCarbonAvailable(p,i){
 if(i===CREW_QUILL)return crewFlagship(p)&&crewCarbonSeals(p)===6&&!p.dawn;
 if(i<0||i>=CREW_CARBON.length||crewBit(p.won,i))return false;
 return i!==CREW_LEADER||crewCarbonSeals(p)>=4;
}
function crewCarbonRoute(q){
 const c=q.carbon,p=c.ledger;
 if(crewCarbonAvailable(p,CREW_LEADER))return CREW_LEADER;
 if(crewCarbonAvailable(p,CREW_QUILL))return CREW_QUILL;
 let target=-1,d=Infinity;
 const h=crewLead(q);
 for(const g of q.field.nests){
    if(!crewCarbonAvailable(p,g.id))continue;
    const score=crewGap(g,h)+Math.abs(g.y-h.y)*.68+(g.id>6?344:0);
    if(score<d){d=score;target=g.id;}
 }
 return target;
}
function crewCarbonAim(q){
 const p=q.carbon.ledger;
 if(p.path<0)return;
 const id=crewCarbonAvailable(p,p.path)?p.path:crewCarbonRoute(q);
 return id===CREW_QUILL?q.field.post:q.field.nests[id];
}
// Only replay letters already earned. A replay never writes a
// completion bit and never consumes the live postman's next notice.
function crewFleetPage(p,id){
 if(!Number.isInteger(id)||!p.visited)return null;
 let kind='';
 if(id===15)kind='call';
 else if(id===0&&p.won)kind='first';
 else if(id>=1&&id<=6&&crewBit(p.won,id))kind='seal';
 else if(id===CREW_LEADER&&crewFlagship(p))kind='dusk';
 else if(id===CREW_QUILL&&p.dawn)kind='dawn';
 return kind?{kind,id,memory:true}:null;
}
function crewCarbonPost(q){
 const f=q.field;
 for(const [id,[name,x,z,spec]] of CREW_CARBON.entries()){
    const list=spec.split(' ').map(key=>({kind:key.replace('!',''),elite:key.startsWith('!'),pos:null}));
    const g={id,name,x,z,y:f.paper.bed(x,z),list,done:crewBit(q.carbon.ledger.won,id),
       awake:false,enemies:[],opened:0,copyAt:0};
    for(const [i,b] of list.entries())b.pos=crewCarbonPlace(f,g,b,i);
    f.nests.push(g);
 }
 const top=f.paper.post||{x:0,z:-45};
 f.post={name:'The last reply',id:CREW_QUILL,x:top.x,y:f.paper.bed(top.x,top.z),z:top.z};
 crewCarbonHoops(f);
}
function crewCarbonPlace(f,g,b,i){
 if(g.list.length===1)return {x:g.x,y:g.y,z:g.z};
 const type=CREW_FOES[b.kind],fly=type.flying||0;
 for(let n=0;n<60;n++){
    const angle=(i+.19)/g.list.length*TAU+n*2.39996323;
    const edge=(g.list.length===2?2.97:4.51)+Math.sin(n*1.731)*2.11+Math.floor(n/12)*.61;
    const x=g.x+Math.sin(angle)*edge,z=g.z+Math.cos(angle)*edge;
    if(g.list.some(t=>t.pos&&crewGap(t.pos,{x,z})<2.78))continue;
    const y=crewQuireNav(f,type,x,z,g.y+fly,2.16);
    if(y==null||Math.abs(y-fly-f.paper.bed(x,z))>.367)continue;
    if(f.paper.slope(x,z)<.81||f.paper.blocks(x,y+type.r+.18,z,type.r*.97))continue;
    if(!fly&&y<f.water(x,z)+.221)continue;
    return {x,y:y-fly,z};
 }
 throw Error('No dry ground for '+b.kind+' at '+g.name);
}
/* Bronze hoops are mooring lines, high enough for the anchor to
   lift its owner onto progressively higher ledges. No floor or solid
   is added to the island. The same line cast tests the entire arc. */
function crewCarbonHoops(f){
 const s=f.paper;
 const ring=(x,z,extra=1.56)=>{
    const y=s.floor(x,z);
    if(y<s.water(x,z)-.43||!Number.isFinite(y)||s.roof(x,y+.143,z,extra+3.08)<extra+3.07)return;
    f.beams.push({id:f.beams.length,x,y:y+extra,z,type:'mast'});
 };
 for(const g of f.nests)ring(g.x,g.z,4.84);
 for(let j=1;j<=5;j++){
    const target=[0,34,60,84,104,118][j];
    for(let i=0;i<12;i++){
       const a=(i+(j%2)*.19)*TAU/12;
       for(let d=129;d>=5;d-=1.85){
          const x=Math.sin(a)*d,z=-45+Math.cos(a)*d;
          const y=s.bed(x,z);
          if(y<target-.7||y>target+3.2||s.slope(x,z)<.84||s.floor(x,z)>y+.56)continue;
          if(!f.beams.some(v=>crewGap(v,{x,z})<11.4))ring(x,z,1.73);
          break;
       }
    }
 }
 for(const [x,z] of [[0,128],[-34,141],[-63,108],[39,149],[85,102],[132,41],[120,-26],
    [115,-97],[67,-125],[-15,-152],[-100,-89],[-145,-64],[-138,18],[-116,78],[-63,44],[34,74]])ring(x,z,3.03);
}
