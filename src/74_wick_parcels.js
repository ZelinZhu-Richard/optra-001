/* The clerk lives above the sorting office. Stray mail, climbing
   paper roses and a garden in the salt air all share the pier mesh. */
function wickParcels(s){
 const poppy=0xe53722;
 s.at(4.051,.003,-.589,-.436);
 s.lathe([[0,.404],[.187,.361],[.234,.307],[.331,.306],[.371,.263],
    [1.262,.277],[1.287,.344],[1.399,.346],[1.432,.409],[1.719,.113],[1.864,0]],12,
    (i,j)=>[0,wickRoyal,wickPine,crewOld,wickWood,poppy,crewGold,wickWood,poppy,0xff4622,crewGold][j]);
 s.box(0,1.091,.284,.37,.123,.031,wickRoyal);
 s.box(0,1.163,.285,.393,.026,.076,crewGold);
 s.box(0,.719,.279,.352,.273,.027,crewPaper);
 s.tri([-.179,.854,.299],[.179,.854,.299],[0,.691,.302],crewOld);
 s.jewel(0,.72,.31,.086,.086,.025,wickRoyal,10);
 s.jewel(0,.72,.331,.071,.071,.013,crewGold,10);
 s.jewel(.017,.734,.343,.058,.058,.01,wickRoyal,10);
 for(const [i,[x,z,y,w,h,angle]] of [
    [2.893,-.835,0,.732,.371,.162],[2.891,-.836,.376,.56,.161,-.146],
    [3.32,-.293,0,.472,.498,-.231],[-2.686,-.616,0,.584,.516,.318],[-2.176,-.257,0,.602,.291,.012]
 ].entries()){
    const twine=i%2?wickRoyal:poppy;
    s.at(x,y,z,angle);
    s.box(0,h*.5,0,w,h,w*.716,i%2?crewPaper:0xc57739);
    s.box(0,h*.5,0,.041,h+.009,w*.724,twine);
    s.box(0,h*.5,0,w+.006,h+.007,.032,twine);
    s.box(w*.234,h+.012,.078,.147,.007,.128,crewFoil);
    s.box(w*.22,h+.018,.078,.093,.007,.014,wickRoyal);
    for(const d of [-1,1])s.hoop([.061*d,h+.021,0],[.104,.37,.92],.059,.011,twine,9,4);
 }
}
function wickBlooms(s){
 const rnd=rng(2174);
 const leaves=(x,y,z,d)=>{
    const a=[x,y,z],b=[x+.052*d,y+.107,z+.163];
    for(const u of [-1,1])s.tri(a,b,[x+u*.113,y+.112,z+.021],u<0?0x66b97b:0x16a588);
    if(rnd()<.41)return;
    const hue=[0xdd262b,0xff6258,0xffe8be,0xffb223][Math.floor(rnd()*4)];
    for(let j=0;j<5;j++){
       const t=j*TAU/5;
       s.jewel(x+.067*Math.cos(t),y+.067*Math.sin(t),z+.058,.055,.052,.04,hue,4,2);
    }
    s.jewel(x,y,z+.098,.039,.042,.041,crewFoil,5,2);
 };
 for(const [x,z,n] of [[1.898,-.811,10],[-1.293,-.835,7],[4.639,-.814,11],[-3.136,1.486,7]]){
    s.at(x,0,z);
    s.lathe([[.011,.176],[.349,.266],[.361,.302],[.439,.302],[.46,.244],[.457,.01]],8,
       (i,j)=>[0,0xb34324,wickWood,0xeb7042,crewOld,wickRoyal][j]);
    for(let i=0;i<n;i++){
       const a=i*3.846,b=rnd()*.207,h=.502+rnd()*.531;
       const x=b*Math.sin(a),z=b*Math.cos(a);
       s.rod([0,.416,0],[x,h,z],.018,.013,0x35a987,4);
       leaves(x,h,z,x>0?-1:1);
    }
 }
 s.reset();
 for(let j=0;j<41;j++){
    const x=1.869+j*.055,y=2.205+.102*Math.sin(j*.442);
    leaves(x,y,-1.239+rnd()*.078,j%2?1:-1);
 }
 for(let j=0;j<21;j++){
    const a=j*.366;
    leaves(-.741+.093*Math.sin(a),1.381+j*.095,-1.222+.096*Math.cos(a),j%2?1:-1);
 }
}
function wickBunting(s){
 const wire=crewBronze;
 s.box(-3.598,1.876,-1.257,.071,3.709,.071,wickRoyal);
 s.jewel(-3.598,3.781,-1.257,.111,.136,.11,crewOld);
 const line=k=>[lerp(-3.598,-.981,k),3.654-.171*k-2.742*k*(1-k),-1.178+.231*k];
 for(let j=0;j<10;j++){
    const here=line(j/10),next=line((j+1)/10);
    s.rod(here,next,.012,.012,wire,4);
    const u=line((j+.49)/10);
    const hue=[0xed4b2d,0xffbe33,0x14bfbd,0xffdda7][j%4];
    s.tri(line((j+.086)/10),line((j+.914)/10),[u[0]+.091,u[1]-.342,u[2]+.072],hue);
 }
}
