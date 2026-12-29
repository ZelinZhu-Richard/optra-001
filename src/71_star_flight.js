/* Four phrases of the day's paper tune. With every free lantern,
   another part answers the wing strokes. The red knot has a short
   glass pickup on its own side of the stereo field. */
let starEar=null;
function starSound(event,q){
 if(event==='land'||event==='glide'){
    starEar=null;hillQuiet();
 }
 hillVoices(()=>{
    const s=scaleFor(),m=q.marks.at(-1);
    if(event==='transfer'){
       sfx('hawkCry',undefined,0,0,.727);
       noise(.726,.28,'bandpass',2122,256,.814);
       tone(222,64,.676,.128);
    }else if(event==='cut'){
       noise(.223,.194,'bandpass',251,3194,.921);
       noise(.219,.124,'highpass',6232,3128,1.22,.052);
       tone(1096,182,.123,.039,'sine');
    }else if(event==='lamp'){
       const bright=m.grade===2;
       const side=m.lane*.139,degree=[6,8,9,10][q.next-1];
       paperVoice(1,degree,0,1.81,.135,side);
       if(bright)paperVoice(5,degree+5,.088,1.023,.057,-side);
       noise(.477,.149,'bandpass',4107,631,.659);
       tone(108,42,.32,.137);
       tine(s(degree+2),.078,.044,1.294);
    }else if(event==='miss'){
       noise(.371,.119,'bandpass',721,154,.783);
       tone(209,153,.253,.047,'triangle');
    }else if(event==='land'){
       paperVoice(4,3,0,2.45,.082,.32);
       if(q.lit)paperVoice(1,5,.172,2.246,.104,-.24);
       if(q.gold===15)paperVoice(5,10,.298,1.778,.064,.14);
    }else if(event==='glide'){
       sfx('snap');
    }
 });
}
function starBar(q,line,j){
 if(j<0||j>=42)return;
 const verse=Math.floor(j/8),bar=j%8;
 const voices=[],add=(v,d,len,gain,side)=>voices.push({v,d,len,gain,side});
 const chord=[0,-2,1,-1,0,0][verse];
 const pick=(line[(j+4)%line.length]??6)%5;
 const n=starCount(q.lit),wing=j%2?.529:-.529;
 if(bar===0||bar===4)add(3,chord,2.67,.101,-.17);
 if(!(bar%2))add(4,chord+3+bar%3,1.87,.061,-wing);
 if(n&&bar%2)add(0,chord+pick+3,1.48,.044,wing);
 if(n>=2&&[0,3,6].includes(bar))add(2,8+pick,.73,.035,-wing);
 if(n>=3&&bar!==6)add(1,5+(pick+bar)%5,.94,.039,wing);
 if(n===4&&[1,4,6].includes(bar))add(5,7+(bar+pick)%6,1.68,.038,-wing);
 return voices;
}
function starScore(q){
 const j=Math.floor(q.tick/51);
 if(starEar?.q!==q)starEar={q,j:j-1,line:tuneLine(),at:q.tick-1};
 const v=starEar;
 setLoop('hiss',.034+.062*ss(1932,1797,q.tick),1616+q.turn*366);
 if(v.j!==j){
    for(const p of starBar(q,v.line,j)||[])hillVoices(()=>paperVoice(p.v,p.d,0,p.len,p.gain,p.side));
    if(!(j%3))hillVoices(()=>noise(.672,.192,'bandpass',788,217,.682));
    v.j=j;
 }
 const next=starLights[q.next];
 if(next&&v.at<next.at-starEarly&&q.tick>=next.at-starEarly){
    hillVoices(()=>paperVoice(1,11,0,.331,.101,clamp((next.lane-q.lane)*.24,-.8,.8)));
 }
 v.at=q.tick;
}

/* Let the four notes from the flight answer the maker's five notes.
   Gate with the shot clock so a skipped scene doesn't leave music behind. */
function starHomeSound(book,was,now){
 for(let i=0;i<4;i++){
    const when=.18+.28*i;
    if(!(book.lit&1<<i)||now<when||was>=when)continue;
    paperVoice(1,[6,8,9,10][i],0,1.82,.081,i%2?.485:-.485);
    if(book.gold&1<<i)paperVoice(5,[6,8,9,10][i]+5,.039,1.012,.037,i%2?-.29:.29);
 }
 if(book.lit===15&&was<1.584&&now>=1.584){
    paperVoice(4,5,0,2.641,.098,0);
    paperVoice(0,8,.103,2.217,.044,.23);
 }
 if(book.lit===15&&was<2.272&&now>=2.272){
    paperVoice(1,13,0,2.41,.084,-.22);
    if(book.gold===15)paperVoice(5,15,.033,1.536,.032,.25);
 }
}
