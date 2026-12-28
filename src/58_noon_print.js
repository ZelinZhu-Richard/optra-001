/* One 120 Hz timestamp per point of a broken seal. This lets two
   very different routes to the same amount of damage race each other
   through all three acts. The cut scenes and pauses cost neither player
   time. The original PNG or MP4 carries no user input or save data. */
function noonCount(level,act=3){
 const lives=noonRules[level].life;
 return (act>0?lives[0]:0)+(act>1?lives[1]:0)+(act>2?lives[2]:0);
}
function noonChimes(times,level,length,until){
 if(!Array.isArray(times)||times.length!==length||length>noonCount(level))return false;
 let last=0;
 const a=noonCount(level,1),b=noonCount(level,2);
 for(let j=0;j<times.length;j++){
    const t=times[j];
    if(!Number.isInteger(t)||t<1||t>until||t<last||((j===a||j===b)&&t===last))return false;
    last=t;
 }
 return true;
}
function noonRace(level,marks,times){
 if(!Number.isInteger(level)||!noonRules[level]||!Number.isInteger(marks)||marks<1||marks>31||!(marks&1)||
    !noonChimes(times,level,noonCount(level),86400*120))return null;
 const gates=noonRules[level].life.map((_,i)=>times[noonCount(level,i+1)-1]);
 // No complete seal can be broken in a single second.
 if(gates.some((v,i)=>v-(gates[i-1]||0)<120))return null;
 return {level,marks,times:times.slice(),gates,ticks:gates[2]};
}
function hourFinish(n){
 if(n?.scene!=='won')return null;
 const race=noonRace(n.level,n.medals,n.chimes);
 return race?.ticks===Math.round(n.seconds/STEP)?race:null;
}
function noonPrintPack(race){
 if(!race||!noonRace(race.level,race.marks,race.times))return null;
 const out=new Uint8Array(9+race.times.length*4);
 const v=new DataView(out.buffer);
 out.set([68,78,1,race.level,race.marks]);
 for(let i=0;i<race.times.length;i++)v.setUint32(5+i*4,race.times[i]);
 v.setUint32(out.length-4,cardCrc(out,0,out.length-4));
 return out;
}
function noonPrintRead(b){
 if(!(b instanceof Uint8Array)||b[0]!==68||b[1]!==78||b[2]!==1||!noonRules[b[3]]||
    b.length!==9+4*noonCount(b[3]))return null;
 const v=new DataView(b.buffer,b.byteOffset,b.length),end=b.length-4;
 if(v.getUint32(end)!==cardCrc(b,0,end))return null;
 const times=[];
 for(let i=5;i<end;i+=4)times.push(v.getUint32(i));
 return noonRace(b[3],b[4],times);
}
function hourGap(n,rival){
 if(!n||rival?.level!==n.level||!n.chimes)return null;
 const t=Math.round(n.seconds/STEP),mine=n.chimes.length;
 let lo=0,hi=rival.times.length;
 while(lo<hi){
    const m=(lo+hi)>>>1;
    if(rival.times[m]<=t)lo=m+1;else hi=m;
 }
 const base=noonCount(n.level,n.act),amount=noonLife(n);
 const split=mine?Math.max(n.chimes[mine-1],lo>mine?t:0)-rival.times[mine-1]:null;
 return {t,mine,other:lo,delta:mine-lo,remaining:1-clamp((lo-base)/amount,0,1),split};
}
