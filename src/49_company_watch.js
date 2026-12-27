/* The couriers may run past every patrol. Those they defeat stay
   defeated. Other enemies regroup at their post when the party leaves.
   The sleeping roster stores stations, never skeletons or GPU objects. */
const CREW_PATROLS=[
 ['First collection',0,101,7.18,'snip hound'],
 ['Letter opener',-143,89,16,'snip lance hound'],
 ['Paper tide',141,97,6.24,'lance kite snip'],
 ['Air mail',-146,-80,33,'quill hound kite'],
 ['Exact change',147,-78,11.4,'wall binder snip'],
 ['Forwarded twice',0,-15,15.32,'stamp lance quill'],
 ['A crust for the gulls',-141,184,10.44,'snip quill snip'],
 ['Under the boughs',-206,168,5.93,'hound hound binder'],
 ['The ash watch',-229,22,5.26,'!lance wall'],
 ['The paper boat',139,191,5.02,'kite quill'],
 ['Tree of names',203,161,12.86,'hound snip binder'],
 ['The next page',237,18,6.48,'!binder kite lance'],
 ['Collect the wind',-237,-78,47.4,'wall quill kite'],
 ['West wind',-163,-184,39.76,'!hound hound quill'],
 ['Reel it in',-92,-198,20.74,'!kite binder wall'],
 ['Lost wages',239,-78,8.12,'hound wall lance'],
 ['The fourth toll',226,-150,5.08,'!wall lance'],
 ['Overtime',91,-201,22.84,'!stamp snip binder'],
 ['The second shift',-67,213,7.12,'hound snip'],
 ['Back to port',77,228,6.31,'kite lance']
];
function crewNestPlace(f,g,o,i){
 const a=CREW_FOES[o.kind],radius=g.list.length===1?0:g.list.length===2?2.59:3.938;
 for(let j=0;j<17;j++){
    const dir=(i+.173)/g.list.length*TAU+j*2.4;
    const d=radius+j*.413;
    const x=g.x+Math.sin(dir)*d,z=g.z+Math.cos(dir)*d;
    const y=crewNavHeight(f,a,x,z,g.y+(a.flying||0),1.12);
    if(y===undefined||g.list.some(t=>t.pos&&crewGap(t.pos,{x,z})<2.22))continue;
    return {x,z,y:y-(a.flying||0)};
 }
 throw Error('No room for '+o.kind+' at '+g.name);
}
function crewPortNests(q){
 const p=q.port.log,f=q.field;
 const nest=(id,name,x,y,z,spec,owner=-1)=>{
    const list=spec.split(' ').map(v=>({kind:v.replace('!',''),elite:v.startsWith('!'),pos:null}));
    const g={id,name,x,y,z,list,owner,awake:false,done:false,enemies:[]};
    for(const [i,b] of list.entries())b.pos=crewNestPlace(f,g,b,i);
    f.nests.push(g);
 };
 for(const [i,[label,x,z,y,types]] of CREW_PATROLS.entries())if(!crewBit(p.cleared,i))nest(i,label,x,y,z,types);
 for(const [i,ad] of CREW_ADDRESSES.entries())if(!crewAddressKnown(p,i)){
    const a=crewJobPlace(i);
    nest(100+i,ad.title,a.x,a.y,a.z,ad.keeper,i);
 }
 if(!p.inked)nest(104,'The last correction',0,42,-178,'errata',4);
}
function crewCallWatch(q,g){
 const {level}=q;
 g.awake=true;
 for(const [i,b] of g.list.entries()){
    const o=crewFoe(q,b.kind,b.pos.x,b.pos.z,{ceiling:b.pos.y+.149,elite:b.elite,nest:g.id,
       order:i,yaw:crewYaw(b.pos,crewLead(q)),wait:41+23*i});
    const boss=o.boss>0;
    const h=boss?g.owner===4?[1.21,2.37,4.051]:[1.46,3.625,5.641]:
       g.id===0?[1,1.19,1.78]:[1.13,1.77,2.52];
    o.hp=o.max=Math.round(o.max*h[level]);o.poise*=boss?[1.3,2.03,2.541][level]:1+level*.17;
    o.level*=1+level*(boss?.22:.17);
    if(!boss)crewScout(q,o,g.id===0?2.84:4.74);
    g.enemies.push(o);
 }
}
function crewWakeStreets(q){
 const a=crewLead(q),p=q.port.log;
 let discard=false;
 for(const g of q.field.nests){
    if(g.done||g.owner===4&&crewCountBits(p.sent)<3)continue;
    const range=g.owner>=0?89:52;
    const dist=crewGap(g,a);
    if(!g.awake&&dist<range)crewCallWatch(q,g);
    else if(g.awake&&dist>range+16&&g.enemies.every(o=>!o.hp||crewGap(o,a)>53)){
       for(const o of g.enemies){o.gone=true;o.asleep=true;}
       g.enemies=[];g.awake=false;discard=true;
    }
 }
 if(discard||q.t%240===0)q.foes=q.foes.filter(o=>!o.gone);
}
function crewPortBattle(q){
 const a=crewLead(q),c=q.port,p=c.log;
 c.threat=0;c.boss=null;
 for(const o of q.foes){
    if(o.boss&&!o.archiveGuard)crewWritStep(q,o);
    if(o.hp&&o.aware&&!o.home&&crewGap(a,o)<36&&Math.abs(a.y-o.y)<23){
       c.threat++;
       if(o.boss)c.boss=o;
    }
 }
 if(c.threat)c.clear=0;else c.clear++;
 if(c.threat)q.threat=Math.max(q.threat,69);
 for(const g of q.field.nests){
    if(g.done||!g.awake||g.enemies.some(o=>o.hp>0))continue;
    g.done=true;g.awake=false;c.save=true;
    if(g.owner===-1){
       p.cleared|=1<<g.id;
       crewPortAnnounce(q,'street',g.id);
       crewHealParty(q,156);crewPower(q,14);
       continue;
    }
    if(g.owner===4)p.inked=true;
    else p.held|=1<<g.owner;
    p.path=g.owner===4?p.sent===15?5:crewNextJob(p):g.owner;
    crewPortAnnounce(q,g.owner===4?'inked':'letter',g.owner);
    c.reward={at:q.t+84,id:g.owner};
    for(const h of q.heroes)if(h.hp)crewMend(q,h,Math.round(h.max*.51),true);
    q.shots=q.shots.filter(b=>!b.foe);q.focus=q.soft=0;
 }
 if(c.reward&&!c.threat&&q.t>=c.reward.at){
    const i=c.reward.id;
    c.reward=null;
    crewPortTalk(q,i===4?'inked':'letter',i);
 }
}
function crewSigilWeak(o){
 const spec=CREW_FOES[o.kind];
 if(spec.weak==null)return -1;
 if(o.kind!=='errata')return spec.weak;
 return ((o.glyph||0)+(o.second?2:0))%4;
}
function crewOpenSigil(q,o,a,h){
 if(!q.port||o.boss<2||h.reaction||!h.element||h.key==='chorus'||a.slot!==crewSigilWeak(o))return false;
 if(o.writ?.step||!o.writ||h.passive)return false;
 crewWritBreak(q,o,a);
 const time=o.kind==='errata'?220:463;
 o.inscribed=q.t+time;
 o.glyph=(o.glyph||0)+1;
 if(o.shield)o.shield=Math.max(0,o.shield-Math.round(o.max*.048));
 crewEnergy(a,15);crewPower(q,8);
 crewEvent(q,'unseal',o,{foe:o.id,slot:a.slot,y:o.y+o.height*.596});
 return true;
}
