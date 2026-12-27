/* Topographic card, miniature houses and trees. Dimensions are in
   units on the book, with the spine at x = 0. */
const folioPine=0x12655b,folioRed=0xc23226,folioOak=0x5d3133;
function folioBank(S,outline,floor,top,tint,wall=0xd99961,beach=false){
 const ring=(i,y,k)=>[outline[i][0]*k,y,outline[i][1]*k];
 const layers=[
    [floor,1.014,0x794544],[floor+(top-floor)*.27,1.012,wall],
    [top-.044,1,0xffd68d],[top-.016,1.009,beach?0xffedbc:0xffdc91],[top,.994,tint]
 ];
 for(let i=0;i<outline.length;i++){
    const n=(i+1)%outline.length;
    S.tri([0,top,0],ring(n,top,.994),ring(i,top,.994),tint);
    for(let j=1;j<layers.length;j++){
       const [y,k,c]=layers[j-1],[h,f]=layers[j];
       const hue=i%3?c:crewPaint(c,.893);
       S.quad(ring(i,y,k),ring(i,h,f),ring(n,h,f),ring(n,y,k),hue);
    }
    if(beach){
       const a=ring(i,floor+.086,1.044),b=ring(n,floor+.086,1.044);
       if(i%8)S.rod(a,b,.013,.013,0xfff7cd,4,false);
    }
 }
}
const folioOval=(w,d,seed,n=27)=>Array.from({length:n},(_,i)=>{
 const a=TAU*i/n,k=1+.09*Math.sin(5*a+seed)+.072*Math.cos(3*a-seed);
 return [w*Math.cos(a)*k,d*Math.sin(a)*k];
});
function folioHouse(S,k,paint=folioCream,roof=folioRed,h=.71){
 const a=k*.46,d=k*.402,b=k*h,e=b+k*.327;
 S.box(0,b*.49,0,a*1.72,b,d*1.8,paint);
 S.box(0,b*.089,0,a*1.8,b*.186,d*1.84,folioOak);
 for(const i of [-1,1]){
    S.tri([-a*.863,b-.009,i*d*.902],[a*.863,b-.009,i*d*.902],[0,e,i*d*.902],paint);
    S.quad([i*a*1.09,b-.03,d*1.086],[0,e,d*1.086],[0,e,-d*1.086],[i*a*1.09,b-.03,-d*1.086],i===1?roof:crewPaint(roof,.862));
    S.box(i*a*1.076,b-.034,0,k*.057,k*.071,d*2.21,folioWine);
    S.box(i*a*.866,b*.64,0,k*.023,b*.24,d*.55,folioBlue);
    S.box(i*a*.901,b*.64,0,k*.029,b*.146,d*.39,crewGold);
    S.box(0,b*.615,i*d*.907,k*.27,k*.224,k*.031,folioBlue);
    S.box(0,b*.615,i*d*.938,k*.182,k*.169,k*.023,crewGold);
    S.box(0,b*.209,i*d*.909,k*.199,b*.417,k*.046,folioOak);
 }
 S.box(0,e,0,k*.068,k*.065,d*2.231,crewOld);
 S.box(-a*.535,e-.102*k,-d*.562,k*.122,k*.376,k*.118,folioCream);
}
function folioTree(S,k,c,round=false){
 const wood=0x69392a;
 S.rod([0,-.032,0],[0,k*.758,0],k*.055,k*.027,wood,5);
 if(round){
    S.jewel(.013*k,k*.649,0,k*.329,k*.384,k*.286,c,6,3);
    S.jewel(-.194*k,k*.551,0,k*.173,k*.193,k*.168,crewPaint(c,.823),5,3);
    S.rod([0,k*.238,0],[-.23*k,k*.516,0],k*.036,k*.012,wood,4);
    return;
 }
 for(let i=0;i<3;i++){
    const a=k*(.179+i*.235),r=k*(.333-i*.059);
    S.rod([0,a,0],[0,a+k*.429,0],r,0,crewPaint(c,.71+i*.189),7);
 }
}
function folioPennon(v,host,x,y,z,size,color=folioRed,offset=0){
 const S=new CrewClay();
 S.rod([0,0,0],[0,size,0],.017,.013,crewBronze,5);
 S.jewel(0,size+.022,0,.04,.042,.04,crewGold,6,3);
 for(let i=0;i<5;i++){
    const a=size*(.02+.201*i),k=size*(1-.09*i);
    S.tri([a,k,0],[a+size*.207,k-size*.085,0],[a+size*.119,k-size*.21,0],i%2?crewGold:color);
 }
 const e=folioSculpt(v,S,host);
 e.position.set(x,y,z);
 v.play.push(t=>{e.rotation.y=-.28+.183*Math.sin(2.63*t+offset);});
}
function folioPlane(v,host,scale,route,reverse=false){
 const S=new CrewClay(),tail=[0,.02,-.57],tip=[0,.08,.916],brim=[0,-.283,-.364];
 for(let i of [-1,1]){
    const edge=[i*.083,.053,-.473],fold=[.695*i,.147,-.591];
    S.tri(tip,fold,edge,0xffedbb);
    S.tri(edge,tip,brim,i===-1?0xd78949:0xffba55);
    S.tri(brim,edge,tail,0xf6c67a);
    S.quad(edge,fold,crewLerp3(fold,tip,.118),crewLerp3(edge,tip,.12),0xcc1917);
 }
 const plane=folioSculpt(v,S,host);plane.scale.setScalar(scale);
 v.play.push(t=>{
    const pts=route(t),aim=route(t+.048);
    plane.position.fromArray(pts);
    plane.rotation.set(-Math.atan2(aim[1]-pts[1],Math.hypot(aim[0]-pts[0],aim[2]-pts[2])),
      Math.atan2(aim[0]-pts[0],aim[2]-pts[2]),(reverse?-.28:.28)+.209*Math.sin(t*1.412),'YXZ');
 });
 return plane;
}
function folioFleet(v,host,x,z,h=.225,k=.48,sails=false){
 const S=new CrewClay();
 S.lathe([[0,.51*k,.179*k],[k*.161,.738*k,k*.229],[k*.213,.729*k,.214*k]],10,folioRed,Math.PI/10);
 S.lathe([[k*.205,k*.764,k*.231],[k*.256,k*.781,k*.239]],10,crewGold,Math.PI/10);
 if(sails){
    S.rod([0,.1*k,0],[0,1.212*k,0],k*.033,k*.025,folioOak);
    for(const s of [-1,1])S.tri([s*k*.043,k*.322,0],[s*k*.043,k*(s>0?1.19:.978),0],[s*k*.582,k*.411,.066*k],s>0?crewFoil:0xe6b070);
 }else{
    S.box(-k*.103,.455*k,0,k*.828,.448*k,.356*k,folioCream);
    for(let s of [-1,1])for(let j=0;j<3;j++)S.box(k*(-.38+j*.255),k*.513,k*.184*s,k*.157,.21*k,.013,folioBlue);
    S.box(-k*.121,k*.741,0,k*.995,k*.089,.524*k,folioRed);
    S.rod([-.351*k,.73*k,0],[-.351*k,k,0],.11*k,.106*k,folioBlue,8);
 }
 const boat=folioSculpt(v,S,host);boat.position.set(x,h,z);return boat;
}
