/* Rubbings of an old mail road. Every plate lies on the same terrain
   triangles as the boots. Maintain enough contrast at twilight that a
   courier coming in over the rooftops can pick out the next turn. */
{
 const slab=new Sheet(false),ink=new Sheet(false);
 const rngStep=rng(77673);
 for(const [i,a] of westernStones.entries()){
    const special=i===0||i===westernStones.length-1||i%5===0;
    const w=special?.754:.556+rngStep()*.12;
    const u=special?.681:.434+rngStep()*.12;
    const dx=Math.cos(a.yaw),dz=-Math.sin(a.yaw);
    const corner=(x,z,h)=>{
       const X=a.x+dx*x-dz*z,Z=a.z+dz*x+dx*z;
       return [X,groundAt(X,Z)+h,Z];
    };
    const v=(j,d,h)=>corner(w*d*Math.cos(j*TAU/8+Math.PI/8),u*d*Math.sin(j*TAU/8+Math.PI/8),h);
    for(let j=0;j<8;j++){
       slab.quad(v(j,1,-.017),v(j,1,.053),v(j+1,1,.053),v(j+1,1,-.017),0x523131);
       slab.quad(v(j,1,.053),v(j,.889,.073),v(j+1,.889,.073),v(j+1,1,.053),special?0xecd17b:0xc6a977);
       slab.tri(corner(0,0,.091),v(j,.889,.073),v(j+1,.889,.073),special?0x1a505b:i%2?0xb6784f:0xc18b5d);
    }
    if(!special)continue;
    const arm=(x,z)=>corner(x,z,.112);
    // Folded letterhead arrow.
    for(const d of [-1,1]){
       ink.tri(arm(0,-.475),arm(0,.084),arm(d*.117,.111),d>0?0xffbc37:0xffec8a);
       ink.tri(arm(0,-.475),arm(d*.398,.22),arm(d*.117,.111),d<0?0xef8a2e:0xf1a138);
    }
    ink.quad(arm(-.097,.24),arm(0,.168),arm(.097,.24),arm(0,.394),0xffbc36);
 }
 const surface=model(slab,{crease:.119});
 surface.castShadow=false;
 const gold=model(ink,{crease:.01,extra:'glow+=c*.72;'});
 gold.castShadow=false;
}
