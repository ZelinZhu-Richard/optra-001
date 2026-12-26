/* Every traversable shortcut has a physical sign. Even with all
   text and markers hidden the town still tells a courier where to go. */
function crewLiftFace(S,p){
 const y=p.y-1.39;
 const D=CREW_PAINTS[p.id],post=0x24776a;
 S.at(p.x,p.y,p.z,p.side<0?Math.PI:0);
 for(const d of [-1,1]){
    const x=-1.81,z=d*3.31;
    const pt=(x,y)=>[x,y,z];
    S.box(x,-y*.5,z,.314,y+5.31,.328,crewMidnight);
    S.rod(pt(x,2.79),pt(x,-y-.54),.077,.119,crewOld,6);
    S.box(x,2.137,z,.913,2.673,.66,D[1],crewGold);
    S.box(x,2.122,z,.958,2.476,.429,post);
    S.gilt(1.964).jewel(x,3.707,z,.225,.417,.237,crewGold,6,4).gilt(0);
    S.stock('cloth').wash(.782);
    S.quad([x,3.173,z],[x,3.273,z+d*1.696],[x,1.01,z+d*1.592],[x,1.431,z],D[5]);
    S.quad([x,1.935,z],[x,1.768,z+d*1.681],[x,1.561,z+d*1.673],[x,1.738,z],crewSalt);
    S.wash().stock();
    for(const side of [-1,1])for(let j=0;j<3;j++){
       const y=1.37+.577*j,u=x+.486*side;
       S.gilt(1.864).tri([u,y,z-.256],[u,y+.411,z],[u,y,z+.256],crewFoil).gilt(0);
    }
 }
 S.reset();
}
function crewLiftFloat(S){
 const x=.31;
 for(const d of [-1,1]){
    for(const s of [-1,1]){
       S.box(1.596*d,.031,2.242*s,.463,.133,.624,crewOld,crewGold);
    }
    for(let j=-1;j<2;j++){
       const y=.052;
       S.quad([x+j*.571,y,0],[x+.29+j*.571,y,0],[x-.272+j*.571,y,1.973*d],
          [x-.541+j*.571,y,1.973*d],crewOcean);
    }
 }
 S.reset();
}
function crewBrassEye(S,p){
 const r=.662;
 S.at(p.x,p.y,p.z);
 S.rod([0,-.238,0],[0,-.044,0],.587,.499,crewMidnight,8);
 S.rod([0,-.041,0],[0,.061,0],.417,.41,crewGold,8);
 S.gilt(1.17).hoop([0,.612,0],[0,0,1],r,.106,crewOld,12,5);
 S.gilt(2.061).hoop([0,.612,0],[0,0,1],r,.054,crewGold,12,4);
 S.gilt(1.863).jewel(0,.613,0,.09,.179,.093,crewFoil,4,2).gilt(0);
 for(const d of [-1,1]){
    S.badge(r*d,.612,.018,.197,.284,.113,crewGold);
    S.stock('cloth').wash(.836).tri([r*d,.62,0],[r*d,.361,0],[1.197*d,.117,.671],0xe94222);
 }
 S.reset();
}
function crewBlowhole(S,p){
 if(p.type!=='vent')return;
 S.at(p.x,p.y+.043,p.z);
 const r=p.r*.839,n=32,frame=CREW_PAINTS[p.town][1];
 S.lathe([[0,r,r],[.006,r]],n,frame);
 const pt=(t,d,y=.023)=>[Math.sin(t)*d,y,Math.cos(t)*d];
 for(let i=0;i<n;i++){
    const a=i*TAU/n,b=a+TAU/n;
    S.quad(pt(a,r),pt(b,r),pt(b,r*.923),pt(a,r*.923),i%2?crewGold:crewOld);
    S.quad(pt(a,r*.886),pt(b,r*.886),pt(b,r*.764),pt(a,r*.764),0x307f74);
    S.quad(pt(a,r*.76),pt(b,r*.76),pt(b,r*.711),pt(a,r*.711),crewSalt);
    if(i%2===0){
       S.gilt(1.377).tri(pt(a,r*.69),pt(a+.534,r*.631),pt(a+.261,.411),0x77d9ab).gilt(0);
    }
 }
 S.gilt(1.814).rod([0,.01,0],[0,.058,0],.434,.379,0x9ff9d4,12).gilt(0);
 S.reset();
}
function crewAddressBell(S,p){
 const pal=CREW_PAINTS[p.town];
 S.at(p.x,p.y+.134,p.z);
 S.gilt(.776).hoop([0,.061,0],[0,1,0],1.85,.071,crewGold,24,5);
 S.rod([0,.016,0],[0,.089,0],1.451,1.291,pal[3],16);
 for(const d of [-1,1]){
    S.rod([d*1.69,0,0],[d*1.69,3.372,0],.147,.104,pal[1],8);
    S.rod([d*1.69,0,0],[d*1.69,.56,0],.334,.219,crewOld,8);
    S.gilt(1.937).jewel(d*1.69,3.112,0,.242,.387,.238,crewGold,8,4);
    S.gilt(.884).rod([d*1.69,2.787,0],[d*.549,3.992,0],.126,.142,pal[3],4);
    S.stock('cloth').wash(.72);
    S.quad([d*1.611,.879,0],[d*1.611,2.831,0],[d*1.17,3.091,0],[d*1.207,.667,0],pal[5]);
    S.stock().wash();
 }
 S.gilt(.941).rod([-1.94,3.678,0],[1.94,3.678,0],.234,.231,crewOld,6);
 S.rod([-2.16,3.881,0],[2.16,3.881,0],.172,.169,pal[3],6);
 S.lathe([[2.56,.656],[2.764,.674,.674,0,0,crewBronze],[2.843,.538,.538,0,0,crewOld],
    [3.443,.302],[3.564,.124]],12,crewGold);
 S.gilt(2.338).jewel(0,2.479,0,.169,.214,.171,crewSalt,7,4);
 S.gilt(.69).box(0,3.834,.08,1.237,.727,.577,pal[1],crewGold);
 S.gilt(1.639).tri([-.52,4.078,.379],[0,3.757,.383],[.52,4.078,.379],crewFoil);
 S.reset();
}
