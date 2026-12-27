/* A set of eight dies, each no larger than a thumbnail. Locked
   impressions are readable so a courier can plan before travelling. */
const CREW_TRADE_DIES=[
 'M4 18C-4 9 13-2 20 5c7 7-9 20-16 13ZM6 9l4 4m0-8 4 4m0-7 4 4M7 19l13-11',
 'M12 7C1 2-2 23 12 22 25 21 24 4 12 7Zm0 0C8 2 14 0 19 2q-2 5-7 5ZM8 11l-1 3m4-3-1 5',
 'M9 8c-2-8 8-8 6 0 8-6 12 4 4 5 7 6-1 11-5 5-1 8-10 4-7-2-8 3-8-8 0-6L4 6q1-4 5 2Zm1 5a2 2 0 1 0 4 0 2 2 0 0 0-4 0Z',
 'M2 4q6-2 10 2 4-4 10-2v15q-6-2-10 2-4-4-10-2ZM12 6v15M5 8l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1',
 'M12 1l2 8 9 3-9 2-2 9-3-9-8-2 8-3ZM5 4l1 1m12 13 2 2M5 19l1-1M19 5l-1 1',
 'M3 11l6-7 6-1 7 6-4 5-5-4-2 2 2 1-8 9-3-3 8-9-2-2-3 4Z',
 'M12 2l8 6-8 9-8-9Zm0 0v15M4 8h16m-8 9q6 1 3 4-2 2-6 0-3-2-6 0',
 'M2 12q6-11 15-3l5-4v14l-5-4Q8 23 2 12Zm8-5q4 5 0 10M7 11l.1.1M3 21l6-2'
];
function crewPrintStamp(i){
 const hue=crewColorHex(CREW_STAMPS[i].hue);
 return `<svg viewBox="-3 -3 30 30" style="color:${hue}" aria-hidden="true">
    <circle cx="12" cy="12" r="13.27" fill="currentColor" fill-opacity=".105" stroke-dasharray=".36 2.48" stroke-width="2.207"/>
    <path d="${CREW_TRADE_DIES[i]}" transform="translate(2.41,2.41) scale(.8)" stroke-width="1.93"/>
 </svg>`;
}
function crewMapStamps(d,q){
 const camp=q.port||q.carbon,p=camp.log,i=d.stampID||0,s=CREW_STAMPS[i],have=crewBit(p.album,i),wear=crewBit(p.worn,i);
 const total=crewCountBits(p.worn),hot=camp.threat||camp.reward;
 const stop=have||q.carbon?null:crewNearestShop(q,i);
 const full=total===2&&!wear;
 const action=wear?'Remove stamp':full?'Remove a stamp first':'Equip stamp';
 return `<div class="crStampList">
   <div class="crLegend"><b>${crewCountBits(p.album)} / 8 collected</b><small>${total} / 2 equipped</small></div>
   <div class="crStampRack">${CREW_STAMPS.map((s,j)=>{
      const owned=crewBit(p.album,j),on=crewBit(p.worn,j);
      return crewButton('stamp-'+j,crewPrintStamp(j)+(on?crewIcon('ok'):''),
        '','crStampSlot'+(owned?' has':'')+(i===j?' show':''),
        `aria-label="${s.name}${on?', equipped':owned?', stored':', undiscovered'}" title="${s.name}" aria-pressed="${i===j}"`);
    }).join('')}</div>
   <h3>${s.name} <small>${s.time}s</small></h3>
   <p>${s.line}</p>
   ${have?crewButton('wearstamp-'+i,hot?'Leave combat to change':action,wear?'close':'seal','crMain',hot||full?'disabled':''):
      q.carbon?'<p>Visit a '+s.shop.toLowerCase()+' in Bellwater to collect this stamp. Sail from Flyleaf Beach.</p>':crewButton('track-'+(i+9),'Find the '+s.shop.toLowerCase(),'chart','crMain')}
   <p class="crFine">${have?'The entire party shares these stamps in Bellwater and on Mount Quire.':stop?'Nearest counter in '+CREW_QUARTERS[stop.town].name+'. Visit any '+s.shop.toLowerCase()+' for a free stamp.':''}</p>
 </div>`;
}


// Use the very same dies in the fight. No HTML layout while timers run.
let crewDiePaths=null;
function crewStampRow(q,u,cx,ty){
 const p=(q.port||q.carbon).log,wear=p.worn;
 if(!wear)return;
 if(!crewDiePaths)crewDiePaths=CREW_TRADE_DIES.map(path=>new Path2D(path));
 const {c,scale:s}=u,half=(crewCountBits(wear)-1)*.5;
 const size=Math.max(10.6,12.346*s),y=ty-23.36*s;
 let n=0;
 c.save();
 for(let i=0;i<8;i++)if(crewBit(wear,i)){
    const stamp=CREW_STAMPS[i],ink=crewColorHex(stamp.hue);
    const cool=p.cooling[i],all=stamp.time*120;
    const show=cool>0,done=1-cool/all,flash=ss(76,0,all-cool);
    const x=cx+(n++-half)*size*2.493;
    c.save();
    c.translate(x,y);c.lineJoin='round';c.lineCap='round';
    c.fillStyle=show&&!flash?'#0d2039bb':'#0b2436e8';
    const r=size*(.966+.346*flash);
    c.beginPath();c.arc(0,0,r,0,TAU);c.fill();
    c.strokeStyle=show?'#cfdbec8c':ink;c.lineWidth=1.229;c.stroke();
    if(show){
       c.strokeStyle=ink;c.lineWidth=2.073;
       c.beginPath();c.arc(0,0,r,-1.571,TAU*done-1.571);c.stroke();
       crewLabel(c,String(Math.ceil(cool/120)),0,.37,Math.max(11,12.91*s),crewHUDPaper,'center','Body',700);
    }else{
       c.save();const k=size*.0562;
       c.scale(k,k);c.translate(-12,-12);
       c.strokeStyle=ink;c.lineWidth=2.029;c.stroke(crewDiePaths[i]);
       c.restore();
       if(i===3&&(q.port||q.carbon).presses.edition){
          for(let j=0;j<3;j++){
             c.beginPath();c.arc((j-1)*6,-r-3.6,2.341,0,TAU);
             c.fillStyle=j<crewCountBits((q.port||q.carbon).presses.edition)?ink:'#0a203fca';c.fill();
          }
       }
    }
    c.restore();
 }
 c.restore();
}
