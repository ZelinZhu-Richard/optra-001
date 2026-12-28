function quantile(vals,p){
 const a=vals.slice().sort((x,y)=>x-y),i=(a.length-1)*p,j=Math.floor(i);
 return a[j]+(a[Math.min(j+1,a.length-1)]-a[j])*(i-j);
}
export const q=(a,p=.5)=>quantile(a,p);
export const num=x=>Number(x.toFixed(x>10000?0:x>=10?1:3));
export const spread=a=>num(q(a))+' ['+num(q(a,.25))+'–'+num(q(a,.75))+']';
export const column=(rows,key)=>rows.map(row=>key.split('.').reduce((d,k)=>d?.[k],row));
// Percentile bootstrap of the median paired difference. A fixed seed keeps
// a report reproducible. Beyond noise means that zero is outside.
export function interval(delta,runs=10000){
 let seed=0x2f6e2b1;
 const random=()=>{
    seed=seed+0x6d2b79f5|0;
    let t=Math.imul(seed^seed>>>15,1|seed);
    t=t+Math.imul(t^t>>>7,61|t)^t;
    return ((t^t>>>14)>>>0)/4294967296;
 };
 const medians=[];
 for(let i=0;i<runs;i++)medians.push(q(delta.map(()=>delta[Math.floor(random()*delta.length)])));
 return [q(medians,.025),q(medians,.975)];
}
export function verdict([low,high]){
 return low>0?'lower':high<0?'HIGHER':'within noise';
}
export const range=a=>num(Math.min(...a))+'–'+num(Math.max(...a));
export function stats(a,b,key){
 const x=column(a,key),y=column(b,key);
 if(![...x,...y].some(Number.isFinite))return;
 // Never drop a metric because one run lacks it.
 if(![...x,...y].every(Number.isFinite)){
    console.log(key.padEnd(15),'MISSING in A runs',x.flatMap((v,i)=>Number.isFinite(v)?[]:[i]).join(',')||'-','B runs',y.flatMap((v,i)=>Number.isFinite(v)?[]:[i]).join(',')||'-');
    return;
 }
 const delta=x.map((v,i)=>v-y[i]);
 const improvement=a.length&&b.length&&q(x)>0?((1-q(y)/q(x))*100).toFixed(1)+'%':'';
 const paired=a.length&&b.length,ci=paired&&interval(delta);
 const diff=paired?spread(delta)+'  95% CI '+ci.map(num).join(' to ')+'  '+verdict(ci)+'  '+delta.filter(v=>v>0).length+'/'+a.length:'';
 console.log(key.padEnd(15),...(a.length?[spread(x).padEnd(26)]:[]),...(b.length?[spread(y).padEnd(26)]:[]),improvement.padStart(7),diff); console.log(''.padEnd(15),...[x,y].filter(v=>v.length).map(v=>('range '+range(v)).padEnd(26)));
}
