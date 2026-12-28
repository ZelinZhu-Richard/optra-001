/* Airmail. The flight itself is the address. The five colours and the
   crease pattern mirror the heron you can walk on in Pale Finch. */
function wingLetterpress(race){
 const {best,trace:g}=race,cv=document.createElement('canvas');
 cv.width=1800;cv.height=1120;
 const c=cv.getContext('2d',{alpha:false}),ran=rng(574033);
 const navy='#16344a',cream='#fff4dc',gold='#f5b049',teal='#086e72',red='#b8331e';
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
 function draw(points,fill=null,stroke=null,width=1){
    c.beginPath();for(const [i,[x,y]] of points.entries())i?c.lineTo(x,y):c.moveTo(x,y);
    if(fill){c.closePath();c.fillStyle=fill;c.fill();}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
 }
 function disc(x,y,r,col){c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill();}
 function type(text,x,y,font,color=navy,align='left'){
    c.textBaseline='middle';c.textAlign=align;c.font=font;c.fillStyle=color;c.fillText(text,x,y);
 }
 function star(x,y,r,color){
    draw(Array.from({length:10},(_,i)=>{
       const a=i*TAU/10,d=i%2?.46*r:r;
       return [x+Math.sin(a)*d,y-Math.cos(a)*d];
    }),color);
 }
 rect(0,0,1800,1120,cream);
 airmail(c,1800,1120,19);
 c.lineCap=c.lineJoin='round';
 const grad=c.createLinearGradient(0,47,0,1074);
 grad.addColorStop(0,'#c4dbd2');grad.addColorStop(1,'#88bbb7');
 rect(52,54,975,1012,grad);
 c.save();c.beginPath();c.rect(53,55,973,1010);c.clip();
 for(let i=0;i<750;i++){
    const x=ran()*975+51,y=ran()*1011+54,v=9+ran()*17;
    draw([[x-v,y+4],[x-v*.45,y],[x,y+5],[x+v*.49,y],[x+v,y+4]],null,'#11647d19',1.9);
 }
 c.save();c.translate(539,563);
 for(let i=1;i<8;i++){
    c.beginPath();c.arc(0,0,91*i,0,TAU);c.strokeStyle='#ffffed70';c.lineWidth=i%3===0?3.2:1.4;c.stroke();
 }
 for(let i=0;i<72;i++){
    const a=i*TAU/72,x=Math.sin(a),y=Math.cos(a);
    draw([[x*419,y*419],[x*458,y*458]],null,i%3?'#1b677252':'#ffffec89',i%3?1.46:3.5);
 }
 const white='#fff9dc',body='#1b4257';
 // The spine divides the jade and vermilion wings.
 c.save();c.rotate(-.107);c.scale(.934,.934);
 c.shadowColor='#17385249';c.shadowBlur=12;c.shadowOffsetY=19;
 for(const sign of [-1,1]){
    c.save();c.scale(sign,1);
    draw([[0,-94],[146,-152],[301,-140],[467,-44],[391,50],[158,80],[40,109]],navy);
    c.restore();
 }
 draw([[0,-442],[38,-248],[72,-86],[33,138],[40,368],[0,447],[-40,368],[-33,138],[-72,-86],[-38,-248]],navy);
 c.shadowColor='transparent';
 for(const sign of [-1,1]){
    c.save();c.scale(sign,1);
    const wing=sign===-1?teal:red,shine=sign===-1?'#168f8b':'#db5330';
    for(let j=11;j>=0;j--){
       const x=41+j*32,h=-97-Math.sin(j*.271)*59+j*j*.301;
       const y=104-j*6+Math.sin(.33*j)*25,l=x+94-j*.44;
       draw([[x-6,h],[x+33,h-9],[l,y-51],[l+5,y+14],[x+28,y-32]],navy,cream,2.23);
       draw([[x+2,h+8],[x+34,h],[l+1,y+4],[x+26,y-33]],shine);
       draw([[x+26,h+12],[l+1,y+4],[x+26,y-33]],wing);
       draw([[x+14,h+18],[x+26,h+9],[x+40,h+41]],gold);
       draw([[x+19,h+47],[l-14,y-19],[x+28,y-49]],white);
    }
    draw([[20,-63],[159,-113],[302,-103],[440,-54],[300,-44],[198,-51],[56,-17]],white,navy,3);
    draw([[20,-30],[278,-65],[137,-21],[41,3]],gold);
    c.restore();
 }
 draw([[0,-434],[34,-194],[71,-68],[33,134],[38,362],[0,428],[-38,362],[-33,134],[-71,-68],[-34,-194]],white);
 for(let i=-4;i<=5;i++){
    const y=i*55+19;
    draw([[-29,y-11],[0,y+13],[29,y-11],[0,y+26]],body);
    disc(0,y-13,5,gold);
 }
 draw([[-14,-337],[0,-434],[14,-337]],gold);
 for(const s of [-1,1]){
    disc(s*12,-308,7,navy);
    draw([[s*18,193],[s*5,360],[s*31,330]],teal);
 }
 disc(0,0,65,body);disc(0,0,58,gold);disc(0,0,52,body);star(0,0,43,white);
 c.restore();c.restore();
 // Faint wind lines point to the three measured interception times.
 const path=[];
 for(let j=0;j<g.path.length;j+=3){
    path.push([539+.466*g.path[j+1],563-.485*g.path[j]-.176*g.path[j+2]]);
 }
 path.push([539,563]);
 draw(path,null,cream,12);
 draw(path,null,red,6.2);
 c.setLineDash([4,14]);draw(path,null,'#ffd778',3.2);c.setLineDash([]);
 for(let i=0;i<3;i++){
    const q=tracePlace(g,g.splits[i]*STEP),x=539+q.d*4.66,y=563-q.a*4.85-q.h*1.76;
    disc(x,y,35,cream);disc(x,y,30,red);
    type('ⅠⅡⅢ'[i],x,y+2,'700 29px Body',cream,'center');
 }
 c.restore();c.strokeStyle=navy;c.lineWidth=3.5;c.strokeRect(53,55,973,1010);
 type('PALE  FINCH     /     05',92,110,'700 25px Body',navy);
 type('The Unsent',965,1003,'italic 600 47px Book',navy,'right');
 const x=1100,end=1718;
 type('D E C K L E     ✦     A I R M A I L',x,114,'700 24px Body',red);
 type('Wing to Wing',x-5,221,'italic 600 90px Book');
 type('Three swifts, one letter glider.',x,309,'500 36px Body',teal);
 rect(x,370,end-x,2,navy);
 type('TIME  TO  RETURN',x,422,'700 24px Body');
 type(best.toFixed(2)+' s',x-2,518,'600 116px Book',red);
 const precision=Number(!!(g.eyes&1))+Number(!!(g.eyes&2))+Number(!!(g.eyes&4));
 const stars=1+Number(best<=silkPar)+Number(precision===3);
 for(let i=0;i<3;i++)star(1573+i*59,518,27,i<stars?'#cc7715':'#d9caa4');
 for(let i=0;i<3;i++){
    const y=653+i*78;
    rect(x,y-39,end-x,1.4,'#17495e6c');
    disc(x+23,y,21,i===1?teal:red);
    type('ⅠⅡⅢ'[i],x+23,y,'700 20px Body',cream,'center');
    type(silkNests[i].name,x+67,y+2,'600 36px Book');
    if(g.eyes&(1<<i))type('Perfect',1425,y,'600 27px Body',teal,'center');
    type((g.splits[i]*STEP).toFixed(2)+' s',end,y,'600 30px Body',navy,'right');
 }
 rect(x,850,end-x,2,navy);
 type('Race my flight',x,920,'600 49px Book',red);
 type('Drop this PNG on the Deckle title screen.',x,989,'500 28px Body');
 for(let j=0;j<16000;j++){
    const x=ran()*1800,y=ran()*1120;
    rect(x,y,ran()*3.3+1,ran()*1.7+1,j%2?'#7138120a':'#ffffed16');
 }
 return cv;
}

async function pressWingLetter(race){
 const packet=wingPrintPack(race.best,race.trace);
 if(!packet||!wingPrintRead(packet))throw Error('No flight to post');
 const sheet=wingLetterpress(race);
 const image=await new Promise(done=>sheet.toBlob(done,'image/png'));
 if(!image)throw Error('Could not print');
 const bytes=stampPng(new Uint8Array(await image.arrayBuffer()),packet);
 if(!readPaperPng(bytes,cardTapeLimit,readPressTape)?.wing)throw Error('Unreadable letter');
 return new Blob([bytes],{type:'image/png'});
}
async function saveWingLetter(button){
 const a=unsent.race;
 if(!a?.trace||button.disabled)return;
 const mark=$('nestPrintNote');
 button.disabled=true;mark.textContent='Printing your route…';
 try{
    const blob=await pressWingLetter(a);
    if(!mark.isConnected)return;
    const link=document.createElement('a'),url=URL.createObjectURL(blob);
    link.download='Deckle-Wing-to-Wing-'+a.best.toFixed(2)+'s.png';link.href=url;
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    mark.textContent='PNG ready. Drop it on the title screen to race this flight.';
 }catch{mark.textContent='Couldn’t print. Try your next flight.';}
 finally{button.disabled=false;}
}
