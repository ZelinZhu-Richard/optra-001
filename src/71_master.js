/* Stereo master for the game's own offline 48 kHz mix. Measure every
   tenth of a second after a K-weighting shelf and rumble filter. Pool
   overlapping windows, ignoring background silence. Keep the same gain
   on both sides of the image, even during a loud pan. */
function filmEnergy(left,right){
 const hop=4800,n=left.length,blocks=new Float64Array(Math.ceil(n/hop));
 for(const data of [left,right]){
    let a=0,b=0,c=0,d=0;
    for(let j=0;j<blocks.length;j++){
       const stop=Math.min((j+1)*hop,n);
       let sum=0;
       for(let i=j*hop;i<stop;i++){
          const v=data[i]-(-1.69065929318241*a+.73248077421585*b);
          const x=1.53512485958697*v-2.69169618940638*a+1.19839281085285*b;
          b=a;a=v;
          const y=x+1.99004745483398*c-.99007225036621*d;
          const sample=y-2*c+d;
          d=c;c=y;
          sum+=sample*sample;
       }
       blocks[j]+=sum;
    }
 }
 const windows=[];
 if(n<4*hop){
    windows.push(blocks.reduce((sum,v)=>sum+v,0)/Math.max(1,n));
 }else{
    for(let i=3;i<Math.floor(n/hop);i++){
       windows.push((blocks[i-3]+blocks[i-2]+blocks[i-1]+blocks[i])/(hop*4));
    }
 }
 function mean(floor){
    let sum=0,count=0;
    for(const e of windows)if(e>floor){sum+=e;count++;}
    return count?sum/count:0;
 }
 const minimum=1.1725e-7;
 const energy=mean(Math.max(minimum,mean(minimum)*.1));
 return energy>0?10*Math.log10(energy)-.691:-Infinity;
}
function masterFilm(left,right,target=-17.8){
 const level=filmEnergy(left,right);
 const gain=Number.isFinite(level)?clamp(10**((target-level)/20),.1,12):1;
 // Two-millisecond blocks. Look ahead ten milliseconds for an attack,
 // then release over the next fraction of a second. Both edges of each
 // interpolation stay under the block ceiling.
 const hop=96,n=left.length,m=Math.ceil(n/hop),need=new Float64Array(m+1);
 for(let j=0;j<m;j++){
    const stop=Math.min((j+1)*hop,n);
    let peak=0;
    for(let i=j*hop;i<stop;i++)peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));
    need[j]=Math.min(gain,.785/Math.max(peak,1e-7));
 }
 need[m]=gain;
 for(let j=0;j<m;j++){
    const g=need[j];
    if(g>=gain)continue;
    for(let k=1;k<=5&&j>=k;k++)need[j-k]=Math.min(need[j-k],g+(gain-g)*k/6);
 }
 const release=1-Math.exp(-.002/.084);
 let a=need[0];
 for(let j=0;j<m;j++){
    const b=Math.min(need[j],need[j+1],a+(gain-a)*release);
    const stop=Math.min((j+1)*hop,n);
    for(let i=j*hop;i<stop;i++){
       const g=a+(b-a)*(i-j*hop)/hop;
       left[i]*=g;right[i]*=g;
    }
    a=b;
 }
 return level;
}
