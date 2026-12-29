/* The north sorting house seen from the pier. The lamp in the transom
   and all of the dark panes are cut out of a second sheet so the light
   can travel through the building when the hands meet. */
const wickPine=0x13465a,wickWood=0x792731,wickRoyal=0x101d34,wickCream=0xffdaa4,wickTeal=0x207d8c;
function wickPanes(s,g,x,y,z,w,h,rows,cols){
 s.box(x,y,z,w+.141,h+.162,.184,wickRoyal);
 s.box(x,y,z+.083,w+.086,h+.097,.108,wickWood);
 g.box(x,y,z+.144,w,h,.026,0xffcb76);
 for(let j=0;j<=cols;j++){
    s.box(x+w*(j/cols-.5),y,z+.179,j===0||j===cols?.068:.034,h,.055,wickPine);
 }
 for(let i=0;i<=rows;i++)s.box(x,y+h*(i/rows-.5),z+.176,w,.041,.044,i===rows?crewOld:wickWood);
 s.box(x,y-h*.5-.083,z+.114,w+.294,.076,.281,wickRoyal);
 s.box(x,y-h*.5-.036,z+.139,w+.169,.044,.233,wickCream);
 s.box(x,y+h*.5+.061,z+.1,w+.287,.072,.28,wickRoyal);
 for(const d of [-1,1]){
    s.box(x+d*w*.5,y,z+.208,.016,h,.009,crewOld);
    s.jewel(x+d*w*.5,y+h*.5,z+.217,.041,.04,.037,crewGold);
 }
}
function wickHinge(v){
 const s=new CrewClay();
 s.box(-.674,1.082,0,1.342,2.164,.108,wickWood);
 s.box(-.674,1.065,.052,1.197,1.96,.042,wickRoyal);
 for(let j=0;j<7;j++)s.box(-1.174+j*.166,1.065,.078,.153,1.912,.044,j%3?wickTeal:wickPine);
 for(const h of [.241,.743,1.842]){
    s.box(-.674,h,.12,1.203,.106,.057,wickRoyal);s.box(-.674,h,.158,1.193,.017,.019,crewOld);
    for(const d of [-1,1])s.jewel(-.674+d*.55,h,.178,.02,.022,.016,crewGold);
 }
 s.at(-.654,1.331,.122);s.hoop([0,0,0],[0,0,1],.31,.022,crewGold,22,5);
 s.jewel(0,0,0,.288,.292,.051,wickWood,14,4);
 for(const d of [-1,1])s.plate([0,-.128,.089],[.25*d,.157,.086],[.156*d,-.053,.078],.015,crewGold,crewOld);
 s.reset();s.box(-1.136,1.044,.142,.118,.212,.04,wickWood);
 s.jewel(-1.136,1.086,.234,.057,.055,.057,crewGold);
 s.jewel(-1.136,1.011,.171,.014,.032,.009,wickRoyal);
 const hinge=branch(v.sc,1.531,0,-1.483);folioSculpt(v,s,hinge);
 return hinge;
}
function wickGable(s,g){
 const post=0x33314a,roof=0x16324a;
 const x=1.776,z=-1.653;
 s.box(x,2.994,z,5.21,1.578,.206,wickCream);
 s.box(x,1.956,z-1.862,5.208,3.985,3.57,post);
 for(const i of [-1,1])s.box(i<0?-.356:3.027,1.137,z,i<0?1.034:2.838,2.28,.18,0xb54c33);
 for(let j=0;j<18;j++){
    for(const d of [-1,1])s.box(d<0?-.349:3.035,.074+j*.126,z+.084,d<0?.975:2.723,.114,.061,j%2?0xeaad6f:0xde985b);
 }
 for(const x of [-.819,.159,1.592,4.312]){
    s.box(x,1.871,z+.131,.151,3.747,.187,post);
    s.box(x,1.274,z+.189,.097,2.041,.112,wickPine);
    for(const h of [.239,.298,2.032,2.211,3.446]){
       s.box(x,h,z+.156,.192,.046,.236,crewOld);
       s.jewel(x,h,z+.283,.023,.024,.023,crewGold,5);
    }
 }
 for(const h of [2.197,2.279,3.635])s.box(x,h,z+.157,5.384,.096,.19,h===2.279?crewOld:post);
 s.box(.851,1.127,z+.089,1.371,2.246,.076,0x14142e);
 s.box(.85,.046,z+.17,1.661,.102,.412,wickPine);
 for(let j=0;j<3;j++){
    s.box(.851,.219+j*.069,z+.152,1.332-.19*j,.038,.073,0x492541);
    s.box(.851,.841+j*.31,z+.152,1.341-.19*j,.032,.026,0x4b252b);
 }
 wickPanes(s,g,-.341,1.247,z+.086,.632,1.165,3,2);
 wickPanes(s,g,2.929,1.241,z+.086,1.818,1.258,3,4);
 wickPanes(s,g,2.921,2.936,z+.096,1.829,.846,2,5);
 for(const d of [-1,1])wickPanes(s,g,.859+d*1.024,2.926,z+.077,.523,.814,2,2);
 s.hoop([.859,2.914,z+.154],[0,0,1],.513,.065,wickRoyal,26);
 s.hoop([.859,2.914,z+.213],[0,0,1],.465,.024,crewGold,32);
 g.jewel(.859,2.914,z+.149,.472,.472,.021,0xffd28f,32,4);
 for(let j=0;j<12;j++){
    const a=j*TAU/12;
    s.rod([.859,2.914,z+.209],[.859+Math.cos(a)*.462,2.914+Math.sin(a)*.462,z+.209],
        .028,.012,j%3?wickPine:wickRoyal,5);
 }
 s.jewel(.859,2.914,z+.23,.181,.18,.035,wickRoyal,18,4);
 s.jewel(.859,2.914,z+.258,.133,.137,.017,crewGold,16,4);
 s.jewel(.902,2.952,z+.274,.117,.117,.014,wickRoyal,14,4);
 for(let d of [-1,1]){
    const a=x+d*3.06;
    s.plate([x,6.126,z+.293],[x,3.628,z+.293],[a,3.628,z+.293],.078,wickPine,wickRoyal);
    for(let i=0;i<9;i++){
       const hx=lerp(x,a,i/9),hy=lerp(6.164,3.583,i/9);
       const tx=lerp(x,a,(i+1)/9),ty=lerp(6.164,3.583,(i+1)/9);
       for(let j=0;j<12;j++){
          const e=z+.611-j*.401;
          s.quad([hx,hy,e],[tx,ty,e],[tx,ty,e-.404],[hx,hy,e-.404],(j+3*i)%4?roof:wickPine);
       }
    }
    const from=[x,6.14,z+.546],to=[a,3.578,z+.546];
    s.rod(from,to,.167,.127,wickRoyal,7);
    s.rod([x,6.137,z+.695],[a,3.578,z+.66],.033,.021,crewGold,6);
    s.jewel(a,3.602,z+.572,.148,.184,.134,wickWood);
 }
 wickPanes(s,g,x,4.403,z+.35,1.351,.934,2,3);
 s.box(x,3.646,z+.442,6.024,.161,.337,wickRoyal);
 s.box(x,3.67,z+.632,5.925,.041,.074,crewOld);
 s.box(3.365,5.017,z-1.83,.75,2.024,.673,wickWood);
 s.box(3.365,6.023,z-1.83,.899,.194,.822,wickRoyal);
 s.box(3.365,6.126,z-1.83,.858,.051,.817,crewOld);
}
function wickPorch(s){
 const random=rng(2189);
 for(let i=0;i<27;i++){
    const x=(i-10)*.367;
    s.box(x,-.083,.64,.365,.158,4.68,[0x894435,0xa25636,0x85453d,0x68333b][i%4]);
    for(let j=0;j<5;j++){
       const u=x+(random()-.5)*.232;
       s.rod([u,0,-1.36+random()*1.14],[u+(random()-.5)*.021,.001,2.175*random()+.205],
         .005*random(),.001,0x663239,3);
    }
    for(let j=0;j<2;j++)s.jewel(x,.001,j?2.407:-.941,.012,.007,.014,crewOld,5);
 }
 for(const h of [.258,.621]){
    s.box(-2.302,h,-1.26,2.869,.057,.091,wickWood);
    s.box(-3.578,h,.661,.083,.086,3.806,wickWood);
 }
 for(const x of [-3.578,-2.503,-1.369]){
    for(const z of x===-3.578?[-1.26,.702,2.408]:[-1.26]){
       s.box(x,.023,z,.17,1.729,.17,wickPine);
       s.box(x,.791,z,.218,.109,.219,crewOld);
       s.jewel(x,.868,z,.126,.124,.126,wickRoyal,7,3);
    }
 }
 s.box(1,-.201,2.797,9.568,.322,.32,wickRoyal);
 s.box(1,-.118,2.981,9.54,.053,.072,crewOld);
 for(let i=-3;i<=5;i++)s.box(i,-1.626,2.624,.349,3.026,.352,wickPine);
}
function wickSortingHouse(v){
 const s=new CrewClay(),g=new CrewClay();
 wickGable(s,g);wickPorch(s.reset());
 wickBunting(s);wickParcels(s);wickBlooms(s);
 folioSculpt(v,s,v.sc);
 const glow=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
 v.glass=new THREE.Mesh(sheetGeo(g),glow);v.sc.add(v.glass);
 v.door=wickHinge(v);
}
