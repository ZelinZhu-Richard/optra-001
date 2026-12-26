/* The reverse of the ascent map. A compass rose, soundings and four colour
   plates taken from the exact edges that Tuck can walk on. */
function chartLimit(layer=currentLayer){
 return layer==='sea'||layer==='air'&&tideOpen()&&(offshore()||journal.sea.stations.length)?CHARTX:MAPX;
}
const frameMap=(zoom=1,x=0,z=0)=>mapWindow(zoom,x,z,chartLimit());
function compassRose(c,x,z,r,spin){
 c.save();c.translate(x,z);
 c.strokeStyle='#244555';c.lineWidth=2;
 c.beginPath();c.arc(0,0,r*.71,0,TAU);c.stroke();
 c.beginPath();c.arc(0,0,r*.63,0,TAU);c.stroke();
 for(let i=0;i<32;i++){
   const k=i%8;
   c.beginPath();
   c.moveTo(0,-r*.703);c.lineTo(0,-r*(k%4===0?.881:.78));c.stroke();
   if(i%4===0){
     const a=r*(i===0?1.29:k?.51:.971);
     c.fillStyle=i===0?'#ad3826':'#244555';
     c.beginPath();c.moveTo(-r*.177,0);c.lineTo(0,-a);c.lineTo(r*.177,0);c.fill();
     c.fillStyle='#fff7db';
     c.beginPath();c.moveTo(-r*.126,0);c.lineTo(0,.201-a);c.lineTo(0,0);c.fill();
   }
   c.rotate(TAU/32);
 }
 c.beginPath();c.arc(0,0,r*.187,0,TAU);c.fillStyle='#c47829';c.fill();c.stroke();
 c.font='700 23px Body,sans-serif';c.fillStyle='#274859';c.textAlign='center';c.fillText('N',0,-r*1.38);
 c.rotate(spin);
 c.fillStyle='#13696d';
 c.beginPath();c.moveTo(r*.99,0);c.lineTo(r*1.25,-8);c.lineTo(r*1.25,8);c.closePath();c.fill();
 c.restore();
}
function seaPlate(c,S,V,book,preview=false){
 const scale=S/(V.r*2);
 const x=u=>(u-V.x)*scale+S*.5,y=v=>(v-V.z)*scale+S*.5;
 c.save();c.lineJoin=c.lineCap='round';
 c.fillStyle='#b7d1c9';c.fillRect(0,0,S,S);
 const k=TIDE_LIMIT*scale;
 const fade=c.createRadialGradient(x(0),y(0),.18*k,x(0),y(0),k);
 fade.addColorStop(0,'#b8d9d6');fade.addColorStop(.52,'#bfded9');
 fade.addColorStop(.91,'#dce6ce');fade.addColorStop(1,'#d2e3ce');
 c.fillStyle=fade;c.beginPath();c.arc(x(0),y(0),k,0,TAU);c.fill();
 c.strokeStyle='#386b7163';c.lineWidth=1.75;c.setLineDash([14,7,3,7]);c.stroke();c.setLineDash([]);
 if(!preview){
   const step=V.zoom>2?25:50;
   for(let n=-700;n<=700;n+=step){
     c.strokeStyle=n%100===0?'#4279883b':'#42798826';c.lineWidth=1;
     c.beginPath();c.moveTo(x(n),0);c.lineTo(x(n),S);c.moveTo(0,y(n));c.lineTo(S,y(n));c.stroke();
   }
   c.strokeStyle='#56888242';c.lineWidth=1.4;
   c.beginPath();
   for(let i=0;i<16;i++){
     c.moveTo(x(0),y(0));
     c.lineTo(x(TIDE_LIMIT*Math.cos(i*TAU/16)),y(TIDE_LIMIT*Math.sin(i*TAU/16)));
   }
   c.stroke();
 }
 const frame=MAPX*scale;
 c.drawImage(islandPrint(preview?PM:S),x(0)-frame,y(0)-frame,2*frame,2*frame);
 for(const q of ISLES){
   if(Math.abs(q.x-V.x)>V.r+q.extent||Math.abs(q.z-V.z)>V.r+q.extent)continue;
   const found=book.charted.includes(q.name);
   const rim=['#dedb97','#c1dba4','#cab2bb','#c7d6e3'][q.aspect];
   const fill=['#70acba26','#5696b541','#ffefc0','#e6e2a9',found?rim:'#cdcda4',found?'#ffdab0':'#e4d6a1'];
   for(let b=0;b<q.bands.length;b++){
     c.beginPath();let start=1;
     for(const pt of q.bands[b]){
       c[start?'moveTo':'lineTo'](x(pt[0]),y(pt[2]));start=0;
     }
     c.closePath();
     c.fillStyle=fill[b];c.fill();
     c.strokeStyle=b===2?found?'#246757':'#718254':b>2?'#86623c40':'#47899f5b';
     c.lineWidth=b===2?preview?1:1.85:1;
     c.stroke();
   }
   if(found&&!q.id){c.beginPath();c.arc(x(q.x),y(q.z),preview?1.8:6,0,TAU);c.fillStyle='#285541';c.fill();}
 }
 if(book.trail.length){
   c.beginPath();
   for(const a of book.trail)c[a[2]?'moveTo':'lineTo'](x(a[0]),y(a[1]));
   c.lineWidth=preview?3:7;c.strokeStyle='#fff7debf';c.stroke();
   c.lineWidth=preview?1.5:4.1;c.strokeStyle='#165778';c.stroke();
 }
 c.restore();
}
function chartStations(pin,path,V,map,c){
 const log=journal.sea,active=mapGoal();
 if(active&&active!==LAMP){
   const d=[[P.x,P.z],[active.x,active.z]];
   path(d,'#fff7dbd6',6);path(d,'#a4371c',4,[1.6,10]);
 }
 for(const q of seaLegs)pin(q.id,q,ringing(q.station)?'✦':knownStop(q)?'✓':q.seal,q.ink);
 const [px,py]=map(P.x,P.z);
 const taken=[[0,0,150,177],[711,0,896,254],[733,783,896,896],[px-34,py-36,px+34,py+27]];
 if(trip.pin){
   const [u,v]=map(trip.pin.x,trip.pin.z);taken.push([u-43,v-43,u+43,v+43]);
 }
 for(const q of seaLegs){const [u,v]=map(q.x,q.z);taken.push([u-29,v-29,u+29,v+29]);}
 const mark=(u,v,name,size,dy)=>{
    c.font=`italic 600 ${size}px Book,serif`;
    const width=c.measureText(name).width/2+6;
    const x=clamp(u,width+7,889-width);
    const print=y=>{
       const x0=x-width,x1=x+width,y0=y-size+2,y1=y+10;
       if(y0<4||y1>892||taken.some(a=>a[0]<x1&&a[1]<y1&&a[2]>x0&&a[3]>y0))return false;
       paperLabel(c,x,y,name,size);taken.push([x0,y0,x1,y1]);return true;
    };
    if(Math.abs(u-x)>width||v<-5||v>901)return;
    print(v+dy)||print(v-dy+size*.65);
 };
 for(const q of seaLegs){
    mark(...map(q.x,q.z),q.title,34,q.station==='hush'?-45:64);
 }
 mark(...map(0,-30),'Mount Quire',32,(trip.focus==='lamp'&&V.zoom===1)?62:0);
 for(const q of ISLES)if(!q.id){
   const [a,b]=map(q.x,q.z),r=q.r*.713*V.zoom;
   taken.push([a-r,b-r,a+r,b+r]);
 }
 for(const q of ISLES)if(!q.id&&(log.charted.includes(q.name)||V.zoom>1)){
   const [a,b]=map(q.x,q.z);
   mark(a,b,q.name,27,q.r*V.zoom*.673+30);
 }
}
const shoreHint={
 bell:'The bronze bell stands on the hill above a wide beach. Approach the pale sand on the north side.',
 glass:'A mirror turns above the green cliffs. Land on the western beach and follow the strip of grass.',
 rook:'Basalt columns guard the western cliffs. Head for the gap on the east beach.',
 hush:'A red and white tower watches the north. Approach the island from the south.'
};
const tideDistance=d=>d<1000?Math.round(d)+' m':(d/1000).toFixed(1)+' km';
function tideLegend(){
 const log=journal.sea,which=pilotStop(trip.focus),q=mapGoal(),pinned=trip.focus==='mark'&&q;
 const landed=which&&knownStop(which);
 const head=pinned?q.title:which?which.title:'The Tide Post';
 const sail=key('Press E in open sea to fold a skiff.','Tap Sail in open sea to fold a skiff.');
 const control=key('W fills the sail. Steer with A and D. S brakes.','Push the stick up to sail, left or right to steer, down to brake.');
 let advice=which?shoreHint[which.station]:pinned?'A red dotted line points to your pin.':'Find four stations beyond the reef.';
 if(!offshore()&&!log.launches)advice=sail+' '+(which?advice:'Try South Bell first.');
 else if(landed){
   const tale=seaCalls.get(which.station);
   if(tale){
     const best=bestCall(which.station);
     if(which.station==='hush')advice=best?'The Night Library  ·  '+best.lights+' of 15 stars. Visit the lighthouse to ride again.':
       libraryReady()?'All three notes are ringing. Meet the night ferry at the lighthouse.':callCount()+' of 3 posts awake. '+tale.hint;
     else advice=best?tale.name+'  ·  '+lapTime(best.time)+'  ·  '+best.stars+' of 3 seals. Follow the path up to play again.':tale.hint;
   }else advice='The Nightjar can find this station. Choose Flights to travel here again.';
 }
 else if(!which&&!pinned&&libraryReady()&&!ringing('hush'))advice='Three calls ring out. Follow them north to the Hushlight tower.';
 else if(!which&&!pinned&&log.stations.some(id=>seaCalls.has(id)&&!ringing(id))){
    const c=seaCalls.get(log.stations.find(id=>seaCalls.has(id)&&!ringing(id)));
    advice=c.post.name+' · '+c.hint;
 }
 else if(!which&&!pinned)advice=isSailing()?control+' Leap from the crest of a wave.':
  (canSetSail()?sail+' ':'')+'Walk up to a station to open a flight home.';
 setText('where',head);setText('mission',advice);
 const rows=[];
 const seal=(t,col)=>`<i class="seal" style="--wax:${col}">${t}</i>`;
 if(trip.pin)rows.push(pinRow('mark',seal('×','#ad2719'),'Your pin',spotMeters(trip.pin)));
 for(const s of seaLegs){
   const found=knownStop(s);
   const lit=ringing(s.station);
   rows.push(pinRow(s.id,seal(lit?'✦':found?'✓':s.icon,s.ink),s.title,s.station==='hush'&&lit?'Home':s.station==='hush'&&libraryReady()?'Awake':lit?'Ringing':distanceTo(P,s)<12?'Here':spotMeters(s)));
 }
 $('legend').innerHTML=rows.join('')+finchRow();
 setText('saveStatus',log.charted.length+' of '+ISLES.length+' shores  ·  '+tideDistance(log.distance)+' sailed  ·  '+log.crests+(log.crests===1?' crest leap':' crest leaps'));
 setText('pinHelp',pinned?q.detail+'  ·  '+spotMeters(q):'Tap to set a course. Blue ink traces your wake.');
}
