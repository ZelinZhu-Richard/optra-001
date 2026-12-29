/* Let the maker’s punched card keep playing over the cape. There is
   a wood knock on the near side of a stroke, then glass at the instant
   of the return. Neither a pause nor a restored tape queues old cues. */
let northEar=null;
function northSound(event,q){
 if(event==='land'||event==='glide'){
    northEar=null;hillQuiet();
 }
 hillVoices(()=>{
    const m=q.marks.at(-1),pan=clamp(q.x*.11,-.74,.74);
    switch(event){
    case 'rise':
       noise(1.118,.247,'bandpass',452,3104,.821);
       tone(71,212,.528,.111,'sine');
       paperVoice(q.side<0?4:0,7,.281,1.78,.082,q.side*.684);
       break;
    case 'cut':
       noise(.211,.182,'bandpass',278,3876,.832);
       tone(716,101,.134,.046,'triangle');
       break;
    case 'ink':
       noise(.241,.225,'bandpass',4521,413,1.271);
       tone(162,43,.364,.148);
       paperVoice(m.grade===2?5:2,8,0,.81,.102,pan);
       if(m.grade===2)paperVoice(1,13,.042,.974,.051,-pan);
       break;
    case 'miss':
       noise(.402,.126,'lowpass',1789,114,1.038);
       tone(187,114,.288,.061);
       paperVoice(0,1,0,.593,.063,pan);
       break;
    case 'echo':
       // The body of the bell and its inharmonic lip decay separately.
       noise(.144,.094,'highpass',6852,1791,1.128);
       paperVoice(1,6,0,1.921,.096,-q.side*.468);
       paperVoice(5,11,.016,1.317,.054,q.side*.242);
       if(m.echo===2){
          const hz=scaleFor()(6);
          tone(hz*2.707,hz*2.684,.913,.045,'sine',.005,.22);
          paperVoice(3,1,.034,1.484,.098,-pan);
       }
       break;
    case 'land':
       noise(.512,.174,'lowpass',881,187,.737);
       paperVoice(4,3,.019,1.681,.086,-.317);
       if(q.lit)paperVoice(0,5,.16,2.123,.077,.147);
       if(q.lit===63)paperVoice(1,10,.411,2.68,.071,q.side*.35);
       break;
    case 'glide':sfx('snap');break;
    }
 });
}
function northScore(q){
 const n=q.tick,g=northGate(q),m=q.marks.at(-1),j=Math.floor(n/53);
 const ear=northEar?.q===q?northEar:northEar={q,line:tuneLine(),was:n-1,j:j-1};
 const crossed=t=>ear.was<t&&t<=n;
 setLoop('hiss',.053+.031*ss(2758,2512,n),1468+q.dx*23-q.dy*41);
 if(ear.j!==j){
    const beat=j<32?j:j-16;
    const lit=Math.min(northCount(q.lit),4);
    const bar=starBar({lit:(1<<lit)-1},ear.line,beat);
    if(bar)hillVoices(()=>{
       for(const p of bar)paperVoice(p.v,p.d,0,p.len,p.gain*.863,q.side*p.side);
    });
    ear.j=j;
 }
 if(g){
    const side=clamp(g.dx*.177,-.88,.88);
    if(crossed(g.at-192))hillVoices(()=>{
       noise(.689,.15,'lowpass',261,2381,1.224);
       tone(196,49,.353,.136);
       paperVoice(0,g.dy>2?6:g.dy< -2?0:3,0,.548,.083,side);
    });
    if(crossed(g.at-northEarly))hillVoices(()=>paperVoice(2,9,0,.329,.096,side));
 }
 if(m?.grade&&crossed(m.at+76))hillVoices(()=>paperVoice(5,10,0,.293,.067,-q.side*.418));
 ear.was=n;
}
