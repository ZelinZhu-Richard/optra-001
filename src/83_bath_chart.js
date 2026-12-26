/* Copperplate soundings. North is up. The paper you walk on is turned
   over, so the west face of the mountain lies to starboard on this map. */
const inkBasin=p=>[448+1.851*p.x,448+1.851*p.z];
function bathChoices(d){
 const q=d.q;
 if(q.shell)return ['shell'];
 if(q.run)return ['race'];
 if(q.tow)return ['tow'];
 if(!q.awake)return ['gate','lodge'];
 const sites=['chord','race','tow','shell'];
 if(q.clear)sites.push('lamp');
 return [...sites,...MAIL.map(m=>'low-'+m.id),'lodge','none'];
}
function isWetDone(q,key){
 if(key==='gate')return q.awake;
 if(key==='shell')return q.clear;
 if(key==='lamp')return q.lantern;
 const j=['chord','race','tow'].indexOf(key);
 if(j>=0)return !!(q.flags&1<<j);
 const i=MAIL.findIndex(m=>'low-'+m.id===key);
 return i>=0&&!!(q.houses&1<<i);
}
function shortWet(key){
 if(key.startsWith('low-'))return String(MAIL.findIndex(m=>'low-'+m.id===key)+1);
 return {gate:'I',chord:'C',race:'R',tow:'F',shell:'T',lamp:'L',lodge:'↑',none:'–'}[key];
}
function plateList(w){
 const {d}=w,q=d.q,keys=bathChoices(d);
 const rows=keys.map(key=>{
    const done=isWetDone(q,key),site=whereBelow(d,key);
    return '<button data-wetgoal="'+key+'" aria-pressed="'+(q.focus===key)+'"'+(done?' data-found':'')+'><i>'+
       (done?'✓':shortWet(key))+'</i><span>'+nameBelow(d,key)+'</span><b>'+(site?diveMeters(d,key)+' · '+Math.round(-site.y)+' m deep':'')+'</b></button>';
 }).join('');
 return wetTitle(wetStatus(q),'Dive chart')+wetText(wetAimText(d))+
   '<div class="bathLog">'+rows+'</div>'+wetOptions(wetTicket('resume','Resume',true),
     !q.shell&&wetTicket('guide',q.guided?'Guide on':'Guide off'),wetTicket('back','Back'))+
   wetAside(q.shell?'The winch turns you to face the press.':q.guided?'Hold '+wetGo()+' to follow the dotted course. Steer to take over.':
     'Tap a mark to set your compass. Guide steers around buildings when you drive.');
}
function printBasin(w){
 const {map}=w.d;
 const cv=document.createElement('canvas');cv.width=cv.height=896;
 const c=cv.getContext('2d'),stamp=c.createImageData(896,896),bits=stamp.data;
 const bank=basinFloor;
 for(let y=0;y<896;y++){
    const z=(y-448)/1.851;
    let h=-12;
    for(let x=0;x<896;x++){
       const u=(x-448)/1.851;
       if(u*u+z*z>220*220)continue;
       const bed=-bank(map,u,z),depth=ss(12,126,bed);
       const light=clamp(1.172-(bed-h)*.922,.51,1.44);
       h=bed;
       const bands=Math.floor(bed*.086);
       const rim=1-ss(.172,.817,Math.abs(bed-Math.round(bed*.086)/.086));
       const r=(8+bands*1.17+rim*25)*light;
       const g=(81-65*depth+rim*37)*light;
       const b=(104-55*depth+rim*31)*light;
       const k=(y*896+x)*4;
       bits[k]=r;bits[k+1]=g;bits[k+2]=b;bits[k+3]=255;
    }
 }
 c.putImageData(stamp,0,0);
 const circle=(x,y,r,col,width)=>{
    c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=col;c.lineWidth=width;c.stroke();
 };
 for(let j=1;j<5;j++)circle(448,448,j*92.55,'#ceeacd3c',1.392);
 for(let i=0;i<72;i++){
    c.save();c.translate(448,448);c.rotate(TAU*i/72);
    c.fillStyle=i%3===0?'#ffcf81':'#e3eed6b0';
    c.fillRect(-1.48,-419.68,2.96,i%3===0?15:7.5);
    c.fillStyle='#f9f1b91f';
    if(i%6===0)c.fillRect(-.5,-407,1,407);
    c.restore();
 }
 circle(448,448,411,'#ffd891',2.17);
 circle(448,448,419.63,'#c6995288',1.22);
 c.fillStyle='#ffe1a3';c.textAlign='center';c.textBaseline='middle';c.font='600 25px Body';
 for(const [q,x,y] of [['N',448,13],['E',882,448],['S',448,884],['W',15,448]])c.fillText(q,x,y);
 for(const a of map.walls){
    c.save();c.translate(...inkBasin(a));c.rotate(-a.yaw);c.scale(1.85,1.85);
    c.fillStyle='#5fb7ad6e';c.strokeStyle='#b3e2ca8f';c.lineWidth=.69;
    c.beginPath();
    if(a.round)c.arc(0,0,a.u,0,TAU);else c.rect(-a.u,-a.w,2*a.u,2*a.w);
    c.fill();c.stroke();c.restore();
 }
 const line=(path,color,width)=>{
    c.beginPath();
    for(const [k,p] of path.entries())c[k?'lineTo':'moveTo'](...inkBasin(p));
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
 };
 line(map.arc,'#96ffe8b8',3);
 for(const route of pressureTrace(map,STAT.track))line(route,'#ffbd68a8',2.27);
 return cv;
}
function drawWaterChart(w){
 const cv=$('bathChart'),c=cv.getContext('2d'),{d}=w,{q}=d;
 const {p}=q;
 c.clearRect(0,0,896,896);
 c.drawImage(w.chartCache||(w.chartCache=printBasin(w)),0,0);
 const keys=bathChoices(d);
 const end=whereBelow(d);
 if(end&&!q.shell){
    const path=keelSearch(d.map,p,end);
    c.beginPath();c.moveTo(...inkBasin(p));
    for(const a of path)c.lineTo(...inkBasin(a));
    c.strokeStyle='#fffad6';c.lineWidth=4;c.setLineDash([5,6]);c.stroke();c.setLineDash([]);
 }
 w.goals=[];
 c.textAlign='center';c.textBaseline='middle';c.font='700 24px Body';
 const ring=(x,y,r,stroke,fill,line=3)=>{
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=fill;c.fill();
    c.strokeStyle=stroke;c.lineWidth=line;c.stroke();
 };
 for(const key of keys){
    const goal=whereBelow(d,key);
    if(!goal)continue;
    const [x,y]=inkBasin(goal),focus=key===q.focus;
    const complete=isWetDone(q,key);
    const col=focus?'#ffca60':complete?'#85fbdc':key.startsWith('low-')?'#c4baff':'#fff2bf';
    w.goals.push({key,x,y});
    if(focus)ring(x,y,29,col,'#fcb13a43',2);
    ring(x,y,focus?22:18,col,focus?col:'#071d33');
    c.fillStyle=focus?'#051222':col;
    c.fillText(shortWet(key),x,y+1);
 }
 const [x,y]=inkBasin(p);
 c.save();c.translate(x,y);c.rotate(p.yaw);c.fillStyle='#fc5032';
 c.strokeStyle='#fffae9';c.lineWidth=3;
 c.beginPath();c.moveTo(0,-21);c.lineTo(13,13);c.lineTo(0,7);c.lineTo(-13,13);c.closePath();c.fill();c.stroke();
 c.restore();
 setText('bathScale','Depth contours · 50 m rings · '+Math.round(q.metres)+' m travelled');
}
function boardSelect(w,id){
 if(!bathChoices(w.d).includes(id)||!pointBelow(w.d,id))return;
 if(id==='none')w.d.q.guided=false;
 const pos=$('bathText').querySelector('.bathLog')?.scrollTop||0;
 sfx('pick');saveWater(w);waterPanels(w,false);
 const next=$('bathText').querySelector('.bathLog');
 next.scrollTop=pos;
 const el=next.querySelector('[aria-pressed=true]');
 el?.focus({preventScroll:true});
 if(el)el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
}
$('bathChart').addEventListener('click',e=>{
 const w=diving;
 if(!w||w.part!=='chart'||!w.goals)return;
 const box=e.currentTarget.getBoundingClientRect();
 const x=896*(e.clientX-box.left)/box.width,y=896*(e.clientY-box.top)/box.height;
 let best=null,r=49;
 for(const q of w.goals){
    const range=Math.hypot(x-q.x,y-q.y);
    if(range<r){r=range;best=q;}
 }
 if(best)boardSelect(w,best.key);
});
