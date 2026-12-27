/* A shared set of swells drives sailing, spray, floating objects and the
   vertex shader. Periods have a common multiple to keep phase accurate even
   when a saved trip has been at sea for hours. Distances and heights in metres. */
const swellCycle=TAU*100;
const oceanSwell=[
 // x and z wavenumbers, angular frequency, amplitude, phase at origin
 [.163,.234,1.29,.315,0],
 [-.093,.459,1.82,.152,2.38],
 [-.61,-.229,2.21,.084,5.32],
 [.786,.33,2.46,.056,1.42]
];
const tideHeave=(wind,rain)=>.53+.044*clamp(wind,1,14)+.24*rain;
function waveAt(x,z,t,wind,rain,depth,out){
 const k=ss(166,214,Math.hypot(x,z))*ss(.16,5.3,depth)*tideHeave(wind,rain);
 let y=0,dx=0,dz=0,vy=0;
 if(k>1e-5){
   const beat=t%swellCycle;
   for(let i=0;i<oceanSwell.length;i++){
     const w=oceanSwell[i];
     const phase=w[0]*x+w[1]*z-w[2]*beat+w[4];
     const amp=w[3]*k,rate=Math.cos(phase)*amp;
     y+=Math.sin(phase)*amp;dx+=w[0]*rate;dz+=w[1]*rate;vy-=w[2]*rate;
   }
 }
 if(out){out.y=y;out.dx=dx;out.dz=dz;out.vy=vy;out.k=k;}
 return y;
}
function seaLevel(x,z,out=null){
 return waveAt(x,z,clock,SKY.u,SKY.rain,-groundAt(x,z),out);
}

/* Foamy run-up on the last handspan of beach. The front wets ink
   without changing the old swimming or sailing collision plane. */
function beachWash(x,z,t,k){
 const coast=ss(136,176,Math.hypot(x,z));
 if(!coast)return 0;
 const a=t%swellCycle;
 const wave=.5+.5*Math.sin(x*.133+z*.092+a*1.27+.56*Math.sin(a*.66-z*.35));
 const height=.291+.052*Math.cos(a*.42+x*.34-z*.33);
 return coast*(.009+height*(.61+.42*k)*wave*wave);
}
