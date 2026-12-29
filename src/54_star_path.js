/* The arch is a solid slab, 4.6 m deep. Across the strip cut by the
   two faces, check the courier's width against the inside edge of each
   foot. A wind-blown parcel can come to rest on either side. */
function starArchBend(from,to){
 const c=Math.cos(DOGEAR.yaw),s=Math.sin(DOGEAR.yaw);
 const local=p=>{
    const x=p.x-DOGEAR.x,z=p.z-DOGEAR.z;
    return {x:x*c-z*s,z:x*s+z*c};
 };
 const a=local(from),b=local(to);
 // Once both endpoints are inside the opening the courier can walk
 // toward the parcel, including one nestled at the foot of a pillar.
 if(Math.max(Math.abs(a.x),Math.abs(b.x))<=5.013)return false;
 if(Math.hypot(a.x,a.z)<.84||Math.hypot(b.x,b.z)<.84)return false;
 const gap=b.z-a.z,depth=3.227;
 if(a.z>depth&&b.z>depth||a.z< -depth&&b.z< -depth)return false;
 const enter=Math.abs(gap)>.0001?sat((-depth-a.z)/gap):0;
 const leave=Math.abs(gap)>.0001?sat((depth-a.z)/gap):1;
 const x=lerp(a.x,b.x,enter),y=lerp(a.x,b.x,leave);
 return Math.max(Math.abs(x),Math.abs(y))>4.342;
}
function starParcelPath(){
 const target=mapGoal('parcel');
 if(!target||completed('parcel'))return null;
 if(!ROPES[0].cut&&!STAT.found.includes('parcel'))return {stage:'cut',target};
 if(starArchBend(P,target)){
    const {x,z}=DOGEAR;
    return {stage:'through',target:{x,y:groundAt(x,z),z}};
 }
 return {stage:STAT.found.includes('parcel')?'door':'find',target};
}
