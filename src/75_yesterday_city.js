/* The clock lies under the crossings. Its room opens like a codex.
   Each half has its own hinge and its own layers of houses so that
   the parallax changes when the copper cover is raised. */
function clockHouse(s,x,z,w,d,h,yaw,hue,lit,seed){
 const c=clockInk,side=[0xe77854,0xf4cd84,0x7bbeba,0xffe7b0,0xe19e8b][seed%5];
 s.at(x,0,z,yaw).box(0,h*.5,0,w,h,d,side,c.linen);
 const l=w*.5+.13,b=d*.5+.093,r=h+w*(.32+.077*(seed%4));
 const top=[0,r,0],a=[-l,h,b],e=[l,h,b],f=[l,h,-b],g=[-l,h,-b];
 s.tri(a,e,top,hue).tri(e,f,top,c.wine).tri(f,g,top,c.red).tri(g,a,top,hue);
 s.box(0,h-.11,0,w+.18,.247,d+.2,c.night,c.honey);
 if(seed%3===0){
    s.box(w*.19,r-.433,-d*.173,.374,1.04,.41,c.shade,c.honey);
    s.box(w*.19,r+.067,-d*.173,.463,.139,.51,c.rose,c.honey);
 }
 for(const v of [-1,1]){
    const ny=Math.ceil(h/1.81);
    for(let j=0;j<ny;j++){
       const ht=(j+.49)*(h-.29)/ny;
       for(const u of [-1,1]){
          const tint=(seed+j+v+u)%3===0?lit:c.deep;
          s.box(u*w*.227,ht,v*(d*.5+.026),.28*w,.722,.037,tint);
          s.box(u*w*.227,ht-.362,v*(d*.5+.057),.307*w,.062,.133,c.snow);
          s.box(v*(w*.5+.026),ht,u*d*.249,.037,.71,.231*d,tint);
       }
    }
 }
}
function clockCypress(s,x,z,h,shade,seed){
 const c=clockInk,r=h*.163;
 s.at(x,0,z,seed*.28).box(0,.27*h,0,.129*h,.56*h,.107*h,c.shade)
 .ring(7,.48*r,.15*h,r,.397*h,shade,c.teal,r*.16)
 .ring(7,r,.397*h,r*.53,.817*h,shade,c.teal,r*.16)
 .ring(7,r*.53,.817*h,.01,h,shade,c.sea,r*.16);
}
function clockBelfry(s,x,z,h,face,peak){
 const c=clockInk;
 s.at(x,0,z,face);
 s.box(0,h*.5,0,3.31,h,3.31,c.teal).box(0,h*.58,0,3.55,.457,3.55,c.night,c.gilt);
 for(const side of [-1,1]){
    for(const other of [-1,1]){
       s.box(1.58*side,h/2,1.58*other,.29,h+.21,.29,c.leaf,c.honey);
       s.box(1.669*side,h*.415,.71*other,.072,h*.537,.472,c.deep);
       s.box(.71*other,h*.415,1.669*side,.472,h*.537,.072,c.deep);
    }
 }
 s.box(0,h-.09,0,3.75,.42,3.75,c.honey,c.gilt);
 s.ring(4,2.69,h+.094,1.22,h+2.201,peak,c.red)
  .ring(4,1.22,h+2.201,.63,h+3.339,c.night,c.teal)
  .ring(8,.41,h+3.334,.11,h+5.6,c.gilt,c.linen);
 jewel(s,0,h+5.31,0,.41,.383,.41,c.gilt,c.honey);
 s.tri([0,h+4.61,0],[2.18,h+4.374,0],[0,h+3.872,0],c.red);
 clockDial(s.at(x+1.691*Math.sin(face),h-2.008,z+1.691*Math.cos(face),face,Math.PI*.5),1.341);
 s.box(0,.201,.408,.11,.118,.944,c.honey);
 s.box(.31,.222,0,.804,.12,.117,c.snow);
}
function yesterdayBinding(root){
 const c=clockInk,book=branch(root,0,-6.97,0);
 const back=new Sheet(false);
 back.box(0,-.858,0,1.64,1.93,36.21,c.night,c.teal);
 for(let i=-2;i<=2;i++){
    const z=i*7.831;
    back.at(0,-.774,z,0,Math.PI*.5)
       .ring(14,1.161,-.24,1.161,.24,c.gilt,c.leaf)
       .disc(14,1.16,.24,c.bronze).disc(14,1.158,.271,c.gilt).disc(14,1.158,-.24,c.bronze,-1);
 }
 model(back,{crease:.116},book);
 const halves=[],towns=[],gears=[];
 for(const side of [-1,1]){
    const cover=branch(book),town=branch(cover);
    const paper=new Sheet(false),x=side*10.83;
    paper.box(x,-1.52,0,21.64,.647,36.42,c.night,c.teal);
    for(let j=0;j<6;j++){
       const w=21.22-.021*j;
       paper.box(side*w/2,-1.08+.171*j,0,w,.212,35.42-j*.047,
          j%2?c.leaf:c.linen,j===5?c.deep:c.leaf);
    }
    for(const end of [-1,1]){
       const corner=side*20.73,b=end*17.01;
       paper.box(x,-.087,b,20.09,.082,.13,c.gilt)
         .box(corner,-.08,0,.126,.075,34,c.gilt)
         .box(x,-.082,b-.5*end,20.09,.054,.047,c.honey);
       clockStar(paper,side*19.66,-.036,b-.917*end,.846,c.honey);
    }
    model(paper,{crease:.075},cover);halves.push(cover);
    if(side<0)yesterdayFoil(cover);
    const s=new Sheet(false);
    for(let j=0;j<9;j++){
       const z=-14.21+j*3.534,v=hash2(j,side*3);
       const x=side*(17.167+v*1.911),r=(1.4+v*4)*(1-.49*ss(0,14,z));
       const roof=[c.rose,c.night,c.red,c.wine,c.teal][(j+3+side)%5];
       if(j!==1&&j!==6)clockHouse(s,x,z,1.968+v,2.399,r,-side*1.37,roof,c.honey,j+(side>0?8:0));
       else if(j===1)clockBelfry(s,x,z,side===1?10.31:8.21,-side*.587,roof);
       else clockGear(s.at(x,.08,z),1.781,19);
       clockCypress(s,side*(15.017+v*.58),z+1.146,(2.2+2.9*v)*(1-.37*ss(0,16,z)),v>.4?c.cyan:c.deep,j);
       if(j%3===0)clockCypress(s,x-side*.88,z-1.33,2+v,c.gilt,j+3);
    }
    for(let i=0;i<5;i++){
       const x=side*(3.976+2.852*i),v=hash2(i,side*13);
       clockHouse(s,x,-16.13,2.54,1.67,2.36+3.79*v,.252*side,i%3?c.teal:c.wine,c.honey,11+i);
    }
    model(s,{crease:.13,extra:'glow+=vec3(.18,.079,.014)*smoothstep(.25,.77,c.r)*uDusk;'},town);
    towns.push(town);
 }
 const face=branch(book,0,.033,0),s=new Sheet(false);
 clockDial(s,13.644);
 for(let i=0;i<12;i++){
    const a=i*TAU/12;
    clockStar(s,Math.sin(a)*8.3,.161,Math.cos(a)*8.3,i%3?.443:.681,c.gilt);
 }
 model(s,{crease:.082},face);
 const minute=branch(face,0,.288,0);
 const needle=new Sheet(false);
 vane(needle,[0,0,-3.41],[0,0,10.88],.486,.225,c.bronze,c.gilt,c.honey);
 needle.ring(12,1.03,0,.863,.575,c.teal,c.deep).disc(12,.863,.575,c.honey);
 jewel(needle,0,.677,0,.56,.52,.56,c.red,c.rose);
 model(needle,{crease:.099},minute);
 for(const side of [-1,1]){
    for(let i=0;i<3;i++){
       const g=new Sheet(false),r=1.13+i*.592;
       clockGear(g,r,11+4*i,5+i);
       const wheel=model(g,{crease:.078},book);
       wheel.position.set(side*(14.03-i*2.469),.041,(i*2-1)*4.45);
       gears.push(wheel);
    }
 }
 return {book,halves,towns,face,gears,minute};
}
function turnClockCover(b,t,angle){
 const {book,face,halves,towns,gears,minute}=b;
 const opening=ss(0,.761,angle),popup=ss(.31,1,angle);
 for(let i=0;i<2;i++){
    const side=i?1:-1;
    halves[i].rotation.z=side*(1-opening)*1.515;
    towns[i].scale.y=Math.max(.001,popup);
    towns[i].visible=popup>.002;
 }
 face.visible=opening>.973;
 face.scale.setScalar(Math.max(.001,ss(.613,1,angle)));
 minute.rotation.y=t*.215;
 for(const [i,g] of gears.entries()){
    g.visible=opening>.969;
    g.rotation.y=(i%2?1:-1)*t*(.52-i%3*.137);
 }
 book.rotation.y=(1-opening)*.224;
}
