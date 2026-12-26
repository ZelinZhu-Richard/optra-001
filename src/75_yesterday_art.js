/* A book made for two pairs of hands. The cogs, bearings and type high
   edges are geometry so that their silhouettes survive the rising shot. */
const clockInk={
 night:0x143349,black:0x101f31,steel:0x466782,deep:0x21475d,cyan:0x119597,
 teal:0x186d71,sea:0x20b29d,ice:0xb8f5dd,snow:0xfff8de,linen:0xf7deac,
 leaf:0xde9c50,honey:0xffcb50,gilt:0xe99e33,bronze:0xa85731,shade:0x643e3b,
 red:0xd43b26,rose:0xff6b43,wine:0x8b2f33,berry:0x793d79,pink:0xf86985
};
const clockMarks=[0x148fbb,0xf15a32,0x9962cd],clockEdges=[0x79efff,0xffc76d,0xf9beff];
const clockIndex=m=>(m&4)?2:(m&2)?1:0;
const clockRing=(s,x,y,z,r,w,ink,n=60)=>{
 for(let i=0;i<n;i++){
    const at=(k,d)=>[x+Math.sin(k*TAU/n)*d,y,z+Math.cos(k*TAU/n)*d];
    s.quad(at(i,r),at(i+1,r),at(i+1,r-w),at(i,r-w),ink);
 }
};
function clockStar(s,x,y,z,r,ink,tips=4){
 const a=i=>i*Math.PI/tips;
 const p=i=>[x+Math.sin(a(i))*r*(i%2?.346:1),y,z+Math.cos(a(i))*r*(i%2?.346:1)];
 for(let i=0;i<tips*2;i++)s.tri([x,y,z],p(i),p(i+1),ink,6);
}
function clockGear(s,r,n,spokes=6,ink=clockInk.gilt){
 const c=clockInk,w=r*.178,h=r*.136;
 const v=(a,l,y)=>[Math.sin(TAU*a/n)*l,y,Math.cos(TAU*a/n)*l];
 for(let i=0;i<n;i++){
    const pts=[i,i+.12,i+.21,i+.54,i+.63,i+1];
    const rr=[r,r,r+w*.78,r+w*.78,r,r];
    for(let j=1;j<6;j++){
       const a=pts[j-1],b=pts[j],ra=rr[j-1],rb=rr[j],core=r-w;
       s.quad(v(a,ra,h),v(b,rb,h),v(b,core,h),v(a,core,h),j===3?c.honey:ink);
       s.quad(v(a,ra,0),v(b,rb,0),v(b,rb,h),v(a,ra,h),j===3?c.bronze:c.shade);
       s.quad(v(a,core,0),v(a,core,h),v(b,core,h),v(b,core,0),c.bronze);
       s.quad(v(a,core,0),v(b,core,0),v(b,rb,0),v(a,ra,0),c.shade);
    }
 }
 for(let i=0;i<spokes;i++){
    const a=n*i/spokes;
    const pa=v(a,r-w*.6,h*.57),pb=v(a,.067*r,h*.57);
    spar(s,pa,pb,w*.392,ink,c.bronze);
 }
 s.ring(16,r*.24,-.08,r*.226,h*1.51,c.bronze,ink)
  .disc(16,r*.226,h*1.51,c.honey).disc(12,r*.142,h*1.55,c.night);
}
function clockEnvelope(s,size=1,seal=0xd9432a){
 const c=clockInk,w=size*.82,h=size*.49;
 s.box(0,0,0,2*w,2*h,.094*size,c.linen);
 const pt=(x,y,z)=>[w*x,h*y,z*size];
 const l=pt(-1,1,.058),r=pt(1,1,.058),b=pt(1,-1,.058),d=pt(-1,-1,.058),a=pt(0,.105,.104);
 s.tri(l,d,a,c.snow).tri(r,a,b,c.snow).tri(b,a,d,c.linen);
 const t=pt(0,-.346,.166);
 s.tri(l,t,r,c.snow);
 spar(s,l,t,.016*size,c.gilt);spar(s,t,r,.016*size,c.gilt);
 jewel(s,0,-.077*size,.175*size,.179*size,.179*size,.069*size,seal,c.wine,10);
 for(const side of [-1,1]){
    for(let i=0;i<5;i++){
       const x=side*(w-(i+.51)*.119*size);
       const z=.072*size;
       s.quad([x-.039*size,-h,z],[x+.02*size,-h,z],[x+.064*size,-h+.063*size,z],[x,-h+.063*size,z],
          i%2?c.cyan:c.red);
    }
 }
}
function clockDial(s,r,withTicks=true){
 const c=clockInk;
 s.ring(64,r,-.283,r,.122,c.bronze,c.gilt).disc(64,r,.123,c.honey).disc(64,.934*r,.137,c.night);
 clockRing(s,0,.143,0,r*.727,r*.012,c.gilt);
 clockRing(s,0,.144,0,r*.872,r*.013,c.linen);
 clockStar(s,0,.153,0,r*.661,c.teal,8);clockStar(s,0,.157,0,r*.577,c.steel);
 if(withTicks)for(let i=0;i<60;i++){
    const a=i*TAU/60,v=d=>[Math.sin(a)*d*r,.168,Math.cos(a)*d*r];
    spar(s,v(.85),v(i%5?.799:.695),r*(i%5?.0082:.022),i%5?c.linen:c.honey);
 }
 s.ring(12,.141*r,.156,.131*r,.241,c.shade,c.gilt).disc(12,.131*r,.241,c.honey);
}
function yesterdayMailClock(){
 const c=clockInk,s=new Sheet(false),p=yesterdayPoint;
 const root=branch(scene,p.x,p.y,p.z);root.rotation.y=-.9;
 s.ring(12,1.45,-.63,1.375,.21,c.night,c.teal,.077).disc(12,1.375,.21,c.leaf);
 s.ring(12,1.18,.21,.882,.486,c.gilt,c.bronze).disc(12,.88,.486,c.deep);
 for(const side of [-1,1]){
    const x=side*.725;
    s.box(x,1.36,.108,.16,1.94,.243,c.teal,c.honey)
     .box(x,1.2,.246,.062,1.21,.074,c.gilt);
    s.box(x,.628,.102,.31,.32,.44,c.deep,c.gilt);
    s.box(x,2.85,-.043,.19,1.51,.229,c.gilt,c.linen);
    jewel(s,x,3.64,-.044,.143,.233,.143,c.gilt,c.honey);
 }
 s.box(0,.856,0,1.279,.744,.534,c.cyan,c.ice);
 clockEnvelope(s.at(0,.926,.249),.514);
 clockDial(s.at(0,2.33,.08,0,1.407),1.296);
 s.at(0,0,0);
 for(const sign of [-1,1])spar(s,[sign*1.46,3.4,-.15],[0,4.069,-.15],.084,c.bronze,c.honey);
 s.box(0,3.5,-.193,2.78,.167,.711,c.night,c.cyan);
 clockEnvelope(s.at(0,4.17,-.054,0,0,-.198),.778);
 model(s,{crease:.092},root);
 const hand=branch(root,0,2.33,.08);hand.rotation.x=1.407;
 const g=new Sheet(false);
 g.box(0,.233,.391,.085,.062,1.088,c.linen).box(0,.26,.473,.035,.082,.89,c.rose);
 jewel(g,0,.265,0,.16,.182,.16,c.red,c.rose);
 const arrow=model(g,{crease:.09},hand);
 const halo=gleam(c.honey,1.71,.48,root);halo.position.set(0,4.185,.045);
 root.visible=false;
 return {root,arrow,halo};
}
