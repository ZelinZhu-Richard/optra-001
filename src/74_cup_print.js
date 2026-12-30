/* A single print of three different courts. Borrow the result stage,
   never its clock or controls. The screen retains the original result
   while a separate target takes a fresh set of rays from each angle. */
function cupDry(a){
 const plate=a.plating;
 if(!plate)return;
 a.plating=null;
 sunPrintDispose(plate.p);
 if(camera.aspect===plate.aspect)camera.aspect=plate.screen;
 moveCourt(a.d.index);
 fightingTuck.arc.clear();inkLayer.at=-1;
 if(!noPicture&&duel===a&&mode==='duelResult')drawCourt(a.poster,0);
}
async function cupDevelop(a,work,hd,plain,valid){
 const width=hd?580:1160,height=hd?688:1376,aspect=width/height;
 const p={x:.5,y:.5,z:1,mode:0,focus:4,box:{w:1,h:1},job:{width,height,hd},plate:null};
 const q=Object.assign(lastCutBook(work.tape,true),work.item.view,{
    at:work.item.at,photo:p,epoch:0,expose:()=>true
 });
 const stage=a.plating={screen:camera.aspect,aspect,p};
 try{
    moveCourt(work.item.index);
    camera.aspect=aspect;
    if(!plain){
       closeDaybreak();
       p.s=sunPrintStudio();
    }
    lastCutDraw(q,true);
    sunPrintProject(p);
    const plate=p.plate;
    while(plate.count<plate.total){
       if(!valid()||a.plating!==stage)return null;
       sunPrintRay(p);
       if(plate.count<plate.total)await new Promise(resolve=>requestAnimationFrame(resolve));
    }
    return sunPrintDevelop(p);
 }finally{
    if(a.plating===stage)cupDry(a);
 }
}

function cupMount(canvas,hd,works,full){
 const s=hd?.5:1;
 canvas.width=3840*s;canvas.height=2160*s;
 const g=canvas.getContext('2d',{alpha:false});
 if(!g)throw Error('No paper');
 g.scale(s,s);
 const ink='#101d30',gold='#ffd795',cream='#fff4dc';
 const paint=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
 const words=(s,font,x,y,col=cream,align='left',width=3600)=>{
    g.textAlign=align;g.font=font;g.fillStyle=col;
    g.fillText(s,x,y,width);
 };
 function star(x,y,r,c=gold){
    g.fillStyle=c;
    g.beginPath();
    g.moveTo(x,y-r);g.lineTo(x+.255*r,y-.255*r);g.lineTo(x+r,y);g.lineTo(x+.255*r,y+.255*r);
    g.lineTo(x,y+r);g.lineTo(x-.255*r,y+.255*r);g.lineTo(x-r,y);g.lineTo(x-.255*r,y-.255*r);
    g.fill();
 }
 const paper=g.createLinearGradient(0,0,3250,2090);
 paper.addColorStop(0,'#1c3341');paper.addColorStop(.55,'#101d2d');paper.addColorStop(1,'#2d1e32');
 paint(paper,0,0,3840,2160);
 for(let x=-63;x<3900;x+=94){
    g.save();g.translate(x,0);g.transform(1,0,-.89,1,0,0);
    paint(x%188<94?'#cc4b33':'#f1c382',0,0,63,20);g.restore();
 }
 // Gold cup with the star cut out of the bowl.
 g.save();g.translate(274,217);
 g.strokeStyle='#e5b064';g.lineWidth=4;
 for(const radius of [115,126]){
    g.beginPath();g.arc(0,0,radius,0,TAU);g.stroke();
 }
 g.scale(4.7,4.7);g.translate(-20,-20);g.fillStyle=gold;g.strokeStyle=gold;g.lineWidth=2.5;
 const badge=$('iQuillCup').querySelectorAll('path');
 g.fill(new Path2D(badge[0].getAttribute('d')),'evenodd');
 g.stroke(new Path2D(badge[1].getAttribute('d')));g.restore();
 words('F L Y L E A F    I N V I T A T I O N A L','700 42px Body',476,143,gold);
 words('Quill Cup','600 190px Book',467,313);
 const targets=works.map(w=>w.item.pen.ticks-w.start);
 const total=targets.reduce((a,b)=>a+b,0);
 words(full?'F U L L    D U E L S':'C L O S I N G    S T R O K E S','700 43px Body',3770-62,143,gold,'right');
 words(cupTime(total),'600 151px Deck',3708,307,cream,'right',1670);
 paint('#f7d89966',132,1854,3576,3);
 words('Your turn.','italic 600 110px Book',134,2035,gold);
 words('Open this print in Deckle to race all three courts.','500 54px Body',729,2023);
 star(3208,2002,33);
 words('Deckle','600 100px Deck',3708,2035,cream,'right');
 for(let i=0;i<3;i++){
    const x=132+i*1208;
    paint('#f2ce864a',x-3,393,1166,1382);
    paint(ink,x,396,1160,1376);
    star(x+580,1050,69,'#997952');
 }
 return (i,image)=>{
    const x=132+i*1208,y=396,w=1160,h=1376;
    g.drawImage(image,x,y,w,h);
    const fade=g.createLinearGradient(0,y+h*.65,0,y+h);
    fade.addColorStop(0,'#07132500');fade.addColorStop(1,'#070e20ed');
    paint(fade,x,y,w,h);
    paint('#101d30eb',x+40,y+40,112,92);
    words('0'+(i+1),'700 47px Body',x+96,y+103,gold,'center');
    words(GUARDIANS[i].name,'600 111px Book',x+52,y+h-146,cream,'left',w-104);
    words(cupTime(targets[i]),'700 62px Body',x+58,y+h-59,gold,'left',w/2);
    words(GUARDIANS[i].home,'500 43px Body',x+w-55,y+h-61,cream,'right',w/2-80);
 };
}
