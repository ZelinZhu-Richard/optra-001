/* The civilian map uses the same plan polygons as street collision.
   Bells remain real buttons. Touch, pointer and gamepad share the
   atlas without needing to hit-test small painted symbols. */
const crewAtlasX=x=>(x+360)/7.2;
const crewAtlasY=z=>(z+360)/7.2;
function crewMapDraw(d){
 const sheet=$('crWaterMap');
 if(!sheet||!d.q?.port)return;
 const width=Math.min(1840,Math.max(768,Math.ceil(sheet.clientWidth*devicePixelRatio)));
 const c=sheet.getContext('2d'),q=d.q,p=q.port.log,f=q.field,hero=crewLead(q);
 sheet.width=sheet.height=width;
 c.scale(width/720,width/720);c.translate(360,360);
 const wash=c.createLinearGradient(0,-319,0,296);
 wash.addColorStop(0,'#15455b');wash.addColorStop(.488,'#246477');wash.addColorStop(1,'#0f354c');
 c.fillStyle=wash;c.fillRect(-360,-360,720,720);
 const line=(a,b,color,w)=>{
    c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.strokeStyle=color;c.lineWidth=w;c.stroke();
 };
 const disc=(x,y,r,color)=>{
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=color;c.fill();
 };
 c.lineJoin='round';c.lineCap='round';
 for(let x=-350;x<=350;x+=50){
    line([x,-360],[x,360],'#a6dae515',.8);line([-360,x],[360,x],'#a6dae515',.8);
 }
 const polygon=(s,fill,edge,weight=1,dy=0)=>{
    c.beginPath();
    for(const [u,v] of s.poly)c.lineTo(s.x+u,s.z+v+dy);
    c.closePath();
    if(edge){c.lineWidth=weight;c.strokeStyle=edge;c.stroke();}
    if(fill){c.fillStyle=fill;c.fill();}
 };
 const land=f.solids.filter(s=>['island','plaza','shoal','gallery','jetty','garden'].includes(s.kind));
 for(const [n,colour] of [[38,'#50abaf23'],[23,'#69d6c629'],[11,'#75c3b656'],[2.7,'#dfebcb95']])
    for(const s of land)polygon(s,null,colour,n);
 for(let i=0;i<323;i++){
    const x=hash2(i,532)*628-314,y=hash2(i,213)*624-337;
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+2,y+1.7,x+4,y);
    c.quadraticCurveTo(x+6,y+1.7,x+8,y);c.lineWidth=1;c.strokeStyle='#fee9b942';c.stroke();
 }
 const ordered=f.solids.filter(s=>!s.off&&s.kind!=='trunk'&&s.y>f.sea-.73).sort((a,b)=>a.y-b.y);
 const waterline=ordered.filter(s=>s.kind==='viaduct'||s.kind==='bridge');
 for(const s of land)polygon(s,'#14344a',null,0,4.11);
 for(const s of ordered){
    const ink=crewColorHex(CREW_QUARTERS[s.town]?.ink||0xc18540);
    const fill=({seal:'#ecbd65',tiles:ink,pond:'#57a9a6',leaves:'#67a48a',garden:'#86b293',
       bridge:'#d1ab72',viaduct:'#f8e4b1',shoal:'#79b6af',island:'#d6c997',house:'#c68359',tower:'#6a6044',
       crown:ink,plaza:'#f0daa9',pier:'#ecf5d7',jetty:'#ad7c52',lift:'#d67233'})[s.kind]||'#cdab78';
    polygon(s,fill,s.kind==='leaves'?'#4a7e67':'#976a4dc9',.994);
 }
 for(const s of waterline){
    c.setLineDash([2,3]);
    const [a,b,c1,l]=s.poly;
    line([s.x+(a[0]+l[0])*.5,s.z+(a[1]+l[1])*.5],[s.x+(b[0]+c1[0])*.5,s.z+(b[1]+c1[1])*.5],'#a3764e',.889);
    c.setLineDash([]);
 }
 for(const [index,[,x,z]] of CREW_PATROLS.entries()){
    if(crewBit(p.cleared,index))continue;
    disc(x,z,4.53,'#642031');disc(x,z,3.245,'#ee6249');
 }
 // A line of folded marks points towards a letter between bells.
 const aim=q.archive.mode==='idle'?crewPortAim(q):q.archive.mode==='hunt'?crewArchiveNearest(q):q.archive.pose;
 if(aim){
    const angle=crewYaw(hero,aim);
    for(let i=14;i<crewGap(hero,aim)-9;i+=11){
       const pt=crewPolar(hero,angle,i);
       disc(pt.x,pt.z,2.66,'#1e2738c9');disc(pt.x,pt.z,1.832,'#ffe789');
    }
    c.beginPath();c.arc(aim.x,aim.z,19.47,0,TAU);c.lineWidth=2.513;c.strokeStyle='#ffdf69';c.stroke();
 }
 const named=(label,x,y)=>{
    c.font='600 15.6px Deck,Georgia,serif';c.textAlign='center';c.lineWidth=4.016;
    c.strokeStyle='#0c2b42';c.strokeText(label,x,y,145);c.fillStyle='#fff2cd';c.fillText(label,x,y,145);
 };
 for(let i=0;i<8;i++){
    const stop=f.stops[i],y=stop.z+(i===7?-29:34);
    named(['First Ferry','Market','Cinder','Ink Gardens','Kiteworks','Brass Basin','Four Corners','Grand Press'][i],stop.x,y);
 }
 for(let i=0;i<4;i++){
    const x=crewJobPlace(i);
    if(!crewAddressKnown(p,i))named(CREW_FOES[CREW_ADDRESSES[i].keeper].name,x.x,x.z+31);
 }
 // Record the walker on the same chart as the actual quays. The
 // button lives to one side so it cannot cover the First Ferry bell.
 const m=q.archive.pose;
 c.save();c.strokeStyle='#f8dc8aae';c.lineWidth=1.67;c.setLineDash([6,5]);
 c.beginPath();
 for(let i=0;i<=104;i++){
    const pt=crewArchiveCourse(CREW_ARCHIVE.lap*i/104);c.lineTo(pt.x,pt.z);
 }
 c.stroke();c.restore();
 for(const l of q.archive.legs){
    line([m.x,m.z],[l.foot.x,l.foot.z],'#3d2524',4.18);
    line([m.x,m.z],[l.foot.x,l.foot.z],'#ffc65c',1.91);
    disc(l.foot.x,l.foot.z,2.8,'#f0522d');
 }
 polygon(q.archive.roof,'#9c3821','#ffcd68',2.17);
 for(const j of [-1,1]){
    const p=crewArchiveWorld(m,j*5,0,-3);
    disc(p.x,p.z,3.436,'#ffe8a2');
 }
 line([65,296],[95,296],'#ffe39ab5',1.7);
 named('Octavo',188,301);
 // Compass rose and the current camera bearing.
 c.save();c.translate(-264,-274);
 for(let j=0;j<8;j++){
    c.rotate(Math.PI/4);const r=j%2?24:14;
    c.beginPath();c.moveTo(-4,0);c.lineTo(0,-r);c.lineTo(4,0);
    c.fillStyle=j%2?'#f6cd82':'#c1dfd2';c.fill();
    line([0,0],[0,-r],'#12324d',1.29);
 }
 c.restore();named('N',-264,-304);
 line([203,258],[253,258],'#ffe3a9',2.21);
 line([203,254],[203,262],'#ffe3a9',1.56);
 line([253,254],[253,262],'#ffe3a9',1.56);
 named('50 m',228,247);

}
function crewMapPin(o,id,kind,icon,label,active){
 const css=`left:${crewAtlasX(o.x)}%;top:${crewAtlasY(o.z)}%;`;
 return crewButton(id,'',icon,'crMapPin '+kind+(active?' on':''),
    `aria-label="${label}" title="${label}" style="${css}"`);
}
function crewAtlasPins(q){
 const p=q.port.log;
 const bells=q.field.stops.map((g,i)=>crewMapPin(g,'locate-'+i,'place','bell','Show '+g.name,crewBit(p.bells,i)));
 const keepers=CREW_ADDRESSES.map((ad,i)=>crewAddressKnown(p,i)?'':
    crewMapPin(crewJobPlace(i),'track-'+i,'danger','sword','Follow '+ad.title,p.path===i));
 const extra=crewNextJob(p);
 if(extra>=4){
    const pt=crewPortAim(q,extra);
    keepers.push(crewMapPin(pt,'track-'+extra,'danger','sigil',pt.label,p.path===extra));
 }
 const owl=!q.port.threat&&!q.port.reward&&!q.archive.line&&q.archive.mode==='idle'?
    crewMapPin({x:113,z:296},'archive','danger','octavo','The Walking Archive',!q.port.log.archive.clears):'';
 return bells.join('')+keepers.join('')+owl;
}
function crewMapLetters(q){
 const p=q.port.log,aim=crewPortAim(q),count=crewCountBits(p.sent);
 const steps=CREW_ADDRESSES.map((ad,id)=>{
    const pt=crewPortAim(q,id),selected=pt&&p.path===id;
    const task=pt?pt.label:'Delivered to '+ad.person,top=pt?pt.line:ad.arm;
    return crewButton('track-'+id,`${crewFaceArt(id)}<span><b>${ad.title}</b><em>${task}</em><small>${top}</small></span>${crewIcon(!pt?'ok':selected?'sigil':'right')}`,
       '','crGoal'+(selected?' chosen':''),!pt?'disabled':'');
 });
 const end=crewNextJob(p),done=end===-1,late=end===5||end===6;
 const quest=late?crewPortAim(q,end).label:p.inked?'A light left on':'The last correction';
 const verb=late?crewPortAim(q,end).line:p.inked?'Bellwater restored':count<3?'Return any three letters':'Face Errata';
 return `<div class="crTasks">
   <div class="crLegend"><b>${count} / 4 names</b>
   ${aim?crewButton('track-8','Clear route'):'<small>No route</small>'}</div>
   ${crewArchiveDoor(q,true)}
   ${steps.join('')}
   ${crewButton('track-'+(late?end:4),`<i>${crewIcon(p.inked?'seal':'sword')}</i><span><b>${quest}</b><em>${verb}</em></span>${crewIcon(done?'ok':'right')}`,
    '','crGoal crFinal'+(p.path>=4&&p.path<=6?' chosen':''),done||count<3||p.inked&&!late?'disabled':'')}
 </div>`;
}
function crewMapBells(d,q){
 const n=d.atlasStop,g=q.field.stops[n],p=q.port.log,known=crewBit(p.bells,n);
 const danger=q.port.threat||q.port.reward;
 const label=danger?'Leave combat to travel':!known?'Visit this bell to travel':'Travel to '+g.name;
 return `<div class="crLandings">
   <div class="crTravelStops">${q.field.stops.map((s,i)=>crewButton('locate-'+i,s.name,crewBit(p.bells,i)?'bell':'guard',
     n===i?'chosen':'',`aria-pressed="${n===i}"`)).join('')}</div>
   <h3>${g.name}</h3><p>${CREW_QUARTERS[n].line}</p>
   ${crewButton('travel-'+n,`<b>${label}</b>${crewIcon('right')}`,'','crMain',!known||danger?'disabled':'')}
 </div>`;
}
function crewMapField(q){
 const p=q.port.log,k=padUI?'LS':touchUI?'Art':'C',jump=padUI?'A':touchUI?'Jump':'Space';
 return `<div class="crFieldManual">
   <div class="crLegend"><b>Field arts</b><small>${k}</small></div>
   ${CREW_PASS.map((m,i)=>`<article>${crewFaceArt(i)}<div><b>${m.name}</b><p>${m.tip}</p></div></article>`).join('')}
   <h3>Above the tide</h3>
   <p>Hold ${jump} while moving into a wall to climb. In the air, tap ${jump} to unfold your letter. Blue spirals carry you up.</p>
   <p>At the edge of a fight, use ${padUI?'LS':touchUI?'the prompt':'F'} to catch an updraft if you fall. In Lantern mode this happens automatically.</p>
   <p>Red dots mark uncleared patrols. You’ve cleared ${crewCountBits(p.cleared)} of ${CREW_PATROLS.length}. Approach a bell on foot to restore the whole crew.</p>
 </div>`;
}
function crewAtlasCard(d){
 const q=d.q,p=q.port.log,n=d.travelTab;
 const rising=crewSeaAt(q.clock+10)>q.field.sea;
 const dark=q.climate.night>.53;
 return `<div class="crCartHead">
   ${crewButton('back',padUI?'Back':'Back','back','crBack')}<i></i>
   <span>${crewIcon('bell')}${crewCountBits(p.bells)} / 8</span>
   <span>${crewIcon('wind')}${rising?'Rising tide':'Falling tide'}</span>
   <span>${crewIcon(dark?'sigil':'sun')}${q.climate.rain>.37?'Rain':dark?'Night':'Fair'}</span>
 </div>
 <div class="crChart">
   <div class="crMapPaper">
    <div class="crMapPane">
     <canvas id="crWaterMap" width="960" height="960" role="img" aria-label="Bellwater, with your bearing, route, bridges and nearby islands"></canvas>
     ${n===4?crewBenchPins(q):crewAtlasPins(q)}
     <svg class="crBearing" aria-hidden="true" viewBox="-13 -13 26 26" style="left:${crewAtlasX(clamp(crewLead(q).x,-344,344))}%;top:${crewAtlasY(clamp(crewLead(q).z,-344,344))}%;transform:translate(-50%,-50%) rotate(${-d.view.eye.yaw}rad)">
       <path d="M0-10 8 9 0 5-8 9Z" fill="#fff5da" stroke="#0c223d" stroke-width="2"/><path d="M0-6V4L5 6Z" fill="#2fa89b"/>
     </svg>
    </div>
   </div>
   <div class="crPortLog">
    <h2>Bellwater</h2>
    <div class="crMiniTabs">${['Letters','Bells','Stamps','Guide','Folds'].map((s,i)=>crewButton('chart-'+i,s,'',i===n?'crSelected':'',`aria-pressed="${i===n}"`)).join('')}</div>
    <div class="crScroll">${n===0?crewMapLetters(q):n===1?crewMapBells(d,q):n===2?crewMapStamps(d,q):n===4?crewBenchList(q):crewMapField(q)}</div>
   </div>
 </div>`;
}
