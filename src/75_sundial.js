/* A brass astrolabe which limbers up as Tuck approaches. Everything
   stands clear of the path or hangs from the suspended letter. Feet
   still meet the same original sand, even for an old recording. */
let brassDial=null;
function makeDial(){
 const c=clockInk,d=noonDial,s=new Sheet(false);
 const root=branch(scene,d.x,d.y,d.z);root.rotation.y=Math.atan2(-51,11);
 const hub=branch(root,0,2.09,0);
 const p=(k,r,y=0)=>[Math.sin(k*TAU/72)*r,y,Math.cos(k*TAU/72)*r];
 // Hollow double-sided clock. Inner bevel and crowns are carried in
 // the same mesh, in the space between the orbiting armatures.
 const hoop=(m,a,b,h)=>{
    for(let i=0;i<72;i++){
       const bright=i%6===2?c.snow:i%3?c.honey:c.gilt;
       m.quad(p(i,a,h),p(i+1,a,h),p(i+1,b,h),p(i,b,h),bright)
        .quad(p(i,b,-h),p(i+1,b,-h),p(i+1,a,-h),p(i,a,-h),bright)
        .quad(p(i,b,h),p(i+1,b,h),p(i+1,b,-h),p(i,b,-h),c.bronze)
        .quad(p(i,a,-h),p(i+1,a,-h),p(i+1,a,h),p(i,a,h),c.shade);
    }
 };
 hoop(s,1.716,1.579,.132);hoop(s,1.414,1.368,.064);
 for(let i=0;i<12;i++){
    const k=i*6,diamond=(a,b,h)=>p(k+a,b,h);
    const crest=i%3?2.079:2.524;
    const tip=diamond(0,crest,0),l=diamond(-1.24,1.708,0),r=diamond(1.24,1.708,0);
    for(const side of [-1,1]){
       const a=diamond(0,1.617,.225*side);
       s.tri(l,a,tip,c.honey).tri(a,r,tip,c.gilt)
        .tri(diamond(0,1.79,.232*side),diamond(-.618,1.675,.158*side),diamond(0,crest-.159,.068*side),c.snow);
       s.tri(l,diamond(0,1.174,.024*side),a,c.bronze).tri(a,diamond(0,1.174,.024*side),r,c.honey);
       const [x,y,z]=diamond(0,1.631,.231*side);
       jewel(s,x,y,z,.126,.119,.126,i%3?c.teal:c.red,i%3?c.ice:c.honey,6);
       for(let j=1;j<5;j++){
          const start=p(k+j,1.619,.118*side),end=p(k+j,1.466,.07*side);
          spar(s,start,end,.017,j===3?c.linen:c.bronze,c.gilt);
       }
    }
 }
 const frame=model(s,{crease:.072},hub);frame.rotation.x=Math.PI/2;
 const g=new Sheet(false);
 hoop(g,1.532,1.492,.042);
 for(let i=0;i<6;i++){
    const [x,y,z]=p(i*12,1.498,0);
    jewel(g,x,y,z,.13,.138,.13,c.red,c.honey,8);
 }
 const orbit=model(g,{crease:.055},hub);
 const letter=new Sheet(false);
 clockEnvelope(letter,.918);
 letter.at(0,0,-.087,Math.PI);clockEnvelope(letter,.918);
 const seal=model(letter,{crease:.114},hub);
 const posts=new Sheet(false);
 for(const d of [-1,1]){
    const x=d*1.876;
    posts.at(x,0,0).ring(8,.517,-.86,.436,.146,c.deep,c.bronze).disc(8,.436,.147,c.linen)
       .ring(8,.38,.148,.319,.391,c.gilt,c.bronze).disc(8,.32,.392,c.honey)
       .ring(8,.287,.394,.113,1.69,c.night,c.deep).disc(8,.13,1.71,c.honey);
    for(let i=0;i<5;i++){
       const y=.538+.21*i,r=.311-.029*i;
       posts.ring(8,r,y,r-.012,y+.051,c.bronze,c.honey).disc(8,r-.012,y+.051,c.gilt);
    }
    posts.box(0,1.924,0,.145,.708,.252,c.honey,c.snow);
    jewel(posts,0,2.09,.123,.206,.22,.123,c.teal,c.honey,8);
 }
 model(posts,{crease:.089},root);
 const halo=gleam(0xffbf4b,4.16,.7,hub),light=gleam(0xffde8b,1.74,.78,hub);
 light.position.y=2.37;
 root.visible=false;
 return {root,hub,seal,orbit,frame,halo,light,ink:foxPrint(groundAt,6480)};
}
function smallSuns(g,t){
 const d=noonDial,aim=trip.focus===d.id,r=horiz(P,d);
 if(r<38){
    // The large dial is printed directly onto the original low-poly sand.
    g.disk(d,2.49,.156,0x9e5729,.86,.07);
    g.disk(d,2.47,.061,0xffdd79,1,.088);
    g.disk(d,1.621,.041,0xffed90,1,.083);
    g.disk(d,1.516,.31,0x663745,.57,.071);
    for(let i=0;i<12;i++){
       const a=TAU*i/12;
       const v=(k,h)=>{
          const x=d.x+Math.sin(a+k)*h,z=d.z+Math.cos(a+k)*h;
          return {x,y:groundAt(x,z)+.11,z};
       };
       g.quad(v(0,2.337),v(-.137,1.504),v(0,.32),v(.137,1.504),0xffb63a,.83);
       g.tri(v(0,2.25),v(-.072,1.427),v(0,.618),0xffeea2,.88);
    }
 }
 if(!aim||r>97)return;
 for(let i=1;i<18;i++){
    const u=i/18,x=51*u,z=187-11*u,h=groundAt(x,z);
    const a=i*.825-t*3.397;
    const dist=Math.hypot(P.x-x,P.z-z),lit=ss(.24,.93,Math.cos(a));
    const fade=ss(1,3.31,dist)*ss(46,31,dist);
    if(fade<=0)continue;
    const size=.297+lit*.169,y=h+.606+.16*Math.cos(a);
    const v=(n,k)=>{
       const m=n*TAU/8+t*.23;
       return {x:x+Math.cos(m)*k*size*.174,y:y+Math.sin(m)*k*size,z:z+Math.cos(m)*k*size};
    };
    for(let j=0;j<8;j++){
       const sun=0xffda59;
       g.tri(v(j-.45,.644),v(j+.45,.644),v(j,1.18),sun,fade);
       g.tri(v(j,0),v(j-.5,.508),v(j+.5,.508),lit>.2?0xffffbc:0xffbe39,fade);
    }
    g.disk({x,z},.334+.034*lit,.065,0xffec90,fade,.114);
    g.spark({x,y:y+size*1.32,z},.19*lit,0xfff3bb,fade*lit);
 }
}
function beachDial(t){
 const show=mode==='play'||mode==='photo',island=show&&isAdventure()&&trip.trial<0&&!onLibrary()&&!airborneShoal&&!trip.noon;
 if(brassDial){brassDial.root.visible=false;brassDial.ink.clear();}
 if(!island||horiz(P,noonDial)>121)return;
 const o=brassDial??=makeDial(),u=CALM?0:t;
 o.root.visible=true;
 o.seal.rotation.set(-.136,u*.386,Math.cos(u*1.91)*.087);
 o.seal.position.y=.123*Math.sin(u*1.814);
 o.orbit.rotation.set(1.416,u*.578,.185);
 o.frame.rotation.y=Math.sin(u*.391)*.134;
 o.halo.material.opacity=.342+.116*Math.cos(u*1.233);
 o.light.material.opacity=.644+.113*Math.cos(u*1.71);
 smallSuns(o.ink,u);o.ink.finish();
}
