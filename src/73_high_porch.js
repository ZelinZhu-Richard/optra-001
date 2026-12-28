/* The three clues are all visible from the grass. Split the front
   board and the rafters from the room so it opens like a doll's house. */
const supperInk={
 cherry:0xd93441,poppy:0xf95742,pink:0xff8492,peach:0xffb172,cream:0xffe6b0,white:0xfff7d9,
 iron:0x23345b,evening:0x172043,night:0x211331,slate:0x3c4989,sky:0x61c8e4,ice:0xaaebff,
 blue:0x1463bc,lapis:0x15458d,river:0x138bce,wine:0x76243a,pear:0xa5ca56,
 green:0x15785a,yew:0x0c5145,lime:0x59c373,dew:0x92ebbb,
 straw:0xffed91,honey:0xffc038,orange:0xeb7a2d,red:0xb93134,coal:0x4c1930,
 pine:0x6d3734,oak:0xb05932,clay:0xcc5431,wood:0xde9149,toast:0xffc372
};
function supperShip(s,k){
 const c=supperInk,p=(x,y,z=0)=>[x*k,y*k,z*k];
 for(const d of [-1,1]){
    s.tri(p(d*1.436,.423),p(d*.796,-.153),p(0,.317,.412),d<0?c.red:c.clay);
    s.tri(p(d*.796,-.153),p(0,-.22,.246),p(0,.317,.412),c.wine);
    spar(s,p(d*1.436,.423),p(0,.317,.412),.042*k,c.straw);
 }
 spar(s,p(0,.361),p(0,1.998),.049*k,c.pine,c.orange);
 for(const [d,w,h] of [[1,1.068,1.746],[-1,.774,1.489]]){
    const top=p(.051*d,h,.024);
    for(let j=0;j<4;j++){
       const low=u=>p(d*(.046+w*u),.536+.196*u*u,.31*Math.sin(2.541*u));
       const a=low(j/4),b=low((j+1)/4);
       s.tri(top,a,b,j%2?c.green:c.lime);
       spar(s,a,b,.019*k,c.straw);
       if(j===3)spar(s,b,top,.022*k,c.yew);
    }
 }
 s.tri(p(0,1.981),p(0,1.758),p(-.489,2.104,-.078),c.poppy);
}
function supperWindow(s,lamp,ship){
 const c=supperInk;
 s.box(0,0,0,3.981,3.462,.35,c.pine);
 s.box(0,0,.174,3.68,3.142,.247,c.wood);
 s.box(0,0,.246,3.545,2.966,.212,c.iron);
 for(const d of [-1,1]){
    lamp.box(d*.833,0,.355,1.622,2.721,.036,c.honey);
    s.box(d*1.01,.784,.409,.119,1.258,.155,c.wood);
    s.box(d*2.29,0,.051,.658,3.137,.283,c.green);
    for(let i=0;i<6;i++)s.box(d*2.29,-1.241+.498*i,.183,.584,.378,.081,c.yew,c.lime);
    spar(s,[d*1.047,-2.34,.02],[d*1.047,-1.732,.785],.112,c.pine);
 }
 s.box(0,0,.402,.168,2.849,.152,c.pine);
 s.box(0,.34,.421,3.473,.134,.172,c.pine);
 s.box(0,-1.691,.424,4.023,.221,1.026,c.pine,c.toast);
 for(const d of [-1,1]){
    s.tri([d*1.723,1.425,.473],[d*.816,1.416,.473],[d*1.706,-.518,.521],c.poppy);
    s.tri([d*1.577,1.432,.492],[d*1.376,1.432,.528],[d*1.733,-.749,.513],c.cherry);
    s.tri([d*1.709,-.472,.506],[d*.982,-1.46,.713],[d*1.722,-1.459,.51],c.wine);
 }
 if(ship)return;
 s.box(0,-1.487,.763,3.872,.628,.428,c.clay,c.wine);
 for(let j=0;j<13;j++){
    const x=.265*(j-6),y=-.824+.154*Math.sin(j*5.463);
    vane(s,[x,-1.31,.72],[x+.49*Math.cos(j*1.782),y+.214,.94],.17,.153,c.lime,c.green,c.pear);
    jewel(s,x,y,.885,.173,.236,.183,j%3?c.pink:c.white,j%3?c.cherry:c.cream,6);
 }
}
function supperGable(s,light){
 const c=supperInk;
 for(const d of [-1,1]){
    const top=[0,10.49,-6.913],end=[d*9.69,5.659,-6.913];
    // Every row curls at the lower edge. A copper seam and a thin
    // brass sawtooth sit under the eaves.
    const tile=(t,z,h=0)=>[d*t*(9.54+.6*t*t),10.476-5.138*t+.319*t*t+h,z];
    for(let j=0;j<9;j++){
       const u=j/9,v=(j+1)/9;
       for(let i=0;i<11;i++){
          const z=-21.412+i*1.327,f=z+1.307;
          const shade=[c.iron,c.lapis,c.slate,0x294b86][(i+j*5)%4];
          s.quad(tile(u,z),tile(v,z,.088),tile(v,f,.088),tile(u,f),shade);
          s.tri(tile(v,z,.088),tile(v+.036,(z+f)*.5,.107),tile(v,f,.088),shade);
       }
       const a=tile(u,-6.792),b=tile(v,-6.792);
       s.tri(a,b,[.49*(a[0]+b[0]),b[1]-.706,-6.887],j%2?c.cherry:c.orange);
    }
    spar(s,top,end,.227,c.pine,c.red);
    spar(s,[0,10.576,-6.688],[d*10.183,5.699,-6.688],.114,c.honey,c.toast);
    spar(s,[d*10.13,5.68,-6.834],[d*10.13,5.68,-21.437],.174,c.iron,c.oak);
    s.box(d*8.04,2.89,-8.159,.512,5.831,.573,c.pine);
    s.box(d*1.847,2.455,-8.111,.412,4.93,.618,c.wine);
    s.box(d*4.877,.561,-8.113,6.246,.91,.27,c.oak,c.toast);
    for(let j=0;j<3;j++)s.box(d*1.844,.396+1.921*j,-8.076,.478,.171,.788,c.wood);
    spar(s,[0,9.427,-7.982],[d*5.91,6.249,-7.982],.159,c.oak);
    for(let j=1;j<6;j++){
       const bottom=[d*j*1.08,6.15,-8.055],above=[d*j*1.08,9.519-j*.562,-8.055];
       spar(s,bottom,above,.094,c.clay);
    }
 }
 s.box(0,5.966,-7.97,17.1,.458,.653,c.pine);
 s.box(0,5.694,-7.932,16.843,.087,.692,c.honey);
 s.box(0,4.853,-7.954,4.37,.478,.701,c.wine,c.honey);
 // The top ridge, stove and chimney cap.
 s.box(0,10.439,-14.12,.622,.477,15.675,c.red,c.orange);
 s.box(5.313,9.073,-16.71,1.486,4.661,1.638,c.red,c.pine);
 for(let j=0;j<4;j++)s.box(5.313,8.121+j*.692,-16.71,1.526,.092,1.681,c.poppy);
 s.box(5.313,11.127,-16.71,1.918,.562,2.025,c.coal,c.red);
 // Punched stars strung on the porch.
 for(let j=0;j<24;j++){
    const at=t=>[t*.711,5.362+.211*Math.cos(.54*t),-7.174];
    const k=j-12,A=at(k),B=at(k+1);
    spar(s,A,B,.028,c.wine);
    if(j%3===0)jewel(light,A[0],A[1]-.14,A[2],.091,.189,.089,c.white,c.honey,5);
    else if(Math.abs(k)>.5)s.tri(A,B,[A[0]+.361,A[1]-.58,-7.062],[c.green,c.honey,c.red,c.blue][j%4]);
 }
 highClock(s.at(0,7.586,-7.677,0,Math.PI/2));
}
function supperGate(parent){
 const c=supperInk,s=new Sheet(false),light=new Sheet(false);
 const door=branch(parent,-1.67,0,-8.307);
 s.box(1.67,2.247,0,3.34,4.492,.253,c.lapis);
 for(let j=0;j<8;j++)s.box(.219+j*.413,2.247,.151,.391,4.307,.116,j%2?c.blue:c.river);
 for(const d of [-1,1]){
    s.box(1.67+d*1.471,2.247,.239,.164,4.22,.102,c.lapis,c.blue);
    s.box(1.67,2.247+d*2.093,.237,3.152,.146,.116,c.lapis);
    for(const x of [.315,3.02])jewel(s,x,2.247+d*1.753,.296,.063,.071,.082,c.straw,c.honey,5);
 }
 s.box(1.67,1.322,.259,1.34,.358,.127,c.honey);
 s.box(1.67,1.349,.328,1.119,.143,.079,c.night);
 s.box(1.67,1.409,.417,1.221,.1,.131,c.wood,c.straw);
 for(let j=0;j<3;j++)s.box(.499,.713+j*1.531,.297,.832,.153,.114,c.iron);
 jewel(s,2.97,1.938,.38,.152,.164,.187,c.straw,c.honey,8);
 for(const [r,y,col] of [[.957,.23,c.lapis],[.894,.25,c.honey],[.816,.272,c.iron]])
    s.at(1.67,2.931,y,0,Math.PI*.5).disc(24,r,0,col);
 for(let i=0;i<14;i++){
    const p=r=>[Math.sin(i*TAU/14)*r,0,Math.cos(i*TAU/14)*r];
    spar(s,p(.603),p(.798),.037,c.honey);
 }
 light.at(1.67,2.931,.304,0,Math.PI*.5).disc(24,.534,0,c.straw);
 s.at(1.887,3.081,.317,0,Math.PI*.5).disc(24,.467,0,c.iron);
 jewel(light,.116,.083,-.1,.078,.078,.083,c.white,c.straw,5);
 model(s,{crease:.081},door);supperLamp(light,door);
 return door;
}
function supperLamp(sheet,parent,level=.441){
 const m=model(sheet,{crease:.073,extra:'glow+=c*.42;'},parent);
 m.castShadow=m.receiveShadow=false;m.material.userData.u.uFx.value.z=level;
 return m;
}
function supperFront(outside){
 const s=new Sheet(false),light=new Sheet(false);
 const c=supperInk;
 supperGable(s,light);
 for(const d of [-1,1]){
    supperWindow(s.at(d*4.862,2.884,-8.118),light.at(d*4.862,2.884,-8.118),d>0);
    if(d>0)supperShip(s.at(4.84,1.864,-7.338),1.031);
 }
 const bells=[];
 for(let i=0;i<3;i++){
    const size=.91-.091*i,z=-7.451,x=-.839+i*.839;
    const body=branch(outside,x,4.704,z);
    const bell=new Sheet(false);
    spar(bell,[0,.2,0],[0,-.036,0],.038,c.pine);
    bell.ring(8,.316*size,-.358,.146*size,-.043,c.orange,c.honey);
    bell.ring(8,.359*size,-.419,.311*size,-.358,c.straw,c.honey);
    jewel(bell,0,-.449,0,.096,.116,.096,c.wine,c.red,6);
    model(bell,{crease:.085},body);bells.push(body);
 }
 model(s,{crease:.107},outside);supperLamp(light,outside);
 return {bells,door:supperGate(outside)};
}
