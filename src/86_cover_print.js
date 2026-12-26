/* A cinema print is still a normal PNG. The small stamp identifies
   files that carry a playable cut when the original file is preserved. */
function labelNegative(g,d,tick){
 const {cuts,start,stop}=d.rack.current;
 const w=g.canvas.width,h=g.canvas.height;
 g.save();g.scale(w/1920,h/1080);
 const shade=g.createLinearGradient(0,679,0,1080);
 shade.addColorStop(0,'#09172a00');shade.addColorStop(.56,'#091b3689');shade.addColorStop(1,'#041828ed');
 g.fillStyle=shade;g.fillRect(0,676,1920,404);
 g.shadowColor='#0917249d';g.shadowBlur=8;
 g.fillStyle='#ffe398';g.font='700 23px Body,system-ui';g.letterSpacing='5px';
 g.fillText('D E C K L E     /     THE LAST LIGHT',85,837);
 g.font='600 100px Deck,Georgia,serif';g.letterSpacing='-4px';g.fillStyle='#fff8df';
 g.fillText('The Threadstorm',80,938);
 const i=shotIndex(cuts,tick);
 g.font='500 26px Body,system-ui';g.letterSpacing='.6px';g.fillStyle='#ffe6ad';
 g.fillText(d.last.rules.name+'    /    '+filmTime(stop-start,true)+'    /    Shot '+(i+1)+' of '+cuts.length,86,997);
 g.translate(1725,891);g.rotate(-.132);
 g.strokeStyle='#fff3d6';g.fillStyle='#fff3d6';
 for(const r of [97,89,59]){
    g.beginPath();g.arc(0,0,r,0,TAU);g.lineWidth=r===97?3:1.4;g.stroke();
 }
 g.font='700 18px Body,system-ui';g.textAlign='center';g.letterSpacing='0px';
 function around(line,sign,arc){
    for(const [j,letter] of [...line].entries()){
       g.save();
       g.rotate(sign*arc*(j/(line.length-1)-.5)+(sign===1?0:Math.PI));
       g.translate(0,-74);if(sign===-1)g.rotate(Math.PI);
       g.fillText(letter,0,6);g.restore();
    }
 }
 around('PLAYABLE',1,1.808);around('FILM',-1,.84);
 for(const x of [-74,74]){
    g.save();g.translate(x,0);g.rotate(.7854);g.fillRect(-5,-5,10,10);g.restore();
 }
 g.beginPath();g.moveTo(-13,-30);g.lineTo(34,0);g.lineTo(-13,30);g.closePath();g.fill();g.restore();
}
async function printNegative(d){
 const tick=filmAt(d),tape=packFilm(d.book,d.rack.current,tick);
 const work=document.createElement('canvas');
 work.width=1920;work.height=1080;
 const g=work.getContext('2d',{alpha:false});
 try{
    d.printing=true;filmSizeOn(1920,1080);
    exposeFrame({...d,nextForecast:0,forecast:null,future:null},tick);
    g.drawImage(canvas,0,0,1920,1080);
    labelNegative(g,d,tick);
 }finally{filmSizeOff(d);}
 const image=await new Promise(resolve=>work.toBlob(resolve,'image/png'));
 work.width=work.height=1;
 if(!image||image.size+tape.length+12>cardPngLimit)throw Error('Cover too large');
 const signed=stampPng(new Uint8Array(await image.arrayBuffer()),tape);
 if(!readFilmPng(signed))throw Error('Could not check the cover');
 return new Blob([signed],{type:'image/png'});
}
