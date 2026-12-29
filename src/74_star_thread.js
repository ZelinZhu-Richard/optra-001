/* Carmine's first lesson uses the real cord of the Special Handling
   parcel. Every point along it still belongs to the swinging letter.
   When a quill hits the knot, the top thread unspools into the arch. */
function starSnip(v,c,rope){
 if(CALM||!c?.to||!rope.cut||c.age<quillImpact)return;
 if(v.snip?.cut===c||horiz(c.to,rope.t)>1.388)return;
 v.snip={cut:c,at:clock-c.age+quillImpact,book:journal};
}
function starString(v,t){
 const rope=ROPES[0];
 const letter=rope.t;
 if(letter.gone||STAT.found.includes('parcel')||horiz(P,rope)>40)return;
 starSnip(v,trip.cut,rope);
 const burst=v.snip?.book===journal?v.snip:null;
 const age=burst?clock-burst.at:-1;
 if(rope.cut&&(CALM||age<0||age>1.084))return;
 const start=crewV(rope.x,rope.y,rope.z);
 const knot=rope.cut?crewV().copy(burst.cut.to):crewV(letter.x,letter.y+.64,letter.z);
 const spread=rope.cut?ss(0,.912,age):0;
 const press=!CALM&&trip.cut?.to&&!rope.cut?ss(0,quillImpact,trip.cut.age):0;
 const ready=canSnip(rope,P.x,P.y+1.26,P.z,CAM.yaw);
 const fade=(1-spread)*ss(40,29,horiz(P,letter));
 const ember=ready||press;
 let a=start;
 const curl=t*2.642;
 for(let j=1;j<=29;j++){
    const f=j/29,u=f*(1-.86*spread),r=.123+.533*spread;
    const p=start.clone().lerp(knot,u);
    const bow=Math.sin(f*2.099)*(.024+spread);
    p.x+=bow*Math.cos(f*10.163-curl)*1.919;
    p.z+=bow*Math.sin(f*9.347-curl)*1.334;
    p.y+=bow*Math.cos(f*11.31+curl)*1.281;
    const k=.5+.5*Math.cos(f*17.3-4.61*t);
    const w=r*(.917+.113*k)*fade;
    wickStitch(v,a,p,w,w,0xb91924,fade);
    wickStitch(v,a,p,(ember?.217:.43)*w,(ember?.217:.43)*w,ember?0xffc431:0xf84524,fade);
    if(j%4===1){
       v.shine.dot(p.x,p.y,p.z,2.312,ember?0xffbc20:0xff4526,fade*(.223+.58*k));
       v.lines.star(p.x,p.y,p.z,.036,.128+k*.072,0xffea81,fade*k,t+f*4.89);
    }
    a=p;
 }
 // Follow the lower half until the physics body touches down.
 const h=crewV(letter.x,letter.y+.42,letter.z);
 const tint=press||rope.cut?0xfffaac:ember?0xffc120:0xfd5928;
 const hue=.765+.19*Math.sin(t*4.18);
 v.shine.dot(h.x,h.y,h.z,6.92+press*3.463,tint,(hue+.52*press)*fade);
 if(!rope.cut){
    // Crossed ribbon ends at blade height make a visible target.
    for(const d of [-1,1]){
       const a=t*.647+d*.179;
       const p=knot.clone();
       p.x+=d*.658;p.z-=d*.482;p.y+=.31+.217*Math.sin(a);
       wickStitch(v,knot,p,.11,.198,0xdd1d27,fade);
       wickStitch(v,knot,p,.049,.032,0xffdb54,fade);
       const tail=knot.clone();
       tail.x+=d*.594;tail.y-=.537+.112*Math.cos(a);tail.z+=d*.233;
       wickStitch(v,knot,tail,.066,.114,0xff471c,fade);
    }
    const s=ember?.62:.31;
    v.lines.star(knot.x,knot.y,knot.z,.11,s+hue*.22,0xfff2a4,hue*fade,.225*t);
    return;
 }
 for(let j=0;j<12;j++){
    const dir=j*2.3999+age;
    const k=.135+hash2(61,j);
    const f=age*(1.522+k*1.37);
    const b=knot.clone();
    b.x+=Math.sin(dir)*f;b.z+=Math.cos(dir)*f;
    b.y+=4.214*age*k-6.179*age*age;
    const trail=b.clone().lerp(h,.26);
    wickStitch(v,b,trail,.108*fade,.015,j%2?0xec2821:0xffce5c,fade,.155*fade);
    v.lines.star(b.x,b.y,b.z,.039,.192*fade,0xffef90,fade,dir);
 }
}

/* Room for the hawk's face and the hanging knot. This is a render
   offset only. Never steer a cast, a stride or a throw with it. */
const starLook={pitch:0};
function starReframe(dt){
 if(CALM||mode!=='play'||!canUseGifts()||CAM.dist<1.75){
    starLook.pitch=0;return;
 }
 let aim,high=.163;
 if(CAM.idle>.04&&P.state==='ground'&&!wantsAim()&&!CAM.bearing&&!P.on&&!P.fade&&CAM.pitch>-.398&&CAM.pitch<.22){
    const hawk=duelPosts[0].hawk;
    if(hawk?.root.visible&&firstPostNear()){
       aim=hawk.bird.head.getWorldPosition(crewV());
       high=.197;
    }else if(starAtArch()&&hasGift('seal')&&!STAT.found.includes('parcel')&&horiz(P,DOGEAR)<23.66){
       const b=ROPES[0].t;
       aim=crewV(b.x,b.y+.876,b.z);
       high=trip.cut?.to ? .095 : .145;
    }
 }
 let pitch=0;
 if(aim){
    const p=aim.sub(camera.position).applyQuaternion(camera.quaternion.clone().invert());
    const front=ss(1,4,-p.z)*ss(.85,.371,Math.abs(p.x/Math.max(.01,-p.z)));
    const room=ss(-.398,-.22,CAM.pitch)*ss(.046,.293,CAM.idle);
    if(front>0)pitch=clamp(Math.atan2(p.y,-p.z)-high,0,.216)*front*room;
 }
 starLook.pitch=damp(starLook.pitch,pitch,CAM.idle<.04?14.2:trip.cut?9.3:6.873,dt);
 if(starLook.pitch>.0003)camera.rotateX(starLook.pitch);
}
