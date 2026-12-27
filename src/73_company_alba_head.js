/* Indigo neck, red cap and a pointed gold beak. The upper and lower
   halves pivot separately when the courier gets an answer. */
const CREW_ALBA_NECK=[3.74,3.67,3.25,3.22,2.64];
function crewAlbaChest(S){
 const C=CREW_ALBA_INK;
 S.gilt(.028).rod([0,-.023,-9.41],[0,-.023,10.27],.047,.047,C.scarlet,7,false);
 S.satin(.18).lathe([[-6.08,.382,.648,0,-2.41],[-5.589,2.167,5.5,0,-1.79],
    [-4.709,3.425,8.148,0,-.97],[-3.31,4.633,10.71,0,-.229],
    [-1.73,5.616,11.02,0,.126],[-1.124,5.32,10.04,0,.34],[-.498,3.062,8.978]],
    22,(i,j)=>j===3?C.mist:j<3?C.blue:i%3?C.rice:C.milk,0,.028);
 for(const d of [-1,1]){
    for(let i=0;i<10;i++){
       const t=i/9,k=Math.sin(t*Math.PI);
       const z=-8.92+16.87*t,m=2.92+2.47*k;
       const tip=[d*(m-.391),-3.16+.347*k,z+3.59];
       const shoulder=[m*d,-1.319,z],a=[d*(m+.429),-1.958,z+.75],b=[d*(m-1.05),-3.251,z];
       S.satin(0).tri(shoulder,a,tip,C.milk).tri(a,b,tip,t<.4?C.rice:C.mist);
       S.gilt(.198).tri(b,shoulder,a,C.blue).gilt(0);
    }
    const thigh=[d*1.17,-3.961,4.31],heel=[d*.98,-3.22,12.71],toes=[d*.766,-3.31,20.73];
    S.satin(.29).rod(thigh,heel,.937,.146,C.milk,8);
    S.satin(.2).rod(crewLerp3(thigh,heel,.59),heel,.547,.293,C.indigo);
    S.jewel(...heel,.382,.354,.631,C.black).rod(heel,toes,.232,.133,C.black);
    S.gilt(.34).rod(crewLerp3(heel,toes,.08),crewLerp3(heel,toes,.126),.278,.262,crewGold,8);
    for(const k of [-1,0,1]){
       S.gilt(.03).rod(toes,[d*.592+k*.346,-3.21-.19*Math.abs(k),23.16-.47*Math.abs(k)],.158,.026,C.black,5);
    }
 }
 for(let i=-5;i<=5;i++){
    const k=i/5;
    const A=[k*3.61,-2.135,4.81],T=[k*10.84,-1.41-Math.abs(k)*1.37,22.44-7.371*Math.abs(k)];
    const spine=[k*6.66,-.669,13.898-3.64*Math.abs(k)];
    for(const d of [-1,1]){
       const edge=[spine[0]+d*1.125,spine[1]-.642,spine[2]-.84];
       S.satin(0).gilt(.027).tri(A,edge,spine,C.mist);
       S.tri(T,edge,spine,d===1?C.rice:C.milk);
       S.tri(T,crewLerp3(spine,T,.401),crewLerp3(edge,T,.425),C.indigo);
    }
    S.gilt(.413).line([A,spine,T],[.07,.064,.015],i%2?C.rice:crewGold,4);
 }
}
function crewAlbaThroat(S,i){
 const C=CREW_ALBA_INK,l=CREW_ALBA_NECK[i],a=[2.193,1.48,1.16,.931,.987,1.12];
 const from=[0,0,.18],to=[0,0,-l-.18];
 S.satin(.378).rod(from,to,a[i],a[i+1],k=>k<3||k>12?C.milk:k%3?C.black:C.deep,16,false);
 S.jewel(0,0,0,a[i]*1.013,a[i]*1.013,a[i]*.62,C.deep,14,6);
 for(const d of [-1,1]){
    const corner=[d*.49*a[i],.914*a[i],.161];
    const mid=[d*.343*a[i],.986*a[i],-.89];
    const edge=[d*.764*a[i],.668*a[i],-1.527],tip=[d*.722*a[i],.827*a[i],1.282];
    S.gilt(.074).satin(0).tri(mid,edge,corner,C.rice).tri(corner,edge,tip,C.mist);
    S.gilt(.14).tri([0,a[i],.47],mid,corner,C.milk);
    S.gilt(.463).rod([d*.586*a[i],.834*a[i],0],[d*.586*a[i+1],.834*a[i+1],-l],.047,.041,crewGold,4,false);
 }
 if(i===1||i===4){
    // Lacquered collar and the gilded fastening under the throat.
    const r=a[i]+.272;
    for(const [u,v,c] of [[-.372,.43,C.lake],[-.376,-.229,crewGold],[.28,.436,crewGold]]){
       S.gilt(c===crewGold?.831:.184).rod([0,0,u],[0,0,v],r+u*.12,r+v*.12,c,16,true);
    }
    S.gilt(.357).jewel(0,r,.069,.522,.327,.67,crewGold,8);
    S.gilt(1.2).jewel(0,r+.217,.069,.351,.233,.39,C.mint,8);
    for(const d of [-1,1]){
       S.gilt(.448).hoop([d*r,-.242,0],[0,0,1],.337,.081,crewGold,11,4);
    }
 }
}
function crewAlbaFace(S){
 const C=CREW_ALBA_INK;
 S.satin(.52).lathe([[-1.412,.43,.914,0,.03],[-1.257,1.219,1.912,0,.033],
    [-.712,1.827,2.411,0,.091],[.137,2.058,2.619,0,.164],[.725,1.849,2.539,0,.202],
    [1.28,1.442,2.102,0,.324],[1.512,.962,1.616,0,.384],[1.626,.11,.178,0,.434]],
    24,(j,k)=>k<3?C.black:k===3||k===4?C.deep:k<6?C.rice:C.milk,Math.PI/24);
 S.reset().satin(.39).lathe([[1.285,1.468,2.137,0,.287],[1.447,1.354,1.987,0,.214],
    [1.798,.948,1.554,0,.261],[1.933,.379,.851,0,.314],[1.988,.048,.135,0,.391]],
    20,(j,k)=>k===1?C.lake:j%4?C.scarlet:C.poppy,0,.029);
 for(const d of [-1,1]){
    // A cut-out mask leaves a white eyebrow over a dark, tilted cheek.
    const nose=[d*.621,.378,-2.16],outer=[d*2.061,.317,-.218],top=[d*1.728,.875,-1.093];
    const tip=[d*2.086,.781,3.911],back=[d*1.784,-.256,1.938];
    S.satin(.11).tri(outer,top,tip,C.rice).tri(top,nose,outer,C.milk);
    S.tri(outer,back,tip,C.mist).tri(back,[d*1.197,-.169,3.124],tip,C.rice);
    S.gilt(.51).line([nose,top,tip],[.046,.109,.023],crewFoil,5);
    for(let i=0;i<3;i++){
       const a=[d*(.29+i*.403),1.449-i*.189,.736],u=[d*(1.013+i*.269),1.605-i*.16,2.013];
       const b=[d*(1.351+i*.487),2.091-i*.729,5.377-i*.812],v=[d*.577,.494,1.65];
       S.gilt(.081).tri(a,u,b,i===0?C.scarlet:C.rice).tri(b,u,v,i?C.milk:C.peach);
       S.gilt(.681).rod(a,b,.063,.008,crewGold,4,false);
    }
    const cheek=[d*1.972,-.196,.213],jaw=[d*1.092,-1.233,-1.018];
    S.gilt(.038).tri(cheek,jaw,[d*2.254,-.939,1.458],C.indigo);
    S.gilt(.695).badge(d*1.946,-.439,.027,.177,.258,-.173,crewGold);
    S.gilt(.262).line([[d*.783,-.346,-2.146],[d*1.538,-.597,-1.517],[d*2.024,-.783,.566]],
       [.052,.047,.017],C.peacock,5);
 }
 crewAlbaBeak(S,false);
}
function crewAlbaEye(S){
 const C=CREW_ALBA_INK;
 S.satin(.52).jewel(0,0,0,.674,.551,.229,C.black,16,9);
 S.gilt(.558).jewel(0,.042,-.057,.627,.504,.262,crewGold,16,8);
 S.gilt(.128).jewel(0,.032,-.12,.584,.472,.252,C.black,16,9);
 S.gilt(.573).jewel(-.036,-.021,-.197,.376,.416,.214,0xff8c20,16,9);
 S.gilt(.699).jewel(-.021,-.12,-.254,.337,.278,.194,crewGold,14,7);
 S.gilt(.063).jewel(-.04,.023,-.329,.227,.315,.135,C.black,16,7);
 S.gilt(1.207).jewel(.084,.194,-.458,.102,.105,.051,crewShine,10,6);
 S.jewel(-.159,-.136,-.445,.055,.044,.049,C.rice,7,4);
}
function crewAlbaBeak(S,bottom){
 const C=CREW_ALBA_INK;
 const d=bottom?-1:1;
 const rib=[[.893,-1.351,.89],[.718,-2.55,.641],[.526,-3.338,.544],
    [.22,-6.979,.224],[.064,-8.027,.036]];
 for(const k of [-1,1]){
    const p=([x,z,h])=>{
       const y=-.26+z*.031+(bottom?-.041:.041);
       return [[0,y+d*h,z],[x*k*.817,y+h*d*.55,z],[x*k,y,z],[0,y,z]];
    };
    for(let j=1;j<rib.length;j++){
       const a=p(rib[j-1]),b=p(rib[j]);
       S.satin(.068).gilt(bottom?.27:.449).quad(a[0],a[1],b[1],b[0],bottom?crewOld:j<3?crewGold:crewFoil);
       S.gilt(.112).quad(a[1],a[2],b[2],b[1],bottom?crewBronze:j===4?C.black:crewOld);
       S.gilt(.027).quad(a[2],a[3],b[3],b[2],C.cord);
    }
    if(!bottom)S.jewel(k*.496,.002,-3.002,.067,.068,.435,crewBronze,8,4);
 }
}
