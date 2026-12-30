/* The island's six house voices join in the order their escort
   arrived. Let the weather pick the contour of the answering phrase. */
let hawkEar=null;
function hawkBar(q,line,j){
 const list=[],n=Math.min(6,q.marks.length),bar=j%12;
 const pick=line[Math.floor(j/3)%line.length]??0;
 const base=[-2,0,1,3,0,-1,1,0][Math.floor(j/12)%8];
 const add=(v,d,len,gain,side)=>list.push({v,d,len,gain,side});
 if(bar%6===0)add(3,base,3.12,.088,-.243);
 if(!n){
    if(bar===3||bar===9)add(4,base+4+pick%3,1.436,.058,bar===3?-.31:.31);
    return list;
 }
 // Each bird answers from its own side of the saddle.
 const i=[0,4,1,3,2,5].indexOf(bar>>1);
 if(!(bar%2)&&i<n){
    const m=q.marks[i],bright=q.gold&1<<m.i;
    add(m.i,base+3+pick%3+[0,2,4,3,2,5][i],1.78,bright?.076:.059,i%2?.539:-.539);
 }
 if(q.lit>hawkSix&&bar%3===1)add(1,base+[10,7,6,9][Math.floor(bar/3)],2.21,.044,bar%2?.29:-.29);
 return list;
}
function hawkScore(q){
 const j=Math.floor(q.tick/38);
 if(hawkEar?.q!==q)hawkEar={q,line:tuneLine(),j:j-1};
 setLoop('hiss',.018+ss(12,34,P.speed)*.087,1637-.34*P.y+P.speed*14.3);
 if(hawkEar.j===j)return;
 hawkEar.j=j;
 hillVoices(()=>{
    for(const p of hawkBar(q,hawkEar.line,j))paperVoice(p.v,p.d,0,p.len,p.gain,p.side);
 });
}
function hawkSound(event,q){
 if(event==='glide'){hawkEar=null;hillQuiet();return;}
 hillVoices(()=>{
    if(event==='beat'||event==='start'){
       noise(.46,.211,'bandpass',1273,222,.624);
       tone(166,71,.337,.062);
       if(event==='start')sfx('hawkCry',undefined,0,0,.64);
    }else if(event==='near'||event==='seek'){
       const w=hawkTarget(event==='near'?q.inside:q.to);
       const pan=-.84*Math.sin(hawkBearing(w));
       paperVoice(1,event==='near'?10:6,0,.478,.066,pan);
    }else if(q.last>=0){
       if(event==='open'){
          for(let j=0;j<6;j++)paperVoice(q.marks[j].i,j+4,j*.157,2.737,.077,j%2?.457:-.457);
          paperVoice(3,0,.31,4.414,.089,0);
          sfx('hawkCry',undefined,0,0,.46);
          return;
       }
       paperVoice(q.last,4+q.marks.length,.02,1.813,.104,.096);
       if(event==='centre')paperVoice(5,10,.098,1.07,.084,-.193);
    }
 });
}
onHawk=(event,q)=>{
 if(event==='start'){starTakeOff(q);CAM.idle=9;}
 if(event==='glide')hawkFliesOff(q);
 hawkSound(event,q);
};
