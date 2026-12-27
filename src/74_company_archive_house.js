/* Octavo carries a postal hall, a pair of bell towers and a public
   sorting floor. Its face is a wax seal wrapped around two great lenses.
   Construction is in the same local metres as the moving floor. */
function crewArchivePaving(S,far){
 const {navy,blue,jade,vellum,lacquer,wine,ivory}=CREW_OCTAVO;
 S.reset();
 const r=CREW_ARCHIVE.rim;
 const sector=(lo,hi,n,h,c,d=c,angle=Math.PI/n)=>{
    const p=(a,r)=>[r*Math.sin(a),h,r*Math.cos(a)];
    for(let i=0;i<n;i++){
       const a=angle+i*TAU/n,b=angle+(i+1)*TAU/n;
       S.quad(p(a,lo),p(a,hi),p(b,hi),p(b,lo),i%2?c:d);
    }
 };
 // A stone lip the exact shape of the collision polygon.
 sector(12.745,r,24,-.012,navy,blue);
 sector(13.442,13.714,24,-.006,crewOld,crewGold);
 sector(0,12.747,24,-.012,0xf0b873,0xe8ad69);
 if(!far){
    for(let i=0;i<7;i++){
       const lo=2.675+1.383*i,hi=lo+1.38;
       for(let j=0;j<40;j++){
          const a=TAU*(j+.5*(i%2))/40,b=a+.1568;
          const pt=(t,r)=>[Math.sin(t)*r,0,Math.cos(t)*r];
          const ton=crewPaint(0xffd097,.922+.089*hash2(i,j));
          S.quad(pt(a,lo),pt(a,hi),pt(b,hi),pt(b,lo),ton);
       }
    }
 }
 const n=far?48:96;
 sector(11.982,12.592,n,.007,blue,jade);
 sector(12.099,12.486,n,.012,navy);
 sector(11.561,11.638,n,.009,wine);
 sector(9.463,9.552,n,.007,0xbd6a36);
 sector(5.372,5.478,n,.009,crewOld);
 sector(3.373,3.596,n,.008,blue);
 sector(0,3.377,n,.012,navy);
 sector(0,3.237,n,.018,wine,lacquer);
 sector(2.654,2.747,n,.023,crewGold);
 sector(.06,1.653,16,.023,lacquer);
 for(let i=0;i<8;i++){
    const a=i*TAU/8;
    S.at(0,0,0,a);
    const pt=(x,z,h=.018)=>[x,h,z];
    const diamond=(x,z,w,d,c,b,h=.019)=>{
       S.tri(pt(x-w,z,h),pt(x,z-d,h),pt(x,z+d,h),c);
       S.tri(pt(x+w,z,h),pt(x,z-d,h),pt(x,z+d,h),b);
    };
    diamond(0,12.287,.586,.163,crewOld,vellum);
    diamond(0,11.173,.33,.614,blue,navy);
    diamond(0,4.532,.432,.862,i%2?ivory:jade,i%2?crewOld:blue);
    diamond(0,2.519,.241,.538,crewFoil,crewGold,.027);
    if(far)continue;
    // Split plumes and three registration dots on each of eight axes.
    const L=i%2?7.952:9.718;
    for(const s of [-1,1]){
       S.tri(pt(.196*s,5.538),pt(1.076*s,6.624),pt(.153*s,L),i%2?0xcd803c:0x247474);
       S.tri(pt(1.011*s,7.11),pt(1.883*s,6.1),pt(.735*s,L+.128),i%2?0xffe1a3:0xed964f);
       S.quad(pt(.127*s,9.473),pt(.544*s,9.927),pt(1.452*s,9.038),pt(.533*s,10.208),0x94492d);
       S.tri(pt(.262*s,11.432),pt(1.223*s,10.717),pt(2.819*s,10.584),0x9a482b);
       for(let k=0;k<3;k++)diamond(s*(.49+.48*k),11.947-.043*k*k,.141,.16,crewGold,crewOld,.024);
    }
    S.tri(pt(-.28,3.428,.034),pt(0,3.791,.034),pt(.28,3.428,.034),ivory);
 }
 // A sign the size of the landing pad, readable from the ferry.
 S.reset();
 const p=(x,z,y=.038)=>[x,y,z];
 S.quad(p(-1.584,-1.113),p(-1.584,1.113),p(1.584,1.113),p(1.584,-1.113),wine);
 S.quad(p(-1.475,-.847,.044),p(-1.475,1.034,.044),p(1.475,1.034,.044),p(1.475,-.847,.044),crewGold);
 S.tri(p(-1.428,-.976,.049),p(0,.298,.049),p(1.428,-.976,.049),crewShine);
 S.tri(p(-1.432,.977,.048),p(0,-.044,.048),p(1.432,.977,.048),crewFoil);
 S.jewel(0,.047,.23,.306,.066,.312,lacquer,8,3);
}
function crewArchiveCase(S,far){
 const {lacquer,wine,navy,shade,blue,jade,ivory,vellum,vermilion}=CREW_OCTAVO;
 const n=far?12:24;
 S.reset();
 crewArchiveTurn(S,n,[
    [-10.926,3.771,shade],[-10.596,5.242,crewOld],[-10.284,6.467,wine],
    [-9.349,9.154,navy],[-8.801,10.145,crewGold],[-8.478,10.29,blue],
    [-7.805,10.843,navy],[-7.347,11.073,wine],[-6.527,11.764,lacquer],
    [-5.309,12.079,crewBronze],[-4.794,12.439,shade],[-4.439,12.655,crewOld],
    [-4.092,13.735,blue],[-3.773,12.971,wine],[-1.789,13.003,lacquer],
    [-1.116,13.944,navy],[-.883,14.426,crewGold],[-.567,14.622,blue],
    [-.281,14.136,crewBronze],[-.019,13.858]
 ],navy,Math.PI/n,0,false);
 S.disc(n,3.789,-10.918,crewOld,-1);
 // Drive wheel and beacon in the keel.
 S.gilt(1.362).jewel(0,-10.815,0,2.43,1.36,2.43,vermilion,n,5).gilt(0);
 crewArchiveTurn(S,n,[[-12.476,.639,crewOld],[-12.193,1.213,shade],[-11.961,1.736,crewGold],[-11.721,1.99]],navy);
 for(let i=0;i<24;i++){
    const t=TAU*i/24,cap=i%3===0;
    S.at(Math.sin(t)*12.83,0,Math.cos(t)*12.83,t);
    const bright=hash2(126,i),window=bright>.79?shade:bright>.269?vellum:vermilion;
    S.gilt(window===shade?0:1.323+bright*.53).box(0,-2.886,.149,2.215,1.329,.095,window).gilt(0);
    S.box(1.497,-2.772,.247,.332,2.727,.429,lacquer);
    S.box(0,-3.824,.579,3.374,.239,1.295,crewOld);
    if(far)continue;
    for(const x of [-1.139,-.461,0,.461,1.139])S.box(x,-2.865,.234,.112,1.681,.144,shade);
    for(const y of [-2.467,-3.174])S.box(0,y,.249,2.398,.074,.144,navy);
    S.box(0,-3.597,.309,2.706,.146,.697,blue,crewGold);
    S.box(0,-1.923,.308,2.739,.191,.57,shade,crewGold);
    S.box(1.487,-3.477,.312,.427,.331,.556,blue,crewOld);
    S.jewel(1.482,-2.658,.503,.091,.099,.117,crewGold,6,3);
    // Cantilevered awning over the gallery.
    const y=-1.298;
    S.quad([-1.691,y,.287],[1.697,y,.287],[1.791,-1.826,1.751],[-1.791,-1.826,1.751],cap?jade:blue);
    S.box(0,-1.887,1.713,3.579,.116,.21,crewOld,crewGold);
    S.rod([-1.693,y,.439],[-1.797,-1.781,1.931],.106,.091,crewGold,6);
    // Hanging files below. Each drawer has a thumb-sized brass pull.
    S.box(0,-5.893,-.895,2.663,1.969,.519,shade);
    for(let j=0;j<3;j++){
       S.box(0,-5.251-.602*j,-.524,2.557,.531,.241,j%2?wine:lacquer);
       S.box(0,-5.232-.602*j,-.39,.879,.261,.082,crewOld);
       S.box(0,-5.227-.602*j,-.327,.709,.167,.094,vellum);
    }
    S.box(0,-7.658,-1.948,2.948,.348,.899,shade,crewOld);
    S.gilt(1.427).badge(0,-8.993,-2.662,.445,.717,.391,crewGold,vermilion).gilt(0);
    S.rod([0,-9.052,-2.689],[0,-10.624,-7.118],.149,.332,crewBronze,6);
    if(!cap)continue;
    for(const s of [-1,1]){
       S.line([[s*.452,-1.329,.691],[s*.345,-.497,1.601],[s*.167,.396,1.678]],[.236,.191,.095],navy,6);
    }
    crewFinial(S,0,.157,1.693,1.068);
 }
 for(const p of CREW_SOCKETS){
    const a=Math.atan2(p.x,p.z);
    S.at(p.x,p.y,p.z,a);
    S.rod([0,0,-5.151],[0,0,-.322],1.342,1.855,navy,8);
    S.rod([0,0,-1.517],[0,0,-.779],2.038,2.056,crewOld,8);
    if(!far)S.hoop([0,0,-.788],crewBack,2.089,.139,crewGold,12);
 }
 S.reset();
}

function crewArchiveOwl(S,far){
 const {wine,shade,lacquer,vermilion,navy,blue,jade,sea,vellum,ivory}=CREW_OCTAVO;
 S.reset().at(0,-5.281,-12.247,Math.PI);
 const n=far?8:16;
 S.jewel(0,-.348,0,7.879,4.04,2.437,navy,n,far?4:8);
 S.jewel(0,-1.368,1.038,6.013,3.716,2.35,blue,n,far?4:8);
 for(const s of [-1,1]){
    const x=s*3.01;
    // The nickel ring, rolled foil barrel and enamel dial.
    S.rod([x,0,.165],[x,0,2.349],3.303,3.18,wine,n);
    S.rod([x,0,2.346],[x,0,3.015],3.185,3.047,crewOld,n);
    S.rod([x,0,3.012],[x,0,3.27],2.818,2.632,shade,n);
    S.gilt(1.526).jewel(x,-.041,3.303,2.128,2.128,.564,vermilion,n,6);
    S.gilt(2.077).jewel(x,-.052,3.561,1.529,1.529,.451,vellum,n,6).gilt(0);
    S.jewel(x-s*.321,-.18,3.882,.707,1.159,.392,navy,n,5);
    S.gilt(2.293).jewel(x-s*.427-.174,.332,4.167,.255,.251,.121,ivory,6,4).gilt(0);
    // Swooping brow wings terminate just above the deck line.
    S.strip([[0,.371,3.618],[s*1.358,2.173,3.483],[s*3.611,2.749,3.246],
       [s*6.276,3.382,2.79],[s*8.958,5.215,1.056],[s*9.837,6.562,.157]],
       [.053,.697,.914,.918,.411,0],[.398,.81,.843,.645,.468,0],crewBack,
       [wine,lacquer,lacquer,vermilion,crewGold],navy,crewGold);
    for(let i=0;i<(far?2:4);i++){
       const o=i*1.147;
       S.strip([[s*(4.73-.23*i),1.36-o,1.758],[s*(6.846-.372*i),1.778-o,1.482],
          [s*(8.519-.671*i),2.241-o,.237],[s*(10.333-.667*i),3.184-o*1.32,-1.528]],
          [.618,1.112,.783,0],[.437,.65,.484,0],crewBack,[blue,jade,sea],shade,crewGold);
       S.strip([[s*(2.386-.337*i),-2.761,2.084],[s*(2.691-.417*i),-3.964,1.926],[s*(2.721-.497*i),-5.517-.305*i,1.202]],
          [.345,.671,0],[.316,.568,0],crewBack,[wine,lacquer],shade,crewOld);
    }
    if(far)continue;
    S.hoop([x,0,3.032],crewBack,3.01,.111,crewGold,24);
    S.hoop([x,0,3.399],crewBack,2.299,.086,crewBronze,24);
    for(let i=0;i<24;i++){
       const t=TAU*i/24,pt=r=>[x+r*Math.cos(t),r*Math.sin(t),3.308];
       S.rod(pt(2.354),pt(i%3?2.5:2.609),.043,.056,i%3?crewGold:crewFoil,4,false);
       if(i%3===1)S.jewel(...pt(2.911),.123,.123,.19,crewBronze,6,3);
    }
    S.jewel(s*6.63,-2.224,1.358,.494,.532,.612,crewGold,8,4);
    S.line([[s*6.63,-2.433,1.358],[s*6.78,-3.117,1.523],[s*6.67,-3.669,1.549]],.087,wine);
    S.gilt(1.566).jewel(s*6.669,-4.021,1.549,.439,.583,.443,vermilion,10,6).gilt(0);
    S.rod([s*6.669,-4.341,1.549],[s*6.623,-5.018,1.508],.081,.171,crewGold);
 }
 S.strip([[0,1.351,3.218],[0,.224,4.031],[0,-1.394,4.527],[0,-2.118,4.601],[0,-3.647,3.713]],
    [.07,.586,1.391,1.338,0],[.347,.65,1.737,1.613,0],crewBack,[crewOld,crewGold,crewGold,crewOld],wine,crewFoil);
 S.badge(0,1.381,3.699,.711,1.36,.631,crewOld,crewFoil);
 S.badge(0,1.462,4.129,.336,.838,.311,vermilion,wine);
 S.reset();
}
function crewArchiveBuilding(far){
 const S=new CrewClay();
 crewArchiveCase(S,far);crewArchiveOwl(S,far);crewArchivePaving(S,far);
 return S;
}
