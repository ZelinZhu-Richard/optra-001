/* Dynamic resolution is a response to repeated missed frames. A browser
   presenting evenly at 30 Hz stays sharp. Cutting the pixel count cannot
   make that clock send another callback. A short probe distinguishes a
   sustained 30 Hz cadence from a GPU that could sustain 60 at less load. */
const clarityModes=['auto','detail','speed'];
function qualityState(small=false,density=1,setting='auto'){
 const cap=clamp(density,.72,small?1.5:1.75);
 const preferred=clarityModes.includes(setting)?setting:'auto';
 const ratio=preferred==='detail'?cap:preferred==='speed'?Math.min(1,cap):Math.min(small?1.25:1.5,cap);
 return {small,cap,preferred,ratio,far:preferred==='speed'?.72:1,ms:16.67,limit:cap,reserved:0,samples:[],slow:0,headroom:0,
   overload:0,probe:null,skip:12,guard:0,probed:false,lastMedian:0,lastP90:0,returned:false};
}
function scaleQuality(q,ratio,far=q.far){
 const next=clamp(ratio,.72,q.cap),range=clamp(far,.55,1);
 if(Math.abs(next-q.ratio)<.005&&Math.abs(range-q.far)<.005)return false;
 q.ratio=next;q.far=range;
 q.slow=q.headroom=0;q.skip=10;
 return true;
}
function qualityTick(q,ms,spare=false){
 if(!Number.isFinite(ms)||ms<=0||ms>790){q.overload=0;return false;}
 // If the first cut has left ample room in both measured budgets,
 // stop at one pixel per CSS pixel and keep the intermediate effects.
 // Retry once from the lowest tier. Sustained heavy frames can always
 // escape it again without a loop of alternating framebuffer sizes.
 if(q.preferred==='auto'&&q.far>.9)q.returned=false;
 if(spare&&ms>40&&q.preferred==='auto'&&q.far<=.8&&q.ratio<=1.05&&
    (q.far>=.77||!q.returned)){
    q.slow=q.headroom=q.overload=0;q.samples.length=0;q.probe=null;
    if(q.far<.77)q.returned=true;
    return scaleQuality(q,Math.min(1,q.cap),Math.max(.782,q.far));
 }
 // A slow renderer can miss the entire sampling window. A lone shader
 // compile, a hidden tab or a steady low-power display must not trigger
 // this path. Intervene only for a sustained run below twelve fps.
 q.overload=ms>83?q.overload+1:Math.max(0,q.overload-3);
 if(q.overload>=8&&q.preferred==='auto'){
    q.overload=0;
    const full=q.ratio>1.05&&q.far>.817;
    const ratio=Math.min(q.ratio,full?.924:.72);
    const far=Math.min(q.far,full?.782:.584);
    if(scaleQuality(q,ratio,far)){
       q.samples=[];q.probe=null;q.guard=2;q.skip=9;return true;
    }
 }
 if(ms>190)return false;
 q.ms+=(ms-q.ms)*.06;
 if(q.preferred!=='auto')return false;
 if(q.skip>0){q.skip--;return false;}
 q.samples.push(ms);
 if(q.samples.length<48)return false;
 const sorted=q.samples.sort((a,b)=>a-b);
 const median=(sorted[23]+sorted[24])*.5,p90=sorted[43],p10=sorted[4];
 q.lastMedian=median;q.lastP90=p90;
 q.samples=[];
 if(q.guard>0)q.guard--;
 if(q.reserved>0&&--q.reserved===0){q.limit=q.cap;q.probed=false;}
 // A refresh cap has a narrow distribution, even with timer quantisation.
 const steady30=median>30.2&&median<36.5&&p90-p10<5.85;
 if(q.probe!==null){
   const original=q.probe;q.probe=null;
   if(median>26.5){
     q.guard=steady30?0:3;
     return scaleQuality(q,original);
   }
   // A real frame-rate gain at the lower setting is useful. Keep it
   // for about a minute before testing the available headroom again.
   q.limit=q.ratio;q.reserved=84;q.guard=9;
 }
 if(steady30){
    q.slow=0;
    if(!q.probed&&q.guard===0&&q.ratio>1.07){
       q.probe=q.ratio;q.probed=true;
       return scaleQuality(q,q.ratio*.84);
    }
 }
 if(!steady30&&(median>21.9||p90>29.2)){
    q.headroom=0;
    if(++q.slow<2&&median<45)return false;
    q.slow=0;q.guard=8;
    if(q.ratio>.824)return scaleQuality(q,Math.max(.82,q.ratio*.855));
    if(q.far>.59)return scaleQuality(q,q.ratio,q.far-.20);
    return median>38&&scaleQuality(q,.72);
 }
 q.slow=0;
 if(p90<19.9||steady30){
    q.headroom++;
    if(q.guard||q.headroom<4)return false;
    q.headroom=0;
    if(q.ratio<Math.min(q.cap,1))return scaleQuality(q,Math.min(q.cap,1));
    if(q.far<.99)return scaleQuality(q,q.ratio,q.far+.18);
    if(q.ratio<q.limit-.01){
       q.guard=3;
       return scaleQuality(q,Math.min(q.limit,q.ratio*1.145));
    }
 }else q.headroom=0;
 return false;
}
/* Assigning a canvas dimension clears it even when the value is
   unchanged. Three's setPixelRatio also resizes behind the scenes.
   Apply a logical size and scale in one transaction instead. */
function fitSurface(target,size,w,h,ratio){
 target.getSize(size);
 const c=target.domElement;
 if(size.x===w&&size.y===h&&Math.abs(target.getPixelRatio()-ratio)<.000001&&
    c.width===Math.floor(w*ratio)&&c.height===Math.floor(h*ratio))return false;
 target.setDrawingBufferSize(w,h,ratio);
 return true;
}

function outputRatio(q,width,height){
 const budget=q.small?2800000:5800000;
 const pixelLimit=Math.sqrt(budget/Math.max(1,width*height));
 return Math.min(q.ratio,pixelLimit,8192/Math.max(width,height,1));
}
