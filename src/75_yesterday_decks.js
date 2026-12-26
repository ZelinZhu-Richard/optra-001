/* The active leaf is replaceable. Sections use one mesh per rigid
   piece, including all its teeth, foil work and printed registration. */
function clockDeck(s,p){
 const c=clockInk,w=p.w,d=p.d,A=w/2,B=d/2;
 const active=p.mask!==0,tint=active?clockMarks[clockIndex(p.mask)]:c.teal;
 s.box(0,-.63,0,w-.16,.397,d-.16,c.night)
  .box(0,-.491,0,w+.077,.163,d+.08,c.gilt)
  .box(0,-.23,0,w,.442,d,tint,p.kind==='deck'?0xffefce:c.snow);
 for(const side of [-1,1]){
    s.box((A-.209)*side,.003,0,.141,.033,d-.232,tint)
     .box(0,.004,(B-.207)*side,w-.242,.034,.13,tint);
    s.box((A-.386)*side,.016,0,.047,.019,d-.74,c.gilt)
     .box(0,.014,(B-.382)*side,w-.727,.019,.051,c.gilt);
    for(const h of [-1,1]){
       const x=side*(A-.517),z=h*(B-.518);
       clockStar(s,x,.031,z,.307,c.gilt);
       s.box(x,-.411,z,.391,.96,.404,c.bronze,c.honey);
    }
    const n=Math.floor(w/1.061);
    for(let i=0;i<n;i++){
       const x=(i-(n-1)/2)*1.014;
       s.box(x,-.219,side*(B+.007),.68,.087,.022,i%2?c.snow:c.honey);
    }
 }
 if(p.kind==='deck'){
    // Embossed letter folds leave a light centre for the living route.
    if(w>8.4){
       const rule=0xe9c689,r=d*.302;
       clockRing(s,0,.016,0,r,.042,rule,48);
       clockRing(s,0,.016,0,r*.883,.061,rule,48);
       clockStar(s,0,.019,0,r*.827,rule,8);
       clockStar(s,0,.021,0,r*.683,0xffedbf);
       for(const side of [-1,1]){
          for(const end of [-1,1]){
             spar(s,[side*(A-.97),.016,end*(B-.631)],[side*r,.016,end*r*.39],.022,rule);
          }
          for(let j=0;j<4;j++)clockStar(s,side*(r+.36+.425*j),.016,0,.159-.022*j,rule);
       }
    }
    for(const side of [-1,1]){
       const x=side*w*.312;
       s.box(x,-3.777,0,.88,6.14,.873,c.deep);
       s.box(x,-1.41,0,1.38,1.23,1.38,c.teal,c.gilt);
       s.box(x,-2.041,0,1.173,.26,1.224,c.honey,c.shade);
       for(const sign of [-1,1])spar(s,[x,-4.3,0],[x,-.84,sign*d*.36],.214,c.bronze,c.gilt);
    }
 }else{
    const r=.411*Math.min(w,d);
    clockRing(s,0,.034,0,r,.076,tint,36);
    clockRing(s,0,.036,0,r-.17,.061,c.gilt,36);clockStar(s,0,.039,0,r*.635,tint,8);
    clockStar(s,0,.041,0,r*.479,c.snow);
 }
}
function clockFold(parent,p){
 const pieces=[],c=clockInk,n=p.count,d=p.d/n,x=p.w/2,team=clockIndex(p.mask);
 const tint=clockMarks[team],edge=clockEdges[team];
 for(let i=0;i<n;i++){
    const s=new Sheet(false),paper=i%2?c.linen:c.snow;
    s.box(0,-.067,d*.5,p.w,.131,d-.009,tint,paper);
    for(const side of [-1,1]){
       const u=side*(x-.159);
       s.box(u,.017,d/2,.245,.043,d,tint).box(u-side*.236,.017,d/2,.077,.031,d,c.gilt);
       spar(s,[u-side*.543,.037,.338*d],[0,.037,.692*d],.051,c.gilt,tint);
       const point=side*x;
       s.at(point,0,0,0,0,Math.PI/2)
        .ring(8,.119,-.151,.119,.151,c.gilt,c.bronze).disc(8,.119,.151,c.honey);
       s.at(0,0,0);
    }
    s.box(0,.017,d*.118,.469,.035,.033,edge);
    const m=model(s,{crease:.063},parent);pieces.push(m);
 }
 return pieces;
}
function clockFoot(parent,p){
 const c=clockInk,root=branch(parent);
 const sheet=new Sheet(false);
 const unit={p,root};
 if(p.kind==='bridge')unit.pieces=clockFold(root,p);
 else{
    clockDeck(sheet,p);
    unit.body=model(sheet,{crease:.087},root);
    if(p.kind==='lift'){
       const piston=new Sheet(false);
       piston.ring(16,1.456,0,1.21,1,c.gilt,c.bronze,.168);
       unit.piston=model(piston,{crease:.113},parent);
       unit.piston.position.set(p.x,-6.54,p.z);
       const base=new Sheet(false);
       base.ring(16,2,-.038,1.71,1.01,c.deep,c.teal,.09).disc(16,1.71,1.01,c.honey);
       model(base,{crease:.088},parent).position.set(p.x,-6.54,p.z);
    }else if(p.kind==='hand'){
       const arm=new Sheet(false);
       arm.box(0,-1.317,-p.r*.55,.81,.571,p.r+1.5,c.bronze,c.honey);
       for(const sign of [-1,1])arm.box(sign*.604,-1.374,-p.r*.5,.144,.191,p.r,c.gilt);
       clockGear(arm.at(0,-1.391,-p.r),1.351,16);
       arm.ring(16,.528,-5.17,.354,.68,c.night,c.teal)
          .disc(16,.393,.682,c.gilt);
       model(arm,{crease:.126},root);
    }else if(p.kind==='ferry'){
       const ship=new Sheet(false);
       for(const side of [-1,1]){
          const x=side*.343*p.w;
          spar(ship,[x,-1.04,p.d*.48],[x,-1.04,-p.d*.48],.278,c.teal,c.honey);
          vane(ship,[x,-.88,p.d*.28],[x+side*1.51,-.471,p.d*.516],.527,.21,c.rose,c.red,c.honey);
       }
       model(ship,{crease:.137},root);
       const track=new Sheet(false);
       for(let j=0;j<=14;j++)clockStar(track,p.x+p.dx*j/14,-2.79,p.z+p.dz*j/14,j%2?.169:.29,c.honey);
       model(track,{crease:0},parent).castShadow=false;
    }
 }
 return unit;
}
function windClockFoot(unit,f,rise){
 const {p,root,pieces}=unit;
 const lift=ss(0,1,rise);
 root.position.set(f.x,f.h-(1-lift)*6.79,f.z);
 root.rotation.y=f.angle;root.scale.y=Math.max(.001,lift);
 if(pieces){
    const angle=Math.atan2(f.rise,f.run);
    for(let i=0;i<p.count;i++){
       const face=pieces[i];
       face.position.set(0,i%2?-p.d/p.count*f.rise:0,i*p.d/p.count*f.run);
       face.rotation.x=i%2?-angle:angle;
    }
 }
 if(unit.piston)unit.piston.scale.y=Math.max(.001,(f.h+5.8)*lift);
}
