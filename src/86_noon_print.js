/* A two-plate sundial print. Every stroke is local. A letter needs no
   screen capture, stored name, camera, video decoder or network. */
function noonLetterpress(race){
 const page=document.createElement('canvas');
 page.width=1800;page.height=1120;
 const c=page.getContext('2d',{alpha:false}),random=rng(83941+race.level);
 const ink='#12253a',blue='#254568',lapis='#33527b',teal='#0b7879',turq='#73dbbf';
 const red='#b43c22',rust='#872a24',fire='#e55a24',amber='#ffa533',gold='#ffd265',white='#fff1c2',paper='#fff2d4';
 const block=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h);};
 function circle(x,y,r,fill,stroke,b=1){
    c.beginPath();c.arc(x,y,r,0,TAU);
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=b;c.stroke();}
 }
 function poly(points,fill,stroke,b=1){
    c.beginPath();for(let i=0;i<points.length;i++)i?c.lineTo(...points[i]):c.moveTo(...points[i]);
    if(fill){c.closePath();c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=b;c.stroke();}
 }
 function line(x,y,X,Y,col,b=1){poly([[x,y],[X,Y]],null,col,b);}
 function star(x,y,r,col){
    const d=.18*r;poly([[x,y-r],[x+d,y-d],[x+r,y],[x+d,y+d],[x,y+r],[x-d,y+d],[x-r,y],[x-d,y-d]],col);
 }
 function label(s,x,y,font,col=ink,align='left',width=650){
    c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.font=font;c.fillText(s,x,y,width);
 }
 const pt=(a,r)=>[Math.sin(a)*r,-Math.cos(a)*r];
 block(0,0,1800,1120,paper);
 const ground=c.createLinearGradient(0,54,0,1065);
 ground.addColorStop(0,ink);ground.addColorStop(.493,blue);
 ground.addColorStop(.8,'#ab4540');ground.addColorStop(.936,'#f5ae57');
 block(49,49,935,1022,ground);
 c.save();c.beginPath();c.rect(49,49,935,1022);c.clip();
 c.translate(516,503);
 for(let i=0;i<172;i++)star(random()*974-487,random()*816-453,1.2+random()**4*13,i%3?white:gold);
 for(let i=0;i<72;i++){
    const a=i*TAU/72;
    poly([pt(a,320),pt(a-.041,784),pt(a+.016,784)],i%3?'#fff2cb0a':'#fff2cb19');
 }
 circle(0,0,414,null,gold,1.75);
 circle(0,0,387,null,gold,4);
 for(let i=0;i<120;i++){
    const a=i*TAU/120;
    poly([pt(a,395),pt(a,i%10?i%5?404:414:437)],null,gold,i%10?2:4);
    if(i%10===0)star(...pt(a,419),18,white);
 }
 // Three layers of cut and folded flames form a turning mane.
 circle(0,0,335,rust,ink,13);
 for(let j=0;j<3;j++){
    const count=[32,24,20][j],f=TAU/count,r=[376,313,259][j];
    for(let i=0;i<count;i++){
       const a=(i+j*.59)*f;
       const p=pt(a-.512*f,r*.704),q=pt(a+.411*f,r*.782),m=pt(a+.143*f,r*.617);
       const t=pt(a+.227*f,r-((i+j)%2)*r*.088);
       poly([p,t,q,pt(a+.151*f,r*.418),pt(a-.54*f,r*.619)],j===1?rust:red,ink,3);
       poly([p,t,m],j===1?fire:amber);
       poly([p,pt(a-.448*f,r*.812),t],j===1?amber:gold);
       poly([q,t,m],j%2?red:fire);
       poly([m,pt(a-.073*f,r*.849),pt(a+.245*f,r*.776)],j===2?white:gold);
    }
 }
 poly([[0,-234],[118,-55],[71,158],[0,235],[-69,152],[-113,-54]],ink);
 // Brow, ear, whisker, cheek and muzzle share the same centre crease.
 for(const d of [-1,1]){
    c.save();c.scale(d,1);
    poly([[0,-238],[85,-134],[175,-208],[192,-124],[156,-42],[214,8],[143,66],[167,112],[89,136],[0,249]],ink,white,5);
    poly([[64,-121],[166,-184],[171,-131],[129,-54]],gold);
    poly([[115,-115],[160,-152],[148,-83]],rust);
    poly([[0,-225],[82,-115],[0,-39]],d>0?blue:lapis);
    poly([[0,-39],[82,-115],[149,-59],[189,2],[94,-15]],d>0?lapis:blue);
    poly([[78,-115],[145,-62],[51,-80],[0,-37]],teal);
    poly([[0,173],[89,110],[0,235]],lapis);
    poly([[0,-151],[44,-83],[0,-12]],d<0?white:gold);
    poly([[0,-119],[18,-78],[0,-45]],amber);
    poly([[13,-11],[163,-52],[75,3]],gold,ink,3);
    poly([[34,-8],[118,-24],[72,2]],white);
    poly([[65,-11],[84,-16],[76,0]],ink);
    poly([[22,6],[137,-18],[75,20]],ink);
    poly([[94,11],[182,14],[87,76],[50,51]],blue);
    poly([[51,8],[73,14],[96,51],[149,91],[78,62]],turq);
    poly([[91,44],[104,60],[93,57]],white);
    poly([[25,30],[81,70],[97,123],[40,164],[0,150],[0,93]],white,ink,3);
    poly([[29,60],[80,73],[93,121],[68,92],[33,84]],gold);
    poly([[0,-11],[27,16],[38,74],[0,113]],d===1?blue:lapis);
    poly([[0,79],[45,72],[0,112]],ink);
    poly([[0,78],[34,74],[0,86]],teal);
    poly([[0,143],[48,132],[28,151],[0,148]],ink);
    for(let j=0;j<3;j++){
       line(48,103+j*12,216,65+j*43,ink,6);
       line(48,101+j*12,216,63+j*43,white,2.8);
    }
    c.restore();
 }
 star(0,-79,24,white);
 // Folded ship and the strip of moonlit water.
 block(-500,418,1000,203,ink);
 for(let i=0;i<232;i++){
    const y=random()*173+417,x=(random()-.5)*1040;
    if(y>473&&y<533&&Math.abs(x)<217)continue;
    line(x,y,x+6+random()*48,y,Math.abs(x)<34+random()*113?gold:i%2?blue:'#255269',1+random()*2.9);
 }
 c.translate(-9,412);c.save();c.scale(.874,.874);
 poly([[-101,-12],[103,-12],[61,21],[-63,21]],rust,ink,3);
 poly([[-98,-10],[100,-10],[35,4],[-61,7]],gold);
 poly([[-22,-134],[-22,-20],[-108,-20]],white,ink,3);
 poly([[-22,-133],[-22,-20],[-49,-20]],gold);
 poly([[-13,-147],[91,-19],[-13,-19]],fire,ink,3);
 poly([[-11,-140],[62,-20],[-11,-20]],white);
 star(5,-47,13,red);
 line(-18,-155,-18,0,ink,3);poly([[-18,-154],[-72,-146],[-18,-137]],red);
 c.restore();label('F L Y L E A F    B E A C H',6,91,'700 27px Body',white,'center');
 c.restore();
 for(let i=59;i<1070;i+=30)line(1020,i,1020,i+12,'#967c56',1.61);
 noonTypeplate(race,{c,block,circle,line,poly,label,star,ink,blue,teal,red,white,gold,paper});
 for(let i=0;i<17200;i++){
    const x=random()*1800,y=random()*1120;
    block(x,y,random()*2+.5,random()*1.7+.4,i%2?'#fff4cb21':'#231b300f');
 }
 return page;
}
function noonTypeplate(race,tools){
 const {c,block,circle,line,poly,label,star,ink,blue,teal,red,white,gold,paper}=tools;
 const x=1083,r=1735;
 label('D E C K L E     /     S U N D I A L   P O S T',x,101,'700 24px Body',teal);
 line(x,150,r,150,ink,3);line(x,160,r,160,ink,1.3);
 label('The Lion at Noon',x,249,'italic 600 108px Book',ink);
 label(noonRules[race.level].name.toUpperCase()+'    /    THREE SEALS',x,340,'700 29px Body',red);
 label((race.ticks/120).toFixed(2)+' s',x-4,439,'600 131px Book',ink,'left',429);
 for(let i=0;i<5;i++){
    const a=i*TAU/5;
    star(1637+57*Math.sin(a),431-57*Math.cos(a),21,race.marks&1<<i?red:'#ceb694');
 }
 circle(1637,431,93,null,red,3);circle(1637,431,86,null,red,1.5);
 label(String(noonMedals.filter((_,i)=>race.marks&1<<i).length),1637,431,'600 54px Book',red,'center');
 line(x,553,r,553,ink,2);
 for(let i=0;i<3;i++){
    const y=598+i*72;
    circle(x+17,y,17,i===0?gold:ink,ink,2);
    if(i===1)circle(x+25,y-4,12,paper);
    if(i===2)star(x+17,y,11,white);
    label(noonActs[i],x+57,y,'600 36px Body',ink);
    label((race.gates[i]/120).toFixed(2)+' s',r,y,'700 34px Body',teal,'right');
 }
 // A descending ink line, one stair for every landed shot.
 const len=r-x,low=889,high=811;
 line(x,low,r,low,ink,1.3);
 const times=race.times,point=(t,i)=>[x+len*t/race.ticks,high+(low-high)*i/times.length];
 const path=[point(0,0)];
 for(let i=0;i<times.length;i++)path.push(point(times[i],i),point(times[i],i+1));
 poly([...path,[x,low]],'#ebcc89');poly(path,null,ink,3);
 for(let i=0;i<3;i++){
    const [px,py]=point(race.gates[i],noonCount(race.level,i+1));
    line(px,high,px,low,red,1);star(px,py,11,red);
 }
 label('Drop this PNG on Deckle’s title screen',x,978,'700 32px Body',teal);
 label('to race the blue mark.',x,1024,'700 32px Body',teal);
}
async function pressNoonLetter(race){
 const packet=noonPrintPack(race);
 if(!packet)throw Error('Incomplete sundial');
 const sheet=noonLetterpress(race);
 const img=await new Promise(done=>sheet.toBlob(done,'image/png'));
 if(!img)throw Error('Could not print');
 const bytes=stampPng(new Uint8Array(await img.arrayBuffer()),packet);
 if(!readPaperPng(bytes,cardTapeLimit,readPressTape)?.noon)throw Error('Invalid letter');
 return new Blob([bytes],{type:'image/png'});
}
async function saveNoonLetter(button,race){
 if(!race||button.disabled)return;
 const note=$('hourPrintNote');
 button.disabled=true;note.hidden=false;note.textContent='Printing your duel…';
 try{
    const file=await pressNoonLetter(race);
    if(!note.isConnected)return;
    const link=document.createElement('a'),url=URL.createObjectURL(file);
    link.href=url;link.download='Deckle-The-Lion-at-Noon-'+(race.ticks*STEP).toFixed(2)+'s.png';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    note.textContent='PNG ready. Drop it on the title screen to race this time.';
 }catch{note.textContent='Couldn’t print. Try again.';}
 finally{button.disabled=false;}
}
