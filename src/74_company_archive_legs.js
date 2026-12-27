/* The eight pens of Octavo. A foot is a self-inking stamp. The ankle
   is a ball joint running into the nib, the knee a gimballed ink well.
   One instance batch per moving part, shared between all eight legs. */
const CREW_OCTAVO={
 lacquer:0xcf3023,wine:0x7d1822,vermilion:0xff5425,
 shade:0x161e37,navy:0x20304c,blue:0x16536a,jade:0x178482,sea:0x35b3a7,
 vellum:0xffd696,ivory:0xffebbe,brass:0xd3682a,honey:0xffbd42
};
function crewArchiveTurn(S,n,courses,col,tilt=Math.PI/n,fold=0,cap=true){
 S.lathe(courses.map(([y,r,c])=>[y,r,r,0,0,c]),n,col,tilt,fold,cap);
}
function crewArchiveArm(far){
 const S=new CrewClay(),{shade,navy,wine,lacquer,jade,sea,vellum}=CREW_OCTAVO;
 const n=far?6:10;
 // A shoulder shell, two gleaming parallel rods and a shorter return spring.
 S.jewel(0,0,0,1.497,1.413,1.497,crewBronze,n,far?3:6);
 crewArchiveTurn(S,n,[
    [-10.7,1.068,crewEdge],[-9.262,1.164,crewGold],[-9.016,1.202,jade],
    [-8.547,1.107,crewOld],[-8.326,1.015,shade],[-7.71,.838,crewGold],
    [-7.494,.87,navy],[-6.702,.756,crewOld],[-6.493,.81],
    [-4.24,.523,crewFoil],[-4.014,.996,crewBronze],[-3.54,1.106,lacquer],
    [-2.007,1.456,wine],[-1.641,1.525,crewGold],[-1.286,1.417,shade],
    [-.594,1.583]
 ],navy,Math.PI/n,.049,false);
 if(far)return S;
 for(let i=0;i<4;i++){
    S.at(0,0,0,i*Math.PI/2);
    S.rod([0,-7.993,.94],[0,-2.61,1.308],.12,.145,crewGold,6);
    S.rod([0,-6.981,.995],[0,-4.124,1.18],.213,.178,crewBronze,6);
    S.strip([[0,-1.429,1.483],[0,-2.995,1.448],[0,-4.419,1.205],[0,-5.591,1.174]],
       [.143,.867,.541,0],[.192,.37,.172,0],crewBack,[vellum,lacquer,wine],shade,crewGold);
    S.strip([[0,-6.649,.999],[0,-8.164,1.091],[0,-9.069,1.192]],
       [0,.464,.084],[0,.228,.103],crewBack,sea,navy,crewFoil);
    S.jewel(0,-3.257,1.797,.202,.268,.126,crewOld,6,3);
 }
 S.reset().gilt(1.51);
 crewArchiveTurn(S,12,[[-7.37,.866],[-7.208,.861]],vellum,0,0,false);
 return S;
}
function crewArchiveNib(far){
 const S=new CrewClay(),{navy,shade,blue,jade,lacquer,vermilion,wine,vellum}=CREW_OCTAVO;
 const n=far?6:10;
 // Three different values down the shaft keep the stride legible
 // even when four feet are framed against the sun at once.
 crewArchiveTurn(S,n,[
    [-13.974,.524,crewOld],[-11.356,.579,crewGold],[-11.097,.806,wine],
    [-10.446,.829,lacquer],[-7.893,.992,crewGold],[-7.564,1.011,shade],
    [-7.011,1.092,navy],[-3.013,1.335,crewGold],[-2.737,1.409,blue],
    [-2.119,1.647,jade],[-1.923,1.679,crewBronze],[-1.412,1.203,crewGold],[-.722,1.287]
 ],shade,0,.038,false);
 if(far)return S;
 // Split fountain pen point. The tapered groove runs under its ferrule.
 for(let i=0;i<5;i++){
    S.at(0,0,0,i*TAU/5);
    S.strip([[0,-2.401,1.497],[0,-2.637,1.642],[0,-3.738,1.552],[0,-5.738,1.373],[0,-9.591,1.211]],
       [.114,.66,.888,.642,.015],[.057,.114,.359,.239,0],crewBack,[crewGold,jade,blue,navy],shade,crewOld);
    S.strip([[0,-2.828,1.866],[0,-3.992,1.944],[0,-4.374,1.854],[0,-6.762,1.537]],
       [0,.277,.172,0],[0,.058,.056,0],crewBack,crewGold,crewBronze,vellum);
    S.rod([.426,-10.558,.859],[.446,-7.939,.945],.074,.103,crewOld,5);
    S.strip([[0,-10.031,.819],[0,-10.86,.903],[0,-12.722,.791],[0,-13.771,.46]],
       [.33,.471,.274,0],[.19,.15,.22,0],crewBack,crewGold,crewBronze,crewFoil);
    S.jewel(0,-10.986,1.034,.137,.291,.082,shade,6,3);
    S.gilt(1.466).rod([0,-10.288,.882],[0,-9.687,.953],.038,.159,vermilion,5).gilt(0);
 }
 S.reset().gilt(1.18);
 crewArchiveTurn(S,10,[[-7.461,1.095],[-7.291,1.098]],crewGold,0,0,false);
 return S;
}
function crewArchiveWell(far){
 const S=new CrewClay(),{shade,blue,jade,vellum,wine,lacquer,vermilion}=CREW_OCTAVO;
 const n=far?8:14;
 S.satin(.638).jewel(0,0,0,1.856,1.846,1.856,shade,n,far?4:8);
 S.satin(0);
 crewArchiveTurn(S,n,[[-1.257,1.575,crewOld],[-.867,1.928,blue],[-.103,2.007,jade],
    [.367,1.959,crewGold],[.632,1.913,lacquer],[1.369,1.647,wine],[1.789,1.354,crewOld],
    [1.986,.797],[2.368,.427,crewGold],[3.276,.066]],crewGold);
 // Large outboard clock hands. +Z faces away from the walker.
 S.rod([0,0,1.17],[0,0,2.197],1.44,1.321,crewOld,n);
 S.rod([0,0,2.196],[0,0,2.251],1.171,1.102,wine,n);
 S.gilt(1.71).jewel(0,0,2.219,.553,.553,.312,vellum,8,4).gilt(0);
 if(far)return S;
 S.hoop([0,0,2.201],crewBack,1.344,.103,crewGold,20);
 for(let i=0;i<8;i++){
    S.at(0,0,2.26,0,0,i*Math.PI/4);
    S.tri([-.204,.618,0],[.204,.618,0],[0,1.091,0],i%2?crewOld:crewFoil);
    S.at(0,0,0,i*Math.PI/4);
    S.jewel(0,.514,1.925,.129,.138,.149,crewBronze,6,3);
    if(i===0)continue;
    S.strip([[0,1.057,1.423],[0,1.727,1.544],[0,2.312,1.883],[0,2.691,2.412]],
       [.478,.546,.244,0],[.227,.262,.148,0],crewBack,[wine,lacquer,vermilion],crewBronze,crewGold);
 }
 return S;
}
function crewArchiveStampFoot(far){
 const S=new CrewClay(),{navy,shade,blue,jade,wine,lacquer}=CREW_OCTAVO;
 const n=far?8:12;
 crewArchiveTurn(S,n,[[-1.093,1.042,shade],[-.172,1.961,wine],[.213,2.005,lacquer],
    [.504,1.994,crewOld],[.764,1.919,blue],[1.068,1.453,crewGold],[1.289,1.296,navy],[1.619,.929]],navy);
 S.jewel(0,1.548,0,1.076,1.064,1.076,crewBronze,n,far?3:6);
 if(far)return S;
 for(let i=0;i<6;i++){
    S.at(0,0,0,i*TAU/6);
    S.strip([[0,1.103,1.374],[0,.692,1.916],[0,.187,2.183],[0,-.221,2.331]],
       [.181,.454,.51,.168],[.048,.16,.207,.014],crewBack,[crewGold,jade,blue],shade,crewOld);
    S.gilt(1.415).jewel(0,.276,2.377,.118,.112,.102,crewFoil,5,3).gilt(0);
 }
 S.reset().gilt(1.409);
 crewArchiveTurn(S,12,[[.486,2.009],[.6,2.009]],crewGold,Math.PI/12,0,false);
 return S;
}
function crewArchiveKnee(m,l){
 const p=crewVec(l.hip),a=crewVec(l.foot);a.y+=1.548;
 const axis=crewV(p.x-m.x,0,p.z-m.z).normalize().multiplyScalar(1.82);
 axis.y=1;
 return {p,a,b:crewBend(p,a,axis,10.84,13.84)};
}
