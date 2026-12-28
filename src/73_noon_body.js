/* Four articulated columns carry the weight of the clock. The lower
   arm ends in a brass bezel. A separate paw steers the claws forward
   even while the upper leg swings or the arm reaches for the sand. */
function orielTorso(S){
 const c=orielInk;
 S.satin(.36).jewel(0,-3.726,-6.06,4.217,4.488,6.844,
    (i,j)=>j<3?c.night:j<6?c.blue:c.lapis,14,8)
   .jewel(0,-3.682,-11.91,3.447,3.256,4.047,c.night,11,7);
 for(const d of [-1,1]){
    const p=(x,y,z)=>[x*d,y,z];
    S.jewel(...p(2.267,-3.241,-3.887),2.393,3.446,3.571,c.lapis,10,6)
     .jewel(...p(2.097,-4.11,-12.376),2.121,2.993,2.573,c.blue,10,6);
    S.gilt(.18).strip([p(.47,-7.18,-3.63),p(3.28,-5.91,-5.713),p(4.284,-3.632,-6.734),
       p(3.814,-1.326,-6.651),p(2.36,.129,-6.557),[0,.918,-6.363]],
       [.811,.661,.825,.711,.644,.523],[.34,.321,.2,.251,.171,.173],[0,0,-1],c.rust,c.umber,c.red);
    S.gilt(.755).line([p(.43,-7.433,-3.44),p(3.274,-6.116,-5.96),p(4.372,-3.547,-6.912),
       p(3.862,-1.211,-6.847),p(2.341,.351,-6.787),[0,.911,-6.64]],.104,c.gold,5);
    for(let j=0;j<5;j++){
       const z=-8.251-j*1.196;
       S.strip([p(2.28,-1.039,z),p(3.68,-2.156,z-.4),p(4.03,-3.06,z-.724),p(3.746,-4.846,z-.736)],
          [.327,.373,.184,0],[.276,.238,.103,0],[d,.36,0],j%2?c.copper:c.teal,c.night,j%2?c.gold:c.sea);
    }
 }
 for(let k=0;k<8;k++){
    const p=-4.026-1.22*k;
    S.strip([[0,-1.612,p],[0,.483,p],[0,.991,p-.613],[0,1.1-.29*k,p-1.963]],
       [.842,.693,.432,0],[.68,.782,.558,0],[0,1,.08],c.teal,c.night,c.blue);
 }
}
function orielArm(S,d,front,lower){
 const c=orielInk,r=front?1:.795;
 S.satin(.161);
 if(!lower){
    S.lathe([[-.266,.83*r],[-.158,1.61*r], [.147,1.929*r], [.723,1.648*r],[1,1.312*r],[1.086,.793*r]],10,
       (i,j)=>j<3?c.blue:i<4?c.teal:c.night,0,.096);
    for(let i=0;i<8;i++){
       S.at(0,0,0,i*TAU/8);
       S.strip([[0,.03,1.414*r],[0,.346,1.79*r],[.273*d,.657,2.056*r],[.386*d,.971,1.91*r]],
          [.701*r,.873*r,.56*r,0],[.303,.558,.449,0],[0,0,1],c.lapis,c.coal,c.blue);
    }
    return;
 }
 S.lathe([[-.11,.511*r],[0,1.317*r],[.376,1.211*r],[.687,1.228*r],[.967,1.136*r],[1.09,.807*r]],12,
   (i,j)=>j<3?i%3?c.blue:c.lapis:j<4?c.night:c.teal,0,.096);
 const layers=[[.428,1.283,c.copper],[.472,1.374,c.honey],[.52,1.39,c.umber],[.587,1.401,c.red],
    [.756,1.357,c.umber],[.806,1.418,c.light],[.842,1.295,c.copper]];
 for(let i=1;i<layers.length;i++){
    const [t,f]=layers[i-1],[u,hue,col]=layers[i];
    S.gilt(i===1||i===5?.74:.184).lathe([[t,f*r],[u,hue*r]],12,col,0,.017,false);
 }
 if(front)for(let i=0;i<8;i++){
    S.at(0,0,0,i*TAU/8);
    S.gilt(1.159).badge(0,.645,1.406*r,.398,.13,.153,c.gold,c.flame);
    S.gilt(1.42).badge(0,.64,1.561*r,.121,.069,.19,c.foam,c.sea);
 }
}
function orielPaw(S,d,front){
 const c=orielInk;
 S.satin(.282).jewel(0,.417,-.634,1.687,1.314,1.833,c.night,11,6);
 S.jewel(0,-.46,.101,1.604,.612,1.561,c.coal,11,5);
 for(let i=0;i<4;i++){
    const u=i-1.5,r=1-.114*Math.abs(u),x=u*.921*d,z=1.708-Math.abs(u)*.404;
    S.gilt(.06).jewel(x,.019,z,.716*r,1.012*r,1.276*r,
       (k,h)=>h<2?c.night:h<4?c.blue:c.lapis,9,6);
    if(front)S.gilt(.287).strip([[x*.57,.847,z-1.061],[x*.883,1.129*r,z-.291],
       [x,1.059*r,z+.377],[x*1.08,.54*r,z+.912]],
       [.016,.12,.179,0],[.138,.074,.064,0],[0,1,.16],c.teal,c.blue,c.sea);
    // Upper edge is broad and luminous. Lower edge hooks inward.
    S.gilt(1.023).strip([[x,.179,z+.798*r],[x*1.061,.242,z+1.141*r],
       [x*1.111,-.02,z+1.697*r],[x*1.096,-.671,z+2.088*r]],
       [.298*r,.314*r,.229*r,0],[.234,.254,.154,0],[0,1,.19],c.light,c.copper,c.honey);
 }
 S.gilt(.11).jewel(0,.667,-.479,1.177,.986,1.528,c.blue,9,5);
 S.gilt(.533).strip([[-1.489*d,.655,-.73],[-1.781*d,.791,.013],[-1.961*d,.34,.73],[-2.01*d,-.261,1.194]],
    [.46,.44,.26,0],[.346,.439,.317,0],[-d,.21,.12],c.teal,c.night,c.lapis);
}
function orielBody(g){
 g.joint('root','body',0,0,0,orielTorso);
 for(let i=0;i<4;i++){
    const p=i<2,d=i%2?1:-1;
    g.joint('root','upper'+i,0,0,0,S=>orielArm(S,d,p,false));
    g.joint('root','wrist'+i,0,0,0,S=>orielArm(S,d,p,true));
    g.joint('root','paw'+i,0,0,0,S=>orielPaw(S,d,p));
 }
}
