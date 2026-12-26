/* Visible wheels rotate about their own axles, whose centres are in
   the city plan. Step-down gears lock to the same tooth pitch as the
   driving wheel. A different plate on the front carries the trays. */
function crewPrintWheel(size,teeth,major=false){
 const S=new CrewMason(),n=teeth,shade=0x6e3530,lip=major?0xec8132:0xa4462a;
 const point=(r,a,z)=>[Math.sin(a)*r,Math.cos(a)*r,z];
 const band=(inner,outer,z,c,odd=c)=>{
    const s=n*2;
    for(let j=0;j<s;j++){
       const a=j*TAU/s,b=(j+1)*TAU/s;
       S.quad(point(inner,a,z),point(inner,b,z),point(outer,b,z),point(outer,a,z),j%2?odd:c);
    }
 };
 const rim=(r,z,R,Z,c)=>{
    for(let j=0;j<n*2;j++){
       const a=j*Math.PI/n,b=(j+1)*Math.PI/n;
       S.quad(point(r,a,z),point(r,b,z),point(R,b,Z),point(R,a,Z),c);
    }
 };
 const gap=.536,depth=major?.621:.338,h=size-gap;
 band(h*.773,h,-depth,shade);
 rim(h*.773,-depth,h*.773,depth,crewBronze);
 rim(h,-depth,h,depth,shade);
 band(h*.773,h,depth,lip,crewOld);
 band(h*.809,h*.952,depth+.033,shade);
 rim(h*.773,depth,h*.798,depth+.079,crewGold);
 rim(h*.989,depth,h,depth+.086,crewGold);
 S.gilt(1.72);
 band(h*.829,h*.845,depth+.044,crewFoil);
 S.gilt(.816);
 for(let i=0;i<n;i++){
    const a=i*TAU/n;
    S.at(0,0,0,0,0,a);
    S.box(0,size,0,.987,1.332,depth*1.923,crewOld,crewGold);
    S.box(0,size+.14,depth,.754,.907,.128,crewGold);
    S.gilt(i%3===0?1.67:1).box(0,h*.896,depth+.038,.274,h*.069,.157,crewGold);
 }
 const spokes=major?12:6;
 for(let i=0;i<spokes;i++){
    const u=i*TAU/spokes;
    S.at(0,0,0,0,0,u).gilt(0);
    S.box(0,h*.455,.034,h*.068,h*.774,depth*1.012,0xaa292a);
    S.box(0,h*.522,.406*depth,h*.034,h*.563,depth*.552,crewOld,crewGold);
    if(!major)continue;
    for(const d of [-1,1]){
       S.rod([0,h*.322,.04],[d*h*.173,h*.749,.034],h*.023,h*.012,0xbf692a,4);
       S.tri([0,h*.464,.12],[d*h*.136,h*.747,.12],[d*h*.057,h*.687,.12],d===1?crewGold:crewOld);
       S.rod([d*h*.173,h*.749,.034],[0,h*.517,.034],.216,.168,crewGold,5);
    }
    S.gilt(1.88).badge(0,h*.683,.542,.696,2.618,.237,crewSalt);
    S.gilt(0);
 }
 S.reset();
 S.rod([0,0,-depth],[0,0,depth],h*.347,h*.333,crewGold,n);
 S.rod([0,0,depth],[0,0,depth+.117],h*.317,h*.295,0x992122,n);
 S.rod([0,0,depth+.117],[0,0,depth+.254],h*.258,h*.216,crewOld,n);
 S.gilt(1.857).rod([0,0,depth+.254],[0,0,depth+.311],h*.187,h*.173,crewGold,n);
 S.gilt(0).reset();
 if(major){
    band(h*.551,h*.57,depth+.049,crewGold);
    band(h*.588,h*.596,depth+.051,crewSalt);
    const u=h*.142,z=depth+.343;
    S.gilt(0).box(0,0,z,u*1.673,u*.978,.189,crewRose);
    S.tri([-u*.84,u*.52,z+.103],[0,-u*.193,z+.146],[u*.84,u*.52,z+.103],crewFoil);
    S.jewel(0,-u*.16,z+.169,.674,.677,.173,0xe83521,10,5);
 }
 return S;
}
function crewPrinterHousing(S){
 const p=CREW_MILL;
 const z=p.z;
 // Chevron in the paving below the tooth that feeds the front trays.
 S.at(1.372,42.028,p.z+8.52);
 for(const d of [-1,1])for(let j=0;j<3;j++){
    S.quad([d*1.711,0,j*1.02-.053],[d*1.711,0,j*1.02-.661],[0,0,j*1.02-1.548],[0,0,j*1.02-.951],
       j===2?crewMidnight:crewRose);
 }
 S.at(0,p.y,z+4.232);
 S.rod([0,0,-.283],[0,0,.013],26.848,26.819,crewMidnight,72);
 for(let i=0;i<48;i++){
    const t=i*TAU/48;
    S.at(0,p.y,z+4.293,0,0,t);
    S.box(0,17.1,.016,.179,18.13,.119,crewBronze,crewGold);
    S.gilt(1.39).tri([-.878,20.261,.071],[0,14.833,.071],[.878,20.261,.071],i%2?crewOld:crewBronze);
    S.gilt(0);
 }
 for(const s of [-1,1]){
    const x=30.117*s,h=z+4.326;
    S.at(x,42,h);
    for(const d of [-1,1]){
       S.box(3.445*d,28.848,.044,.746,57.726,.487,crewSalt,crewGold);
       S.box(2.8*d,28.848,.061,.376,57.726,.421,crewBronze);
    }
    S.box(0,27.961,.12,5.096,54.963,.417,0x7d2331);
    for(let j=0;j<6;j++){
       S.box(0,2.812+j*9.15,.221,8.673,.621,.579,crewOld,crewSalt);
       S.box(0,2.432+j*9.15,.223,8.573,.32,.597,crewBronze);
       const y=4.62+j*9.15;
       for(let k=-1;k<=1;k++){
          S.rod([k*1.54,y,.274],[k*1.54,y+5,.338],.371,.347,crewMidnight,6);
          S.stock('glass').gilt(2.276).box(k*1.54,y+2.445,.638,.37,4.243,.083,crewOld);
          S.gilt(0).stock();
       }
    }
    S.gilt(.92).badge(0,53.073,.594,2.361,4.687,.371,crewGold);
    S.badge(0,53.073,.977,1.325,2.581,.172,crewRose);
    S.gilt(0);
    for(let i=0;i<8;i++){
       const a=i*.17+.235,r=26.89;
       S.at(0,p.y,z+4.276,0,0,s*a);
       S.box(0,r,.111,3.987,.746,.221,crewOld,crewGold);
    }
 }
 S.reset();
}
function crewTraySeat(S,p){
 S.box(0,-.441,-2.416,.812,.571,2.529,crewBronze,crewGold);
 S.box(0,-.547,-.329,6.61,.273,3.26,crewMidnight,crewRose);
 S.rod([0,-.438,-4.222],[0,-.438,-1.072],.673,.446,crewOld,8);
 S.gilt(1.74).badge(0,-.521,1.871,.38,.343,.279,crewGold);
 for(const s of [-1,1]){
    S.gilt(1.4).rod([3.065*s,.037,-1.398],[3.065*s,.037,1.393],.091,.09,crewGold,4);
    S.gilt(2.264).jewel(3.023*s,.161,1.316,.157,.231,.173,crewSalt,6,3);
 }
 S.gilt(0);
 S.box(0,.011,0,2.233,.028,1.361,p%3===0?crewRose:crewOcean);
 S.tri([-1.116,.036,-.687],[1.116,.036,-.687],[0,.036,.299],crewGold);
 S.reset();
}
function crewFoundry(v){
 const f=v.field,p=CREW_MILL,S=new CrewMason();
 crewPrinterHousing(S);
 v.pressCase=crewTownMesh(v,S,'Press · housing');
 const wheels=[];
 const wheel=(x,y,r,n,major=false,rest=0)=>{
    const g=crewTownMesh(v,crewPrintWheel(r,n,major),'Press · '+n+' teeth');
    g.position.set(p.x+x,p.y+y,p.z+5.094);
    wheels.push({g,ratio:major?1:-72/n,rest});
 };
 const size=26.981;
 wheel(0,0,size,72,true);
 const offset=1.25*size;
 for(const sign of [-1,1])for(const y of [-1,1]){
    const a=(sign===1?1:-1)*10*TAU/72;
    const angle=y===1?a:Math.PI-a;
    wheel(Math.sin(angle)*offset,Math.cos(angle)*offset,size*.25,18,false,Math.PI/18);
 }
 v.cogs=wheels;
}
function crewDrivePress(v,q){
 const a=crewLead(q);
 const d=crewGap(CREW_MILL,a),visible=d<(v.level===0?378:595);
 v.pressCase.visible=visible;v.pressCase.castShadow=v.level>0&&d<112;
 for(const {g,ratio,rest} of v.cogs){
    g.visible=visible;g.rotation.z=v.field.mill.angle*ratio+rest;
    g.castShadow=v.level>0&&d<101;
 }
}
