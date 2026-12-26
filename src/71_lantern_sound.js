/* Folded brass, an air whistle and the two-stroke sound of paper
   wheels. The scale is the island's daily one. The whistle uses
   train-relative motion in the free world. During a shift every cue
   is triggered by its actual animation on the 120 Hz clock. */
const lineSound={beat:-1,section:'',last:0,fly:-1,range:1e5,field:-1};
function airWhistle(loud=1,bend=1){
 const h=scaleFor()(3)*bend;
 for(const [mul,amp] of [[1,.066],[1.252,.036],[2.006,.012]]){
    tone(h*.72*mul,h*mul,.136,loud*amp,'sine',0,.32);
    tone(h*mul,h*mul*.919,.661,loud*amp,'triangle',.093,.47);
 }
 noise(.69,.093*loud,'bandpass',951,2630,2.71);
}
function lineRhythm(n,room,level,warm=false){
 const k=n%16,fast=level===1,foot=room===0?-2:room===1?1:3;
 const weight=warm?.79:fast?1.04:.91;
 const sway=Math.sin(n*1.947);
 // A running stroke, a softer echo and a hanging glass reply.
 if(k%4===0){
    paperDrum(.467*weight);
    paperVoice(3,foot+(k===12?-2:k===8?1:0),.004,1.594,.049*weight,sway*.26);
 }else if(k%4===2){
    paperDrum(.193*weight);
    noise(.214,.04*weight,'bandpass',1043,3617,1.117);
 }else{
    noise(.094,.034*weight,'bandpass',3283,1446,3.117);
    if(fast||k%4===3)noise(.077,.031,'lowpass',1224,227,.84,.076);
 }
 if(k===5||k===11||k===14){
    const note=k===5?7:k===11?10:6;
    paperVoice(1,foot+note,0,.994,.028*weight,sway*.66);
 }
 if(k===2||k===8){
    const chord=foot+(k===8?1:0),pan=room===0?.54:-.39;
    paperVoice(0,chord+5,0,1.292,.026*weight,pan);
    paperVoice(4,chord+3,.06,1.414,.019*weight,-pan);
 }
 if(!warm&&room>0&&(k===3||k===7||k===12||k===15))
    paperVoice(5,foot+(k===3?3:k===7?1:k===12?6:4),.059,.407,.016*weight,sway*.66);
}
function lineChoir(n){
 // Orra's cup, the brood taking flight, then the fan opening.
 const k=n%8;
 if(k===0){
    const f=n<8?-3:n<16?0:2;
    paperVoice(3,f,0,2.763,.069,.117);
    paperVoice(4,f+3,.039,2.107,.047,-.59);
    paperVoice(0,f+5,.113,2.29,.041,.583);
 }
 if(k===1||k===4||k===6){
    const h=n<8?[11,9,8]:n<16?[9,13,12]:[12,10,15];
    paperVoice(1,h[k===1?0:k===4?1:2],.014,1.811,.038,k===1?-.43:.51);
 }
 if(n===8){airWhistle(.737);paperDrum(.516);}
 if(n===17){sweepQuill(.754);tine(scaleFor()(12),.046,.07,.821);}
}
function lineSonic(type,d){
 if(!AC||muted||AC.state!=='running'||mode!=='play')return;
 const s=scaleFor(),room=d?.stage||0;
 switch(type){
    case 'bell':
       tine(s(5),.112,0,1.86);tine(s(10),.061,.079,.917);
       airWhistle(.834);break;
    case 'lift':
       sweepQuill(.728);noise(1.4,.17,'bandpass',318,2730,.882);
       break;
    case 'aboard':
       paperDrum(.518);tine(s(6),.071,.02,.845);break;
    case 'start':
       paperVoice(3,-4,0,2.021,.102,.087);
       noise(1.027,.154,'bandpass',365,3349,.613);tine(s(10),.057,.031,.762);break;
    case 'draw':
       if(d.move==='spark'){
          tine(s(7),.053,0,.633);tine(s(8),.047,.112,.561);
       }else if(d.move==='thread'){
          paperDrum(.62);paperDrum(.32,.124);
          tone(449,109,.547,.071,'triangle',.063,.264);
       }else{
          const side=d.lane>=0?.816:-.816;
          paperVoice(4,3+room,0,.654,.057,side);
          paperVoice(4,6+room,.172,.587,.065,side);
          noise(.814,.088,'bandpass',3291,515,1.9);
       }
       break;
    case 'cast':
       if(d.move==='spark'){
          tone(s(6),s(11),.426,.057,'sine',0,.31);noise(.451,.079,'bandpass',868,4226,.6);
       }else if(d.move==='thread')noise(.782,.138,'highpass',2236,313,.68);
       else sweepQuill(.69);
       break;
    case 'now':
       if(d.move==='spark'){tine(s(11),.104,0,.56);tine(s(14),.05,.036,.4);}
       else if(d.move==='thread'){
          paperDrum(.712);
          tone(136,658,.18,.082,'sine',.01,.26);
       }else if(lineRisk(d))paperVoice(5,7,.01,.39,.088,d.lane>=0?.848:-.848);
       break;
    case 'fan':
       noise(.15,.21,'bandpass',5960,653,.68);
       tone(282,66,.144,.067,'triangle');break;
    case 'answer':
    case 'perfect':
       sweepQuill(.613);tine(s(8),.069,0,.698);
       if(type==='perfect'){tine(s(12),.072,.062,.713);tine(s(15),.032,.123,.691);}
       break;
    case 'moth':case 'clear':
       paperVoice(2,room+8,0,.667,.044,room%2?.376:-.381);break;
    case 'light':
       for(const [k,h] of [1,5,8,10].entries())tine(s(h+room),.065-.007*k,k*.093,1.413);
       noise(.769,.12,'lowpass',834,2139,.754);break;
    case 'heart':
       paperVoice(0,7,0,1.47,.063,.21);airWhistle(.471,1.12);break;
    case 'hurt':
       noise(.347,.104,'lowpass',2256,134,1.18);
       tone(169,43,.344,.131,'sine');break;
    case 'rescue':
       sweepQuill(.89);
       paperVoice(3,-1,.042,1.468,.091,.076);break;
    case 'saved':
       tine(s(5),.054,0,.713);tine(s(9),.046,.14,1.078);break;
    case 'win':
       noise(.653,.151,'bandpass',498,5126,.857);
       tine(s(12),.086,0,1.44);break;
    case 'field':
       sweepQuill(.761);
       noise(1.54,.163,'bandpass',272,2522,.907);
       tone(98,375,.741,.068,'sine',0,.214);
       paperVoice(4,4,.13,1.091,.078,.22);break;
    case 'refold':
       paperVoice(2,9,0,.7,.027,-.15);break;
 }
}
function linePassSound(h){
 if(!lanternArt?.root.visible||!lanternArt.run||clock-h.fly<.236&&clock>=h.fly)return;
 const p=lanternArt.run.joints[9],dt=clock-h.fly;
 const dist=distanceTo(P,p);
 if(dt>.12&&dt<.683&&h.range>=81&&dist<81&&clock>1.14){
    const rate=(h.range-dist)/dt;
    airWhistle(.209,343/(343-clamp(rate,-43,43)));
 }
 h.fly=clock;h.range=dist;
}
function lineUnderlay(){
 const h=lineSound,r=caravan,d=r.duty,f=liveFirefly();
 if(muted)return false;
 if(f&&f.tick<278){
    const beat=Math.floor(f.tick/33);
    if(beat!==h.field){
       h.field=beat;
       paperVoice(2,6+[0,2,5,4,7,9,8,11,12][beat],0,.717,.038-beat*.003,Math.sin(beat*1.36)*.63);
    }
 }else h.field=-1;
 let part='',beat;
 if(d){
    const won=d.phase==='finish';
    part=won?'cup':'moth';
    beat=won?Math.floor((linePrizeTicks-d.cue)/43):Math.floor(d.tick/(d.expert?27:34));
 }else if(r.call){
    part='fly';beat=Math.floor(r.call.tick/53);
 }else if(r.rider||r.grace>0&&P.state==='air'){
    part='ride';beat=Math.floor(clock/.36);
 }else{
    h.section='';h.beat=-1;linePassSound(h);return false;
 }
 if(beat===h.beat&&part===h.section&&clock>=h.last)return true;
 h.last=clock;h.beat=beat;h.section=part;
 if(part==='cup')lineChoir(beat);
 else if(part==='moth')lineRhythm(beat,d.stage,d.expert);
 else if(part==='fly'){
    if(beat===3)airWhistle(.713,1.13);
    if(beat===8||beat===14)sweepQuill(.32);
    if(beat%4===0)paperVoice(3,beat<8?-2:beat===8?1:3,0,2.719,.066,.267);
    paperVoice(beat%2?1:4,[2,5,7,8,6,8,12,9,5,6,8,11,10,8,7,10][beat]??6,0,1.241,.042,Math.cos(beat*1.235)*.463);
 }else{
    // Let the carriages fall quiet between phrases on a long ride.
    const bar=beat%64;
    if(bar<16||bar>=32&&bar<48)lineRhythm(beat,Math.floor(bar/32),0,true);
    else if(bar%2===0)noise(.124,bar%8?.027:.047,'bandpass',764,317,.943);
 }
 return true;
}
