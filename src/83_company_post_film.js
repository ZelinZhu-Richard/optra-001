/* The same type and cuts go onto the cinema screen, the recording
   and the paper postcard. Transport controls live outside this frame. */
function crewLastSpread(c,s,x,y,space,limit=Infinity){
 const n=c.measureText(s).width+(s.length-1)*space;
 c.save();c.translate(x,y);c.scale(Math.min(1,limit/n),1);
 c.textAlign='left';
 let start=-n/2;
 for(const k of s){
    c.fillText(k,start,0);
    start+=c.measureText(k).width+space;
 }
 c.restore();return Math.min(n,limit);
}
function crewLastVerse(c,text,w){
 if(c.measureText(text).width<w)return [text];
 const words=text.split(' ');
 let split=1,score=Infinity;
 for(let i=1;i<words.length;i++){
    const a=c.measureText(words.slice(0,i).join(' ')).width;
    const b=c.measureText(words.slice(i).join(' ')).width;
    const cost=Math.abs(a-b)+Math.max(0,b-a)*.357;
    if(cost<score){score=cost;split=i;}
 }
 return [words.slice(0,split).join(' '),words.slice(split).join(' ')];
}
function crewLastTitle(c,w,h,opacity,portrait){
 const z=Math.min(h,w/1.549);
 const x=w/2,y=portrait?h*.674:h*.703;
 c.save();
 c.globalAlpha=opacity;
 c.shadowColor='#050e1d';c.shadowBlur=z*.018;c.shadowOffsetY=z*.004;
 c.textAlign='center';c.fillStyle='#fff8d9';
 c.font='600 '+(.148*z)+'px Deck,serif';
 crewLastSpread(c,'DECKLE',x,y,.027*z,w*.836);
 const v=y+z*.071;
 c.font='700 '+(.027*z)+'px Body,sans-serif';
 c.fillStyle='#ffdda3';
 const span=crewLastSpread(c,'THE LAST POST',x,v,.012*z,w*.664);
 c.lineWidth=.0021*z;c.strokeStyle='#ffe0a3';
 for(const sign of [-1,1]){
    c.beginPath();
    c.moveTo(x+sign*(span*.5+.026*z),v-z*.009);
    c.lineTo(x+sign*(span*.5+.14*z),v-z*.009);c.stroke();
    c.save();c.translate(x+sign*(span*.5+.14*z),v-z*.009);
    c.rotate(Math.PI/4);c.fillRect(-.005*z,-.005*z,.01*z,.01*z);c.restore();
 }
 c.restore();
}
function crewLastCaption(c,w,h,m,control={}){
 const {i,t,duration}=m,shot=CREW_LAST_REEL[i];
 const tall=w/h<.944,small=h<476,echo=!!control.echo;
 const u=clamp(Math.min(w/1180,h/712),.53,4.5);
 const letter=control.print||control.calm?0:ss(1.32,1.618,w/h)*h*.046;
 const y=control.print?h*.886:tall?h*.759:Math.min(h*.873,h-(control.transport?Math.min(108,small?74:h*.184):h*.119));
 c.save();
 const fade=(top,low,alpha)=>{
    const g=c.createLinearGradient(0,top,0,low);
    g.addColorStop(0,'rgba(4,14,31,'+alpha+')');g.addColorStop(.589,'rgba(4,14,31,'+alpha*.24+')');g.addColorStop(1,'rgba(4,14,31,0)');
    c.fillStyle=g;c.fillRect(0,top,w,low-top);
 };
 const last=i===7&&!echo;
 const title=last?ss(1120,1209,t):0;
 fade(h,h*(control.transport?.471:.57),.782);
 fade(0,h*.258,control.transport?.673:.398);
 if(letter>0){c.fillStyle='#060d19';c.fillRect(0,0,w,letter);c.fillRect(0,h-letter,w,letter+.5);}
 if(title>0){
    fade(h*.954,h*.389,.601*title);
    crewLastTitle(c,w,h,title,tall);
 }
 const end=last&&t>=773;
 const words=echo?control.label:end?'We’re here.':shot.quote;
 const on=control.print||echo?1:end?ss(797,894,t)*ss(1120,1046,t):
    ss(24,126,t)*ss(last?760:i===0?682:Math.min(duration-42,965),last?683:i===0?473:701,t);
 if(words&&on>0){
    const font=Math.max(17,Math.min(w*.066,h*.049,39*u));
    c.font='italic 600 '+font+'px Book,Georgia,serif';
    const lines=crewLastVerse(c,words,w*(tall?.865:.811));
    const baseline=y+(1-on)*font*.228-(lines.length-1)*font;
    const tag=control.tag||(end?'FENNA   /   THE REPLY':shot.place.toUpperCase());
    const tab=Math.max(10,Math.min(15*u,h*.023));
    c.globalAlpha=on;
    c.shadowColor='#071226';c.shadowBlur=Math.max(6,8*u);c.shadowOffsetY=1.831*u;
    c.textAlign='center';c.fillStyle='#fff8e5';c.lineWidth=Math.max(.82,1.73*u);
    c.lineJoin='round';c.strokeStyle='rgba(10,21,38,.53)';
    for(let n=0;n<lines.length;n++){
       const y=baseline+font*n;
       c.strokeText(lines[n],w*.5,y,w*.914);
       c.fillText(lines[n],w*.5,y,w*.914);
    }
    if(h>325||control.print){
       c.font='700 '+tab+'px Body,sans-serif';c.fillStyle='#ffdc93';
       crewLastSpread(c,tag,w*.5,baseline-font*1.113,.193*tab,w*.86);
    }
    c.globalAlpha=1;
 }
 if(!echo&&!control.print&&!control.calm){
    const white=last?ss(58,0,t):0;
    if(white>0){c.fillStyle='rgba(255,230,181,'+(.76*white)+')';c.fillRect(0,0,w,h);}
    const dark=i===0?ss(47,0,t):0;
    if(dark>0){c.fillStyle='rgba(7,15,26,'+(.521*dark)+')';c.fillRect(0,0,w,h);}
 }
 c.restore();
}
function crewLastOverlay(d){
 const p=d.post,canvas=$('postFilm'),w=d.pw,h=d.ph;
 const ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(3820000/(w*h)));
 const W=Math.round(w*ratio),H=Math.round(h*ratio);
 if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
 const c=canvas.getContext('2d');
 c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h);
 crewLastLabels(d);
 if(!p.pane){
    crewLastCaption(c,w,h,p.m,{transport:true,calm:CALM,echo:p.echo,
       label:p.echo?CREW_LAST_TAKES[p.m.i].task:'',tag:p.echo?(p.echo.borrowed?'A SHARED TAKE':'YOUR TAKE'):''});
 }
}
