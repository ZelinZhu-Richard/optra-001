/* Most of the town has paved streets. Soil is lifted to the roofs
   in a bucket and kept in octagonal tubs. The fruit islands have
   their own ground. Keep the shore landings and all air shafts clear. */
function crewSapling(f,id,x,y,z,h,sort,pot=true){
 const radius=h*(sort==='pine'?.162:sort==='willow'?.367:.338);
 const wide=Math.max(.91,radius*(sort==='pine'?.853:.526));
 const r=pot?wide:Math.max(.882,radius*.417);
 if(f.trees.some(t=>crewGap(t,{x,z})<(radius+t.radius)*.684))return;
 if(f.stops.some(p=>crewGap(p,{x,z})<4.18+r)||
    f.gusts.some(p=>crewGap(p,{x,z})<p.r+r*.731)||
    f.beams.some(p=>crewGap(p,{x,z})<r+1.347)||
    f.quays.some(p=>Math.abs(z-p.z)<5&&Math.abs(x-p.x)<9))return;
 const cells=f.grid.get(crewCell(x,z));
 if(!cells||Math.abs(f.floor(x,z)-y)>.214)return;
 for(const s of cells){
    if(s.static&&s.y>y+.297&&crewWithin(s,x,z,r+.57))return;
 }
 f.zone=id;
 const n=f.trees.length,stem=Math.max(.211,h*.044),trunk=h*(sort==='pine'?.425:.594);
 const p={id:n,town:id,x,y,z,h,sort,radius,pot,r,stem,trunk};
 if(pot)crewDisk(f,x,y+.216,z,r,{base:y-.026,kind:'garden',sides:10,extra:p});
 crewDisk(f,x,y+trunk,z,stem,{base:y,kind:'trunk',sides:7,extra:p});
 const rise=sort==='pine'?.828:.919;
 crewDisk(f,x,y+h*rise,z,sort==='pine'?radius*.421:radius*.619,
    {deep:.147,kind:'leaves',pass:true,sides:8,extra:p});
 f.trees.push(p);
 return p;
}
function crewPlanGardens(f){
 const choices=[
    ['pine','orange','orange'],['orange','lemon','pine'],['copper','pine','orange'],
    ['blossom','willow','blossom'],['pine','lemon','pine'],['orange','pine','copper'],
    ['pine','orange','willow'],['pine','pine','copper']
 ];
 for(const [i,p] of CREW_QUARTERS.entries()){
    const a=p.w*.5,b=p.d*.5,k=p.cut;
    let seed=691*i+341;
    const put=(x,z,base=9,sort='')=>{
       const n=seed++,c=choices[i][Math.floor(hash2(n,243)*3)];
       crewSapling(f,i,x+p.x,p.y,z+p.z,base*(.84+.431*hash2(n,894)),sort||c);
    };
    if(!i){
       put(-6.712,-5.018,8.127,'orange');put(7.017,-9.187,9.11,'orange');
       put(-12.346,-19.187,11.381,'pine');put(-22,2.147,13,'pine');
       put(22,-5.914,8.74);put(20.41,14.23,9.15);put(-21,13.36,7.49);put(-15.21,-17.65,8.42,'lemon');put(17.831,-17.82,11.43,'pine');
       put(7.82,12.384,6.12,'lemon');put(-7.61,12.418,6.74,'orange');
       continue;
    }
    for(const d of [-1,1]){
       if(i!==7){
          for(const h of [-1,1]){
             put(d*8.37,h*(b-4.836),8.51);
             put(d*(a-k*.675-3.71),h*(b-k*.475-3.727),13.91);
             put(d*(a-k-.83),h*(b-3.18),7.42);
             put(d*(a-3.963),h*(b-k-1.367),11.1);
             put(d*(a-12.263),h*9.473,8.136);
             put(d*8.247,h*16.637,7.34);
             put(d*13.72,h*9.283,9.103);
          }
       }else{
          put(d*17.496,32.711,15.92,'pine');
          put(d*24.481,32.191,10.62,'pine');
          put(d*39.618,10.476,15.24,'pine');
       }
    }
 }
 for(const p of f.islets){
    const n=p.type==='copse'?15:p.type==='pool'?11:p.type==='loft'?7:5;
    for(let i=0;i<n;i++){
       const a=i*2.39996323+p.id*.6765;
       const r=p.r*(.494+.389*hash2(i,p.id+390));
       const x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;
       const h=6.62+7.016*hash2(i+117,p.id+3)+(p.type==='copse'?3.93:0);
       crewSapling(f,p.town,x,p.y,z,h,choices[p.town][(i+p.id)%3],p.type!=='copse');
    }
 }
}
