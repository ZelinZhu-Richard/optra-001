/* Instantaneous streamlines of the glider's air field.
   The weather clock is held fixed along one curve. Its parameter is travel
   time in that field, so a flash takes longer to cross a sheltered hollow. */
function sampleStream(out,index,x,y,z,seconds,limit,spacing,wind,bed){
  const u={},mid={};
  let n=0;
  for(;n<=limit;n++){
    const floor=bed(x,z);
    if(!Number.isFinite(floor)||y<floor+.08)break;
    wind(x,y,z,u);
    const speed=Math.hypot(u.x,u.y,u.z);
    if(!(speed>.13)||!Number.isFinite(speed))break;
    out[index++]=x;out[index++]=y;out[index++]=z;
    out[index++]=n*spacing+seconds;out[index++]=u.hot;out[index++]=u.lift;
    wind(x+u.x*spacing*.5,y+u.y*spacing*.5,z+u.z*spacing*.5,mid);
    x+=mid.x*spacing;y+=mid.y*spacing;z+=mid.z*spacing;
  }
  return n;
}
function brushWind(out,index,x,y,z,offset,segments,step){
  return sampleStream(out,index,x,y,z,offset,segments,step,airAt,groundAt);
}

/* Seed on a stationary lattice. The stencil moves in whole tiles, fading
   its outer ring. Extra traces start near live fire and paper organ pipes,
   so a narrow plume can never fall between two rows of seeds. */
function windSeeds(brush,who,level=1){
  const reach=level===0?30:41,base=level===0?8.35:7.9;
  const cx=Math.round(who.x/base),cz=Math.round(who.z/base);
  const radius=Math.ceil(reach/base);
  const height=who.y+1.4;
  for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++){
    const u=cx+i,v=cz+j,phase=((u*157+v*27371)&1023)/1024;
    const x=(u+.55*(phase-.5))*base,z=(v+.51*(Math.sin(phase*47.4)))*base;
    const lng=Math.hypot(x-who.x,z-who.z),strength=1-ss(reach*.56,reach,lng);
    if(strength<.05)continue;
    const land=Math.max(.05,groundAt(x,z));
    const y=Math.max(land+1.94+Math.abs(Math.sin(u*86.1+v*2.9))*5.41,height+Math.sin(phase*21.57)*6.7);
    if(y-height>30)continue;
    brush.stream(x,y,z,phase*1.84,.129,strength*.91);
  }
  for(const v of currents){
    const a=currentStrength(v);
    if(a<=0||Math.hypot(v.site.x-who.x,v.site.z-who.z)>reach+v.width)continue;
    const count=level===0?10:17;
    for(let j=0;j<count;j++){
      const k=j*2.4,r=v.width*(.28+.51*Math.sqrt(j/count));
      const y=Math.max(1.2,height-v.site.y-18)+j%4;
      brush.stream(v.site.x+r*Math.cos(k),v.site.y+y,v.site.z+r*Math.sin(k),j*.739,.157,a*.79);
    }
  }
  // Use a bounded sample on broad fires. Heat can coexist with a slope
  // updraft, which is already included in the integrated direction.
  if(!PL.length)return;
  let budget=level===0?11:28;
  const stride=Math.max(1,Math.floor(PL.length/130));
  for(let i=0;i<PL.length&&budget>0;i+=stride){
    const q=PL[i];if(q[3]<.13||Math.abs(q[0]-who.x)>reach||Math.abs(q[2]-who.z)>reach)continue;
    const h=Math.max(1.34,height-q[1]-19);
    if(h>q[4])continue;
    const d=q[5]*h*SKY.u;
    for(let k=0;k<(PL.length<8?4:1)&&budget>0;k++,budget--){
      const a=(i+3*k)*2.39;
      brush.stream(q[0]+SKY.dx*d+Math.cos(a),q[1]+h,q[2]+SKY.dz*d+Math.sin(a),a,.145,.91);
    }
  }
}
function windReading(air){
  const vertical=air.y,speed=Math.hypot(air.x,air.z);
  if(air.hot>1.2&&vertical>.84)return ['Heat',vertical,'↑','hot'];
  if(vertical>.79)return ['Lift',vertical,'↑','lift'];
  if(vertical<-.76)return ['Downdraft',-vertical,'↓','sink'];
  if(air.expo<.45)return ['Shelter',speed,'','lee'];
  return ['Wind',speed,'','wind'];
}
