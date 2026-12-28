/* Oriel is cut from blue-black card, gummed on the reverse with shell
   gold. The eyelids, eyebrows, pierced ears and lower jaw hinge apart.
   Edges on adjacent cheek panels share the same physical points. */
const orielInk={
 pitch:0x130f26,coal:0x211831,plum:0x502042,night:0x1a2047,blue:0x303471,lapis:0x435494,
 teal:0x177692,sea:0x42c8c0,foam:0xa3fff1,ice:0xeeffef,
 wheat:0xffc684,pink:0xff6954,red:0xc93727,rust:0x962330,umber:0x6b2530,copper:0xda5326,
 flame:0xff7c21,honey:0xffaf23,gold:0xffd968,light:0xfff1ae,white:0xfff8db,cream:0xffdead
};
function orielMask(S){
 const c=orielInk;
 const nape=[0,1.223,-1.412],crown=[0,3.544,.183],brow=[0,2.46,2.118],brow2=[0,.673,2.863];
 const bridge=[0,-.379,3.517],nose=[0,-.836,4.36],gum=[0,-1.922,4.13],throat=[0,-2.32,-.22];
 for(const d of [-1,1]){
    const p=(x,y,z)=>[x*d,y,z];
    const ear=p(2.127,2.393,.459),pad=p(1.659,1.976,1.874),outer=p(2.731,1.023,1.07);
    const arch=p(2.132,.943,2.136),inset=p(.51,.376,2.842),eye=p(.59,-.318,2.971);
    const crease=p(1.744,-.443,2.481),side=p(2.751,-.327,1.467);
    const cheek=p(2.397,-1.485,1.514),chin=p(1.739,-1.827,2.37);
    const lobe=p(1.393,-1.267,3.137),fang=p(1.16,-2.05,3.37),jowl=p(.736,-1.477,4.012);
    const spot=p(.596,-.816,3.972);
    S.tri(nape,ear,crown,c.coal).tri(nape,outer,ear,c.night).tri(ear,pad,crown,c.lapis)
     .tri(crown,pad,brow,c.blue).tri(ear,outer,pad,c.night).tri(pad,outer,arch,c.teal)
     .tri(pad,arch,inset,c.blue).tri(brow,pad,inset,c.night).tri(brow,inset,brow2,c.blue)
     .tri(brow2,inset,bridge,c.teal).tri(inset,eye,bridge,c.lapis)
     .tri(inset,arch,eye,c.pitch).tri(eye,arch,crease,c.coal)
     .tri(arch,outer,side,c.blue).tri(arch,side,crease,c.night)
     .tri(crease,side,cheek,c.blue).tri(chin,crease,cheek,c.night)
     .tri(eye,crease,lobe,c.teal).tri(lobe,crease,chin,c.lapis)
     .tri(bridge,eye,spot,c.blue).tri(spot,eye,lobe,c.night)
     .tri(nose,bridge,spot,c.coal).tri(nose,spot,jowl,c.cream)
     .tri(spot,lobe,jowl,c.wheat).tri(jowl,lobe,fang,c.cream).tri(gum,jowl,fang,c.white)
     .tri(gum,nose,jowl,c.cream).tri(lobe,chin,fang,c.wheat)
     .tri(fang,chin,throat,c.coal).tri(cheek,throat,chin,c.night)
     .tri(cheek,side,nape,c.pitch).tri(nape,side,outer,c.plum).tri(cheek,nape,throat,c.plum);
    // Painted tear. A second line travels down the side of the nose.
    S.gilt(.42).strip([p(.824,-.246,2.997),p(1.044,-.601,2.985),p(1.63,-1.083,2.803),p(2.29,-1.51,2.057)],
       [.124,.183,.121,0],[.057,.078,.09,0],[d*.416,.13,1],c.sea,c.teal,c.foam);
    S.strip([p(1.876,-.278,2.475),p(2.02,-.409,2.449),p(2.661,-.487,1.955)],
       [.107,.128,0],[.036,.063,0],[d*.533,0,1],c.gold,c.copper,c.light);
    S.strip([p(.389,.631,2.852),p(.344,.076,3.301),p(.326,-.427,3.587),p(.573,-.893,4.085)],
       [.013,.061,.036,0],[.024,.043,.02,0],[0,.5,1],c.gold,c.umber,c.honey);
    // The cheeks break out into overlapping mackerel-blue pennants.
    for(let k=0;k<4;k++){
       const y=-.162-k*.454,x=2.119-k*.141;
       S.gilt(.073).strip([p(1.839-.16*k,y+.22,2.104+.1*k),p(x+.45,y,1.998),p(x+1.04,y-.14*k,1.59),
          p(x+1.85-k*.093,y+.136-.35*k,.78)],[.166,.599,.358,0],[.239,.51,.35,0],[d*.37,0,1],
          k===0?c.teal:k===1?c.lapis:c.blue,c.night,k===0?c.sea:k===3?c.rust:c.lapis);
    }
    // Folded side of the upper lip. Three pin holes hold the whiskers.
    S.gilt(.05).jewel(d*.642,-1.463,3.718,.893,.633,.632,(i,j)=>j<3?c.wheat:j<5?c.white:c.cream,10,6);
    for(let k=0;k<3;k++){
       const root=p(.846+.146*k,-1.29-.189*k,4.316-.057*k);
       S.jewel(...root,.061,.067,.051,c.umber,5,3);
       S.gilt(.618).line([root,p(2.16,-1.115-.313*k,4.196-.116*k),p(3.23,-.986-.481*k,3.98-.144*k),
          p(4.326+.307*(1-k),-.803-.738*k,3.721-.19*k)],
          [.029,.029,.014,.001],k===1?c.light:c.white,4);
    }
    S.gilt(.157).strip([p(.937,-1.871,3.904),p(.982,-2.285,3.904),p(.781,-2.88,3.779)],
       [.178,.165,0],[.128,.148,0],[0,0,1],c.white,c.wheat,c.cream);
    // Two sloped planes meeting along a dark central groove.
    const a=[0,-.782,4.493],b=[0,-1.491,4.476],e=p(.867,-.797,4.143);
    S.tri(a,b,e,c.pitch).tri(a,e,p(.383,-.621,4.132),c.lapis)
     .tri(a,p(.383,-.621,4.132),[0,-.62,4.219],c.blue)
     .tri(b,p(.653,-1.498,4.084),e,c.coal)
     .tri(p(.152,-1.106,4.469),p(.686,-.895,4.247),p(.443,-1.169,4.333),c.night);
    S.line([[0,-1.461,4.478],[0,-1.936,4.189],p(.621,-2.091,3.957),p(1.43,-1.827,3.793)],
       [.045,.054,.054,.021],c.coal);
 }
 // The small sun on the forehead remains readable in silhouette.
 S.gilt(.89).strip([[0,3.35,.501],[0,2.42,2.216],[0,1.386,2.759],[0,.841,2.963]],
    [.71,.537,.368,0],[.24,.16,.144,0],[0,.56,1],c.gold,c.copper,c.honey);
 S.gilt(1.647).hoop([0,1.751,2.896],[0,.249,1],.421,.071,c.honey,20,5)
   .jewel(0,1.751,2.863,.342,.342,.126,c.ice,10,5);
}
function orielJaw(S){
 const c=orielInk;
 S.jewel(0,-.293,.126,1.534,.639,1.716,c.pitch,10,5);
 S.strip([[0,-.403,.137],[0,-.578,1.872],[0,-.596,2.381]],
   [1.39,1.063,.662],[.154,.124,.081],[0,1,0],c.rust,c.pitch,c.plum);
 S.jewel(0,-.728,1.072,1.367,.394,1.252,c.coal,12,5);
 for(const d of [-1,1]){
    S.strip([[.91*d,-.35,.313],[1.11*d,-.536,1.091],[.83*d,-.593,1.997],[0,-.606,2.328]],
       [.512,.558,.427,.413],[.357,.411,.296,.138],[0,-1,0],c.cream,c.wheat,c.white);
    S.rod([.62*d,-.525,2.128],[.53*d,-.06,2.147],.105,.018,c.white,7);
 }
 S.strip([[0,-.52,2.338],[0,-.914,2.02],[0,-1.489,1.489],[0,-1.954,.877]],
    [.74,1.153,.761,0],[.16,.55,.37,0],[0,0,1],c.cream,c.honey,c.white);
}

function orielEye(S,d){
 const c=orielInk;
 const a=[-.807*d,-.221,0],b=[-.24*d,.327,.206],u=[.591*d,.497,.099],v=[1.066*d,.434,-.126];
 const w=[.441*d,-.341,.098],h=[-.218*d,-.434,.18],m=[0,0,.291];
 S.tri(a,b,m,c.pitch).tri(b,u,m,c.coal).tri(u,v,m,c.pitch).tri(v,w,m,c.pitch)
    .tri(w,h,m,c.pitch).tri(h,a,m,c.coal);
 S.gilt(1.72);
 const l=[-.685*d,-.158,.112],r=[.863*d,.346,.004],up=[.061*d,.285,.344],lo=[.091*d,-.246,.319];
 S.tri(l,up,lo,c.honey).tri(r,up,lo,c.cream);
 S.jewel(d*.018,-.036,.286,.326,.318,.136,c.gold,12,6)
    .gilt(2.18).jewel(d*.018,-.036,.315,.26,.285,.124,c.light,12,5)
    .gilt(.01).jewel(d*.018,-.042,.406,.103,.279,.072,c.pitch,9,5)
    .gilt(2.517).jewel(-.062,.095,.478,.056,.052,.027,c.white,7,4);
 S.gilt(.327).line([a,h,w,v],[.03,.053,.056,.01],c.copper,4);
}
function orielBrow(S,d){
 const c=orielInk;
 const p=(x,y,z)=>[x*d,y,z];
 S.strip([p(-.14,-.133,.13),p(.373,.067,.063),p(1.05,.349,-.136),p(1.716,.653,-.653),p(2.211,1.208,-1.082)],
    [.093,.219,.258,.144,0],[.078,.152,.237,.234,0],[0,.31,1],c.honey,c.red,c.light);
 S.strip([p(.136,.149,.064),p(.75,.499,.002),p(1.236,.837,-.314),p(1.459,1.297,-.781)],
    [.052,.192,.17,0],[.083,.147,.111,0],[.61*d,.207,1],c.flame,c.copper,c.gold);
 S.line([p(.072,-.201,.197),p(.571,.005,.156),p(1.35,.187,-.159),p(2.136,.578,-.609)],
   [.024,.064,.076,.021],c.pitch,4);
}
function orielEar(S,d){
 const c=orielInk;
 const loop=[[-.17,-.892,.347],[-.941,-.344,.278],[-1.187,.451,.126],[-.961,1.243,.047],
    [-.304,1.827,-.193],[.497,1.936,-.412],[1.167,1.485,-.401],[1.304,.654,-.229],[.971,-.167,.063],[.171,-.839,.437]];
 const base=[0,.4,-.741],pit=[0,.429,-.268];
 for(let i=0;i<loop.length;i++){
    const pt=(index,f,r)=>{
       const a=loop[index%loop.length];
       return [d*a[0]*f,.54+(a[1]-.54)*f,a[2]+r];
    };
    const a=pt(i,1,0),b=pt(i+1,1,0),e=pt(i,.753,.231),f=pt(i+1,.753,.231);
    const h=pt(i,.562,.142),k=pt(i+1,.562,.142);
    S.tri(a,b,base,c.blue).quad(a,b,f,e,i%2?c.night:c.blue)
     .quad(e,f,k,h,i<4?c.gold:c.honey).tri(h,k,pit,i>5?c.rust:c.plum);
 }
 S.gilt(.82).hoop([1.081*d,.37,.164],[.812*d,.192,.38],.339,.064,c.gold,15,5)
  .hoop([1.044*d,.096,.192],[.812*d,.192,.38],.27,.046,c.honey,14,5);
 S.strip([[.691*d,.391,.262],[.301*d,.186,.54],[.034*d,-.68,.627]],
   [0,.477,.739],[.035,.266,.134],[.05,0,1],c.wheat,c.copper,c.light);
}
function orielFace(g){
 g.joint('mask','portrait',0,0,0,orielMask);
 g.joint('mask','mouth',0,-1.55,1.613,orielJaw);
 for(const d of [-1,1]){
    g.joint('mask','gaze'+d,1.287*d,.194,2.743,S=>orielEye(S,d));
    g.joint('mask','arch'+d,.517*d,.426,3.064,S=>orielBrow(S,d));
    g.joint('mask','ear'+d,d*2.181,2.098,2.697,S=>orielEar(S,d));
 }
}
