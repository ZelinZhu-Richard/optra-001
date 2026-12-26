/* A borrowed hour. Each letter brings its own sky. Interpolation in
   azimuth and elevation avoids a zero-length light direction when
   entering a clearing from the opposite hour or under the aurora. */
const wildHours=[
 {low:0xffcc82,mid:0xf88351,high:0x385780,haze:0xf9a578,
    key:0xffcc8c,above:0xe4efff,below:0xffb493,angle:-.686,height:.255,sun:4.63,fill:1.57,dusk:.071,
    foil:0xffa82c,edge:0xfff89a},
 {low:0xffe19a,mid:0x68e6cc,high:0x166789,haze:0x91d7c7,
    key:0xffecb8,above:0xd5f4ff,below:0xffbf9c,angle:-1.16,height:.4,sun:4.16,fill:1.54,dusk:.019,
    foil:0x74ffef,edge:0xe9ffdb},
 {low:0xfb99a2,mid:0x3d4388,high:0x090e35,haze:0x8066a0,
    key:0xe8eaff,above:0xcbdcff,below:0xd69dfa,angle:-.41,height:.36,sun:2.62,fill:1.93,dusk:.957,
    foil:0x93c6ff,edge:0xffcefe}
];
function wildLight(){
 const w=trip.wild;
 if(!w||w.light<=0||mode!=='play'&&mode!=='photo'&&mode!=='pause')return;
 const k=ss(0,1,w.light),id=w.den.index,p=wildHours[id];
 const tint=(c,v)=>c.lerp(tmpA.setHex(v),k);
 const s=U.uSun.value,az=Math.atan2(s.x,-s.z);
 const yaw=az+k*angDiff(p.angle,az),el=lerp(Math.asin(clamp(s.y,-1,1)),p.height,k);
 s.set(Math.sin(yaw)*Math.cos(el),Math.sin(el),-Math.cos(yaw)*Math.cos(el));
 tint(U.uSky0.value,p.low);tint(U.uSky1.value,p.mid);tint(U.uSky2.value,p.high);
 tint(scene.fog.color,p.haze);
 scene.fog.near=lerp(scene.fog.near,31,k);
 scene.fog.far=lerp(scene.fog.far,512-187*SKY.rain,k);
 tint(hemi.color,p.above);tint(hemi.groundColor,p.below);
 tint(sun.color,p.key);tint(U.uSunCol.value,p.key);
 sun.intensity=lerp(sun.intensity,p.sun*(1-.38*SKY.rain),k);
 hemi.intensity=lerp(hemi.intensity,p.fill+.24*SKY.rain,k);
 U.uDusk.value=lerp(U.uDusk.value,p.dusk,k);
 polarInk.value=lerp(polarInk.value,id===2?1:0,k);
}
function denMotes(g,w){
 const k=ss(.12,.94,w.light);if(!k||CALM)return;
 const id=w.den.index,p=wildHours[id],t=w.t;
 // Keep the inner few metres clear for attack telegraphs. Use the
 // same batch as the ground print. Never consume simulation entropy.
 for(let i=0;i<104;i++){
    const u=hash2(i,137),v=hash2(i,511);
    const a=i*2.401+.062*t,r=5.6+v*15.3;
    const y=(u*19+t*(id===1?1.3:id===2?.651:1.799))%11;
    const x=w.den.x+Math.sin(a)*r+Math.sin(t*.72+u*51)*1.75;
    const z=w.den.z+Math.cos(a)*r;
    const h=1.3+(id===0?11-y:y),fade=ss(0,1.1,y)*(1-ss(8.7,11,y));
    const c=wildPoint(x,w.den.y+h,z);
    const glow=k*fade*(.63+.28*Math.cos(u*57+1.9*t));
    const size=.045+.082*v;
    g.spark(c,size,i%3?p.foil:p.edge,glow,i+t*.61);
    if(i%3===0)g.spark(c,size*1.82,p.edge,glow*.26,i+t*.61+1.57);
 }
}
