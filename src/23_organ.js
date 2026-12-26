/* The rook's organ. Wind from the mouth of the gap runs up the cliff
   and bends over the lip. It catches the open letter like any other vent. */
const rookGap=seaStop('rook'),pipeMouth=postSite(rookGap,0,44.68);
const flueDepth=y=>44.68-17.71*ss(32.22,68.13,y);
function rookWind(x,y,z,air){
 if(y<-.84||y>76||x>-285||Math.abs(z-rookGap.z)>27||!tideOpen())return;
 const {cos:a,sin:b,x:ox,z:oz}=rookGap;
 const u=(x-ox)*a+(z-oz)*b,v=(z-oz)*a-(x-ox)*b;
 const offset=u-flueDepth(y);
 const edge=(1-ss(7.5,13.67,Math.hypot(offset,v)))*ss(2,4.15,y);
 const force=edge*(1-ss(57.74,71.18,y));
 const lip=ss(53,64,y)*(1-ss(67,76,y))*ss(6,18,u)*(1-ss(38,50,u))*(1-ss(9,16,Math.abs(v)));
 const lee=ss(53,56.4,y)*(1-ss(68,76,y))*(1-ss(10,18,Math.hypot(u-1,v)));
 const influence=Math.max(edge,lip,lee);
 if(!influence)return;
 const vent=force*(1-ss(49,57,y));
 const climb=clamp(-offset*1.81,-9.41,9.41)*vent;
 const draft=climb-10.08*lip*(1-lee)+lee*clamp((7-u)*1.24+1.19,-4.87,4.49);
 const centring=clamp(-v*1.6,-8.65,8.65)*influence;
 air.x=air.x*(1-influence)+a*draft-b*centring;
 air.z=air.z*(1-influence)+b*draft+a*centring;
 air.lift=Math.max(air.lift,force*18.95);
}
function atReed(){
 return tideOpen()&&P.y<69&&P.x<-281&&Math.abs(P.z-rookGap.z)<22&&horiz(P,pipeMouth)<15.8;
}

function overRoost(){
 return tideOpen()&&P.state==='glide'&&P.y>55.8&&P.y<70.81&&horiz(P,rookGap)<19.3;
}
function atMouth(){
 return atReed()&&horiz(P,pipeMouth)<6.31&&P.y<12.72;
}
// Reed pipes flank the instrument. The brass grille hugs the sloping beach,
// with no invisible step for a walking player to catch on.
function buildWindPipes(q){
 const s=q.tower,p=new Sheet(false);
 const n=36;
 const pt=(i,r,z,height)=>{
    const a=TAU*i/n;
    const v=postSite(q,Math.sin(a)*r,z+Math.cos(a)*r);
    return [v.x,v.y+height,v.z];
 };
 const spiral=(z,r0,r1,h,tint,shade,offset=.02)=>{
   for(let i=0;i<n;i++){
     const round=(j,r)=>pt(j,r,z,h);
     p.quad(round(i,r0),round(i+1,r0),round(i+1+offset,r1),round(i+offset,r1),i%2?tint:shade);
   }
 };
 const tin=0x9cd4db,slate=0x263247,red=0xab391e;
 spiral(44.68,.06,3.57,.069,0x188084,0x194565,.87);
 spiral(44.68,3.56,3.82,.083,seaGold,seaBrass);
 spiral(44.68,2.79,2.89,.089,0xffdf84,seaGold);
 spiral(44.68,.451,1.26,.135,seaDark,slate,.187);
 spiral(44.68,.01,.47,.148,seaGold,seaBrass);
 for(let j=0;j<n;j+=3){
   spar(p,pt(j+1.49,1.22,44.68,.17),pt(j,3.53,44.68,.153),.052,tin,seaBrass);
 }
 for(const d of [1,-1]){
    for(let j=0;j<5;j++){
       const x=d*(5.63+j*1.38),z=44.09-.40*j*j;
       const pos=postSite(q,x,z);
       const high=[3.79,6.3,8.27,5.93,3.26][j]+(d+1)*.18;
       siteFrame(s,q,x,pos.y-q.h,z);
       const r=j===2?.79:.596;
       s.solid=true;
       s.ring(8,r,-4,r,high-.5,slate,0x286169).ring(8,r,high-.5,r+.13,high,seaBrass,0x854925);
       s.disc(12,r+.13,high,seaDark);s.solid=false;
       formHoop(s,8,r+.22,high-.21,.24,.26,seaGold,seaBrass);
       for(const h of [.71,high-1.14])s.ring(8,r+.071,h-.174,r+.091,h+.12,red,seaBrass);
       s.box(0,high-1.61,r,.61,.495,.06,0x0c1423);
       s.box(0,high-1.816,r+.009,.61,.161,.109,seaBrass,seaGold);
       if(j===2){
          const h=high+3.37;
          spar(s,[0,high,0],[0,h,0],.073,seaBrass);
          const a=[0,h-.04,0],b=[0,h-1.9,0],c=[d*1.2,h-.85,-.69],e=[d*3.94,h-1.23,.544];
          s.tri(a,b,c,0xe74c1f).tri(a,c,e,0xc0342c);
          s.tri(a,[d*.43,h-.81,-.237],[0,h-1.56,0],0xffda67);
       }
    }
 }
 // Mark exactly where to drop from the glider.
 spiral(7.44,2.38,2.502,.074,0xffda69,seaGold);
 spiral(7.44,2.51,2.72,.075,slate,0x632d30);
 spiral(7.44,2.72,2.802,.077,seaGold,seaBrass);
 for(let i=0;i<4;i++){
    const j=i*9;
    p.tri(pt(j-2,2.28,7.44,.08),pt(j+2,2.28,7.44,.08),pt(j,1.43,7.44,.08),seaGold);
 }
 q.reeds=p;
}
buildWindPipes(rookGap);
