function quantile(vals,p){
 const a=vals.slice().sort((x,y)=>x-y),i=(a.length-1)*p,j=Math.floor(i);
 return a[j]+(a[Math.min(j+1,a.length-1)]-a[j])*(i-j);
}
export const q=(a,p=.5)=>quantile(a,p);
export const num=x=>Number(x.toFixed(x>10000?0:x>=10?1:3));
export const spread=a=>num(q(a))+' ['+num(q(a,.25))+'–'+num(q(a,.75))+']';
export const column=(rows,key)=>rows.map(row=>key.split('.').reduce((d,k)=>d?.[k],row));
export function stats(a,b,key){
 const x=column(a,key),y=column(b,key);
 if(![...x,...y].every(Number.isFinite))return;
 const delta=x.map((v,i)=>v-y[i]);
 const improvement=a.length&&b.length&&q(x)>0?((1-q(y)/q(x))*100).toFixed(1)+'%':'';
 const diff=a.length&&b.length?spread(delta)+'  '+delta.filter(v=>v>0).length+'/'+a.length:'';
 console.log(key.padEnd(15),...(a.length?[spread(x).padEnd(26)]:[]),...(b.length?[spread(y).padEnd(26)]:[]),improvement.padStart(7),diff);
}
