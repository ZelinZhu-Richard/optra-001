/* Lithography for the actual turning leaves. One print covers both
   halves of a spread. The reverse of a turning leaf samples the next
   spread, so type and compass points always face the reader. */
const FOLIO_INKS=[
 [0x256979,0x95cbad,'I','Mount Quire'],
 [0x105578,0x76c8bf,'II','Bellwater'],
 [0x123b62,0x47809b,'III','The Walking Archive'],
 [0x638cb0,0xf7cb85,'IV','The Lantern Line'],
 [0x0b4e68,0x3fb8b0,'V','The Tide Post'],
 [0x35385d,0xb87988,'VI','The Endless Letter'],
 [0x14546b,0xe19c5d,'VII','The Red Thread'],
 [0x123866,0x42c3cf,'VIII','Starling Sound'],
 [0x123756,0x8667a4,'IX','Pleat']
];
function folioPrint(page,small){
 const [lo,hi,n,title]=FOLIO_INKS[page],color=c=>'#'+c.toString(16).padStart(6,'0');
 const c=document.createElement('canvas'),r=rng(5717+page);
 c.width=small?1024:2048;c.height=c.width*5/8;
 const g=c.getContext('2d');g.scale(c.width/2048,c.width/2048);
 const grain=g.createLinearGradient(14,1323,466,14);
 grain.addColorStop(0,'#d4a164');grain.addColorStop(.13,'#faddaa');grain.addColorStop(1,'#fff1cb');
 g.fillStyle=grain;g.fillRect(0,0,2048,1280);
 for(let k=0;k<2;k++){
    const x=k*1024;
    for(const [i,w,col] of [[22,3,'#a27746'],[29,2,'#b48a4c'],[47,4,'#6f4942'],[56,2,'#b48a4c']]){
       g.strokeStyle=col;g.lineWidth=w;g.strokeRect(x+i,i,1024-i*2,1280-i*2);
    }
 }
 // Cut the chart into the paper with clipped corners, a double gilt
 // rule and small scallops borrowed from the perforations on a stamp.
 function edge(w){
    g.beginPath();g.moveTo(w+95,w);g.lineTo(2048-w-95,w);
    for(let i=0;i<4;i++){
       const sx=i<2?1:-1,sy=i===0||i===3?-1:1;
       const x=1024+(1024-w)*sx,y=640+(640-w)*sy;
       g.quadraticCurveTo(x-sx*81,y-sy*88,x-(i%2===0?0:95)*sx,y-(i%2===0?95:0)*sy);
       if(i===0)g.lineTo(x,1280-w-95);
       else if(i===1)g.lineTo(w+95,y);
       else if(i===2)g.lineTo(x,w+95);
    }
    g.closePath();
 }
 edge(71);g.strokeStyle='#ae7744';g.lineWidth=13;g.stroke();
 edge(74);g.strokeStyle='#ffdb76';g.lineWidth=7;g.stroke();
 edge(78);g.strokeStyle='#382431';g.lineWidth=6;g.stroke();
 g.save();g.clip();
 const sea=g.createRadialGradient(1208,345,213,1011,516,1053);
 sea.addColorStop(0,color(hi));sea.addColorStop(1,color(lo));
 g.fillStyle=sea;g.fillRect(0,0,2048,1280);
 g.lineWidth=1.2;g.strokeStyle='#d0f3ed32';g.beginPath();
 for(let x=0;x<=2048;x+=96){g.moveTo(x,0);g.lineTo(x,1280);}
 for(let y=0;y<=1280;y+=96){g.moveTo(0,y);g.lineTo(2048,y);}
 g.stroke();
 for(let i=0;i<1470;i++){
    const x=r()*2048,y=r()*1280,w=10+26*r(),a=.3+.66*r();
    g.strokeStyle=i%5===0?'#08395455':'#ffedbe57';g.lineWidth=1.8*a;g.beginPath();
    for(let j=0;j<3;j++){
       const u=x+w*j*.72;g.moveTo(u,y);g.quadraticCurveTo(u+w*.36,y+a*9,u+w*.72,y);
    }
    g.stroke();
 }
 const gold='#ffe19b',pale='#fff2c6',petrol='#163540';
 g.translate(1729,335);
 for(let i=0;i<16;i++){
    g.rotate(TAU/16);g.strokeStyle=i%2?'#ffde8626':'#f5e3ae60';
    g.beginPath();g.moveTo(0,0);g.lineTo(0,2600);g.stroke();
 }
 for(let i=0;i<5;i++){
    g.strokeStyle=i%2?'#ffebad66':pale;g.lineWidth=i===2?4:1.6;
    g.beginPath();g.arc(0,0,[157,137,116,101,68][i],0,TAU);g.stroke();
 }
 for(let i=0;i<64;i++){
    g.rotate(TAU/64);g.strokeStyle=gold;g.lineWidth=i%4?2:5;
    g.beginPath();g.moveTo(0,113);g.lineTo(0,i%4?123:141);g.stroke();
 }
 for(let i=0;i<8;i++){
    g.rotate(TAU/8);
    const h=i%2?178:96;
    for(let s of [1,-1]){
       g.fillStyle=s===1?(i===7?'#c74924':petrol):pale;g.strokeStyle=gold;g.lineWidth=1.8;
       g.beginPath();g.moveTo(0,0);g.lineTo(s*21,-22);g.lineTo(0,-h);g.closePath();g.fill();g.stroke();
    }
 }
 g.fillStyle=gold;g.beginPath();g.arc(0,0,12,0,TAU);g.fill();
 g.fillStyle=pale;g.font='bold 30px Georgia,serif';g.textAlign='center';g.fillText('N',0,-187);
 g.restore();
 // Fine furniture remains legible on both covers, even in motion.
 for(let x of [98,1950])for(let y of [99,1181]){
    g.save();g.translate(x,y);g.fillStyle='#87533d';g.strokeStyle='#b48a4c';
    g.lineWidth=3;g.beginPath();g.arc(0,0,37,0,TAU);g.stroke();
    g.beginPath();
    for(let i=0;i<8;i++){const t=i*TAU/8,a=i%2?7:30;g.lineTo(Math.cos(t)*a,Math.sin(t)*a);}
    g.closePath();g.fill();g.restore();
 }
 for(let i=0;i<2;i++){
    g.fillStyle='#f5e1b6';g.fillRect(337+1024*i,1205,347,66);
    g.fillStyle='#593530';g.textAlign='center';g.font='bold 29px Georgia,serif';
    g.fillText(i?title:'PLATE   '+n,510+1024*i,1249,321);
 }
 // A gutter shadow and a narrow strip of backlit gold at the fold.
 const shadow=g.createLinearGradient(810,0,1238,0);
 for(const [t,f] of [[0,'#feeda500'],[.28,'#fff7c816'],[.464,'#44253c25'],[.5,'#1c203570'],[.536,'#46263c42'],[.72,'#fff5a827'],[1,'#fff9be00']])shadow.addColorStop(t,f);
 g.fillStyle=shadow;g.fillRect(810,0,428,1280);
 for(let i=0;i<14500;i++){
    g.fillStyle=i%2?'#fff0c71c':'#5e39491a';g.fillRect(2048*r(),1280*r(),2+r()*4,1.41);
 }
 const t=new THREE.CanvasTexture(c);
 t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
 return t;
}
