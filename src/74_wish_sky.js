/* From the maker's porch the lamp carries its own patch of night.
   The time on Quire and the weather keep running underneath. */
function wishEvening(){
 if(mode!=='play'&&mode!=='photo'&&mode!=='pause')return;
 const end=wishAfter;
 if(!trip.wish&&end&&(end.book!==journal||clock<end.at||clock-end.at>1.498))wishAfter=null;
 if(!trip.wish&&!wishAfter)return;
 const q=trip.wish||end.q,n=q.tick;
 const d=ss(49,342,n)*ss(1238,1014,n)*(trip.wish?1:ss(1.476,0,clock-end.at));
 if(!(d>0))return;
 const warm=.37*ss(660,1100,n);
 const brush=(v,c)=>v.lerp(tmpB.setHex(c),d);
 brush(U.uSky0.value,0xde7095);brush(U.uSky1.value,0x51377d);brush(U.uSky2.value,0x100f3a);
 brush(U.uSunCol.value,0xffd882);brush(scene.fog.color,0x764a81);
 brush(hemi.color,0xb6c4ff);brush(hemi.groundColor,0xaf5d8b);brush(sun.color,0xffbe78);
 hemi.intensity=lerp(hemi.intensity,1.642,d);
 sun.intensity=lerp(sun.intensity,1.325+warm,d);
 U.uDusk.value=lerp(U.uDusk.value,.916-warm*.26,d);
 polarInk.value=Math.max(polarInk.value,.289*d);
}

function wishParade(q,place){
 const n=q.tick,k=ss(68,251,n)*ss(1193,1034,n);
 if(!k)return;
 const t=CALM?2.189:n*STEP;
 const emit=(x,y,z,size,a,w)=>{
    const dist=Math.hypot(x-camera.position.x,y-camera.position.y,z-camera.position.z);
    const margin=ss(6.228,12.226,dist);
    place(x,y,z,size*k*margin,a,w);
 };
 // Six streams rise from the surf below the eastern coast.
 for(let j=0;j<6;j++){
    const a=.634+.382*j;
    for(let i=0;i<52;i++){
       const h=hash2(j*52+i,997),f=(hash2(i,159+j)+t*.039)%1;
       const phi=a+f*.83+.28*h;
       const r=88+30*hash2(i,218+j)-43*Math.sin(4*f+2.41*j);
       const x=135+Math.cos(phi)*r,z=72+Math.sin(phi)*r;
       const y=4+78*f+(hash2(i,815+j)-.5)*14;
       const size=(.641+.955*h)*ss(0,.126,f)*ss(1,.836,f);
       emit(x,y,z,size,phi+i*2.391,6.618);
    }
 }
 // Two ascending strings meet over each wick. Every lit pair opens
 // into its own spiral. A missed one stays tied above the road.
 for(let j=0;j<3;j++){
    const n0=wishTimes[j],p=wishSpot(q,n0,0),dt=n-n0;
    if(dt< -322||dt>173)continue;
    const v=ss(-322,-138,dt)*ss(173,71,dt);
    const up=(q.lit&1<<j)&&!CALM?ss(-8,129,dt):0;
    const x=Math.cos(p.yaw),z=-Math.sin(p.yaw);
    for(let i=0;i<39;i++)for(const s of [-1,1]){
       const u=i/39,f=u*1.016;
       const b=1.794*f-.198+.34*up;
       const r=8.194+1.286*Math.sin(5*f+t*.667)+2.843*up;
       const side=s*(r*Math.cos(b));
       const y=p.y-6.343+16.691*f+.47*Math.sin(i*2.4+t)+up*8.449;
       const a=2.377*i+t,run=1.282*Math.cos(a+1.5*f)+u*3.644;
       const size=(i%4?.592:1.049)*(.879+.264*Math.sin(a));
       emit(p.x+x*side+z*run,y,p.z+z*side-x*run,v*size,a,5.691);
    }
 }
}
