/* A pair of folded six-sided belfries. Diagonal ribs slope up at the
   tips, while the centres hang low, like the corner of a turned page.
   Each bell is hung in its own swinging frame. */
const CREW_BELFRY=16.712;
function crewArchiveEaves(S,cy,R,h,far,cap){
 const {shade,navy,blue,jade,sea,wine,lacquer,vermilion}=CREW_OCTAVO;
 S.reset();
 const top=cap?lacquer:blue,fold=cap?vermilion:jade,base=cap?wine:navy;
 const point=(a,r,y)=>[Math.sin(a)*R*r,cy+y*h,Math.cos(a)*R*r];
 for(let i=0;i<6;i++){
    const a=i*TAU/6,b=a+TAU/6;
    const mid=(a+b)*.5;
    const c=point(a,1,.157),d=point(b,1,.157),m=point(mid,.824,-.158);
    const f=point(a,.676,.358),g=point(b,.676,.358),n=point(mid,.556,.243);
    const u=point(a,.346,1),v=point(b,.346,1);
    S.tri(u,v,n,top).tri(u,n,f,fold).tri(v,g,n,top);
    S.quad(f,n,m,c,top).quad(g,d,m,n,fold);
    const under=p=>[p[0],p[1]-.224,p[2]];
    S.quad(c,m,under(m),under(c),crewGold).quad(m,d,under(d),under(m),crewOld);
    S.tri(under(c),under(m),[0,cy-.635,0],base).tri(under(d),under(m),[0,cy-.635,0],shade);
    S.line([u,f,c,point(a,1.12,.436)],[.145,.147,.119,.016],crewGold,5);
    if(far)continue;
    for(const j of [1,2,3,4,5]){
       const t=j/6;
       const hem=t>.5?crewLerp3(m,d,2*t-1):crewLerp3(c,m,2*t);
       const bend=t>.5?crewLerp3(n,g,2*t-1):crewLerp3(f,n,2*t);
       S.line([crewLerp3(u,v,t),bend,hem],[.055,.078,.091],cap?wine:navy,5);
       S.jewel(...hem,.087,.096,.104,j===3?crewGold:base,5,3);
    }
    S.rod(under(c),[c[0],c[1]-.563,c[2]],.035,.059,wine,5);
    S.gilt(1.332).jewel(c[0],c[1]-.699,c[2],.134,.23,.137,crewGold,6,3).gilt(0);
    S.rod([c[0],c[1]-.879,c[2]],[c[0],c[1]-1.116,c[2]],.039,.078,lacquer,5);
 }
}
function crewArchiveBelfry(far){
 const S=new CrewClay(),{wine,shade,lacquer,vermilion,navy,blue,jade,vellum,ivory}=CREW_OCTAVO;
 const rows=[
    [-6.677,.741,crewOld],[-5.721,1.896,wine],[-4.971,2.618,navy],
    [-4.229,3.016,crewGold],[-3.813,3.067,blue],[-3.126,2.414,lacquer],
    [-1.528,2.538,wine],[-.892,3.206,crewOld],[-.657,3.278,navy],
    [-.214,2.908,blue],[.299,2.61,vermilion],[.519,2.252,navy],[3.539,2.283,wine],
    [4.121,2.706,crewGold],[4.383,2.579,blue],[5.824,1.978,shade],[8.927,1.982,lacquer],
    [9.413,2.393,crewOld],[9.675,2.094,navy],[10.339,1.846,crewGold],[10.567,1.773]
 ];
 crewArchiveTurn(S,6,rows,blue,0);
 S.rod([0,13.387,0],[0,14.229,0],1.492,1.868,wine,6);
 for(let i=0;i<6;i++){
    const a=(i+.5)*TAU/6;
    S.at(0,0,0,a);
    for(const [y,w,z,h] of [[2.055,1.899,1.984,2.522],[7.359,1.561,1.761,2.398]]){
       S.gilt(i===3&&y<4?.061:1.533+(i%2)*.144)
          .box(0,y,z,w,h,.13,i===3&&y<4?shade:i%2?vellum:ivory).gilt(0);
       if(far)continue;
       for(const x of [-.5,-.244,.244,.5])S.box(x*w,y,z+.081,.091,h+.336,.126,shade);
       for(const yy of [-.371,.312])S.box(0,y+yy*h,z+.119,w+.142,.103,.126,navy);
       S.box(0,y-h*.5,z+.02,w*1.111,.213,.697,lacquer,crewGold);
       S.box(0,y+h*.5,z+.15,w*1.083,.212,.493,shade,crewGold);
       S.badge(0,y,z+.089,w*.211,h*.248,.119,lacquer,wine);
       S.badge(0,y,z+.197,w*.101,h*.153,.063,crewFoil,crewOld);
    }
    S.at(0,0,0,a-Math.PI/6);
    S.rod([0,.176,2.347],[0,4.284,2.347],.259,.191,lacquer,6);
    S.rod([0,5.208,2.06],[0,9.488,2.06],.235,.166,lacquer,6);
    S.rod([0,9.806,1.726],[0,13.878,1.726],.192,.15,lacquer,6);
    if(far)continue;
    for(const [y,z] of [[.58,2.347],[3.428,2.347],[5.978,2.06],[8.584,2.06],[10.747,1.726],[13.309,1.726]]){
       S.rod([0,y-.138,z],[0,y+.139,z],.251,.247,crewOld,6);
       S.jewel(0,y,z+.206,.096,.094,.116,crewGold,6,3);
    }
    S.line([[0,2.691,2.352],[0,3.519,2.916],[0,4.149,3.817]],[.237,.226,.131],wine,6);
    S.line([[0,7.578,2.092],[0,8.426,2.413],[0,9.117,3.292]],[.168,.232,.148],crewOld,6);
    S.line([[0,12.129,1.731],[0,13.295,2.333],[0,13.943,3.159]],[.205,.232,.121],wine,6);
    S.gilt(1.446).jewel(0,-2.385,2.512,.322,.559,.293,vermilion,8,4).gilt(0);
 }
 crewArchiveEaves(S,4.237,4.375,2.066,far,false);
 crewArchiveEaves(S,9.245,3.764,1.956,far,false);
 crewArchiveEaves(S,13.965,3.519,2.731,far,true);
 S.reset();
 crewArchiveTurn(S,8,[[16.31,1.376,navy],[16.962,.824,crewGold],[17.248,.937,wine],[17.402,.386],[18.639,.191]],crewGold);
 S.hoop([0,18.741,0],crewBack,.938,.101,crewGold,far?8:16);
 S.hoop([0,18.741,0],crewAside,.938,.083,crewOld,far?8:16);
 S.gilt(1.83).jewel(0,18.741,0,.459,.593,.459,vermilion,10,6).gilt(0);
 crewFinial(S,0,19.51,0,1.877);
 return S;
}
function crewArchiveBell(far){
 const S=new CrewClay(),{navy,jade,vermilion}=CREW_OCTAVO;
 S.rod([0,.307,0],[0,-.892,0],.119,.111,crewBronze,6);
 crewArchiveTurn(S,far?8:14,[[-2.217,1.137,crewGold],[-2.063,1.149,navy],[-1.93,1.022,crewOld],[-1.103,.773,jade],
    [-.879,.746,crewGold],[-.66,.557],[-.544,.247]],crewGold);
 S.gilt(1.661).jewel(0,-2.301,0,.296,.46,.303,vermilion,8,4);
 return S;
}
