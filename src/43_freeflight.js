/* Ravel returns to the same air as the courier. A closed cubic B-spline
   keeps the bank continuous across the end of a lap. Sample its length
   once and invert that table to give the ray a constant ground speed. */
const rayTour=[
 [-126,38,193],[-88,39,153],[-43,50,128],[29,66,108],[119,67,149],
 [207,67,111],[223,75,8],[133,97,-4],[88,129,-68],[33,175,-110],
 [-55,141,-91],[-94,76,-151],[-192,58,-147],[-247,74,-72],[-176,112,0],
 [-148,96,91],[-231,54,162],[-228,38,237],[-181,38,243]
];
const rayParts=48,rayLap=rayTour.length*rayParts,raySpeed=15.4;
function rayRoute(u,r={}){
 const j=Math.floor(u),f=u-j,n=rayTour.length;
 const a=rayTour[j%n],b=rayTour[(j+1)%n],c=rayTour[(j+2)%n],d=rayTour[(j+3)%n];
 for(let k=0;k<3;k++){
    const div=(b[k]-a[k])-(c[k]-b[k]),jerk=(d[k]-c[k])-(c[k]-b[k])+div;
    const v=(a[k]+4*b[k]+c[k])/6+f*((c[k]-a[k])/2+f*(-div/2+f*jerk/6));
    const dv=(c[k]-a[k])/2+f*(-div+f*jerk/2),ddv=-div+f*jerk;
    if(!k){r.x=v;r.dx=dv;r.ax=ddv;}
    else if(k===1){r.y=v;r.dy=dv;}
    else {r.z=v;r.dz=dv;r.az=ddv;}
 }
 return r;
}
const rayMiles=(()=>{
 const lengths=new Float64Array(rayLap+1);
 let a=rayRoute(0);
 for(let i=1;i<=rayLap;i++){
    const b=rayRoute(i/rayParts);
    lengths[i]=lengths[i-1]+Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);a=b;
 }
 return lengths;
})();
const rayPeriod=rayMiles[rayLap]/raySpeed;
function homeFlight(t,r={}){
 const length=rayMiles[rayLap],s=(t*raySpeed%length+length)%length;
 let lo=0,hi=rayLap;
 while(hi-lo>1){
    const mid=lo+hi>>1;
    if(rayMiles[mid]>s)hi=mid;else lo=mid;
 }
 const part=(s-rayMiles[lo])/(rayMiles[hi]-rayMiles[lo]);
 rayRoute((lo+part)/rayParts,r);
 const flat=Math.hypot(r.dx,r.dz);
 const bend=(r.ax*r.dz-r.az*r.dx)/(flat*flat*flat);
 r.yaw=Math.atan2(r.dx,r.dz);
 r.pitch=-Math.atan2(r.dy,flat)+.093;
 r.roll=-Math.atan(clamp(bend*raySpeed*raySpeed/13,-.504,.504));
 r.beat=t*1.69;
 return r;
}
