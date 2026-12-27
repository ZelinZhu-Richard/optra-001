/* The green mill carries a wheel of kites. Z is across the ridge
   and negative X faces the town. The other landmarks use the same
   walkable roof and a mast that reaches all the way to the rafters. */
function crewPleatEaves(S,b,block,high){
 const {skin,r,s,y}=block;
 const {rise,faces,depth}=skin.roof;
 const major=skin===b.tower;
 const span=Math.max(...faces[0].poly.map(v=>v[1]));
 const ink=[0x106765,0x2a4452,0x334382,0x9f402a][b.i];
 const dark=crewPleatDeep;
 S.reset().at(r,y+rise,s);
 for(const {poly,dir} of faces){
    const row=k=>poly.map(([x,z])=>[x,-dir*x*rise/depth+k,z]);
    const top=row(0),bottom=row(-.327);
    crewBand(S.gilt(.48).stock(),row(-.29),row(-.174),crewOld);
    crewBand(S.gilt(.001),row(-.177),top,ink);
    for(let j=1;j<poly.length-1;j++){
       S.stock('tiles').tri(top[0],top[j+1],top[j],ink,6);
       S.stock('wood').tri(bottom[0],bottom[j],bottom[j+1],dark,6);
    }
    const radius=major?.096:.066;
    const n=high?major?12:6:4;
    for(let j=-n;j<=n;j++){
       const zap=(span-.063)*j/n,l=depth-Math.max(0,Math.abs(zap)-span+(major?2:1.113));
       const ridge=[0,0,zap],toe=[l*dir,-l*rise/depth,zap];
       S.gilt(.28).rod(ridge,toe,radius,radius*.92,j%4?crewPaint(ink,1.342):crewGold,5,false);
    }
    // Fold the corners of the gutter up into swallow tails.
    for(const d of [-1,1]){
       const p=[dir*(depth-1.74),-rise+.597,d*(span-1.23)];
       const corner=[dir*depth,-rise-.077,d*(span-1.411)];
       const tip=[dir*(depth+.46),-rise+.489,d*(span+.543)];
       S.plate(p,corner,tip,.173,ink,dark);
       S.plate(p,tip,[dir*(depth-1.37),-rise+.437,d*span],.171,ink,dark);
       S.gilt(.8).rod(corner,tip,.137,.051,crewGold,5);
    }
 }
 S.gilt(.22).rod([0,.081,-span-.521],[0,.081,span+.521],.248,.248,dark,8);
 for(const d of [-1,1]){
    S.gilt(.71).rod([0,.08,d*span],[0,.427,d*(span+.831)],.273,.043,crewGold,6);
    if(major){
       S.rod([0,.171,d*(span-.74)],[0,1.894,d*(span-.74)],.104,.047,crewOld,6);
       S.stock("cloth").tri([0,1.817,d*(span-.74)],[0,1.19,d*(span-.74)],[-2.077,1.037,d*(span-.397)],b.i%2?0xffac42:crewPleatRed);
    }
 }
 S.reset();
}
function crewPleatKites(S,b,high){
 const red=0xd52d21,jade=0x0b8b81;
 // An airy, asymmetric wing on each radial spar. Eight tails lift
 // with the wind and leave room to see the sky between them.
 for(let j=0;j<8;j++){
    const t=j*Math.PI*.25;
    const col=j%2?red:jade;
    const bright=j%2?0xff692d:0x42d9aa;
    S.reset().at(0,0,0,0,t);
    S.stock("wood").rod([0,1.017,0],[0,10.49,0],.144,.073,crewBronze,5);
    S.rod([-.071,6.286,-2.18],[.099,6.286,2.11],.063,.063,crewOld,5);
    const toe=[0,1.141,0],tip=[0,10.86,0],fold=[-.868,6.872,-.196];
    const l=[.238,5.684,-1.873],r=[.447,7.628,2.672];
    S.stock('cloth').wash(.989).tri(toe,fold,l,col).tri(toe,r,fold,crewPaper);
    S.tri(l,fold,tip,bright).tri(tip,fold,r,col);
    const a=crewLerp3(l,tip,.312),z=crewLerp3(fold,tip,.312),c=crewLerp3(r,tip,.312);
    S.gilt(.84).rod(a,z,.093,.087,crewGold,5,false).rod(z,c,.087,.069,crewFoil,5,false);
    S.gilt(.32).tri([-.479,4.421,-.111],[-.769,6.98,-.461],[-.475,7.33,-1.06],crewGold);
    if(high){
       S.gilt(.93).rod(fold,tip,.079,.019,crewFoil,4,false);
       S.rod(toe,fold,.052,.088,crewOld,5,false);
       S.stock("cloth").gilt(.1).wash(.581).tri([.04,10,-.079],[.34,10.854,.176],[.961,10.698,2.975],col);
       S.tri([.157,10.367,-.019],[.019,10.881,-.015],[-.26,11.758,2.157],crewFoil);
    }
 }
 S.reset().stock().gilt(.41).hoop([0,0,0],[1,0,0],2.156,.13,crewGold,24,5);
 S.gilt(.18).rod([-.61,0,0],[.932,0,0],1.393,1.63,crewMidnight,10);
 S.gilt(1.411).rod([-1.073,0,0],[-.603,0,0],.811,1.331,crewGold,10);
 S.gilt(.014).rod([-1.407,0,0],[-1.019,0,0],.139,.859,red,10);
 return S.reset();
}
function crewPleatSpire(S,b,h){
 const H=b.mast.y-CREW_PLEAT.y;
 const r=12.438;
 S.reset().at(r,h-.986,0);
 S.stock('wood').lathe([[0,1.781],[1.848,1.463],[H-h,.997],[H-h+1.118,.893]],8,b.i===1?0x974528:crewPleatDeep,Math.PI/8);
 for(let i=0;i<3;i++){
    const t=(H-h-2.356)*.5*i;
    S.gilt(.562).lathe([[t+1.861,1.733],[t+2.027,1.743],[t+2.254,1.021]],8,crewGold);
 }
 if(!b.i){
    S.stock('wall').gilt(.04).lathe([[2.189,2.017],[3.288,1.847],[H-h-.117,1.12]],8,(i,k)=>k===1?b.ink:crewPaper,Math.PI/8);
    S.gilt(.33).lathe([[H-h-1.481,1.941],[H-h-1.283,2.221],[H-h+.194,.997]],8,b.ink);
    S.gilt(.613).rod([-4.614,H-h-.603,0],[0,H-h-.603,0],.642,.911,crewBronze,8);
 }
 return S.reset();
}

function crewPleatRigging(S,b,high){
 const h=b.tower.y+b.tower.roof.rise-CREW_PLEAT.y;
 const top=b.mast.y-CREW_PLEAT.y;
 const spar=(y,r)=>S.stock('wood').gilt(.079).rod([12.46,y,-r],[12.46,y,r],.126,.149,crewMidnight,6);
 const pennon=(y,r)=>{
    S.stock('cloth').gilt(.119).wash(.483);
    S.tri([12,y-.501,-r],[12,y-.88,-r-3.81],[12,y+.58,-r],crewPleatRed);
    S.tri([12,y+.551,r],[12,y-.531,r],[12,y+.41,r+3.461],0xffbc53);
 };
 S.reset();
 for(const [i,lo,hi,m,n] of [[0,h+.831,h+9.47,10.091,8.217],[1,h+10.23,top-.73,7.463,5.275]]){
    spar(lo,m+.716);spar(hi,n+.771);pennon(hi,n+.269);
    const width=t=>lerp(m,n,t),height=t=>lerp(lo,hi,t);
    const sheet=(t,k)=>{
       const belly=3.918*Math.sin(t*Math.PI)*(.58+.42*(1-Math.abs(k)))+.011;
       const rib=.226*Math.sin(t*Math.PI*12);
       return [11.76-belly-rib,height(t)+.481*k*k-.47,k*width(t)];
    };
    const N=high?20:10;
    for(let a=0;a<12;a++)for(let j=0;j<N;j++){
       const t=a/12,z=t+1/12,k=2*j/N-1,l=k+2/N;
       const dye=(j===0||j===N-1||a===0||a===11)?0xfa931f:((j+a*3+i)%5<2?0xb52520:0xcf2f20);
       S.gilt(.18).stock('cloth').wash(.924).quad(sheet(t,k),sheet(z,k),sheet(z,l),sheet(t,l),dye);
    }
    for(let j=1;j<6;j++){
       const t=j/6;
       S.stock().gilt(.431).line([-1,0,1].map(k=>{
          const p=sheet(t,k);p[0]-=.027;return p;
       }),.057,0x522637,4);
    }
    S.stock().wash(1).gilt(.833);
    for(const d of [-1,1]){
       S.rod([12.511,hi,d*(n+.613)],[12.511,lo,d*(m+.533)],.052,.064,crewOld,5,false);
       S.line(Array.from({length:7},(_,j)=>{const p=sheet(j/6,d);p[0]-=.127;return p;}),.086,crewGold,4);
    }
    const middle=sheet(.5,0);
    S.at(middle[0]-.12,middle[1],0,-Math.PI/2);
    S.gilt(.92).badge(0,0,0,1.837,2.524,.154,crewFoil,crewGold).badge(0,.13,.2,.934,1.516,.11,0xcc3928);
    S.reset();
 }
 const tip=top+1;
 S.gilt(.47).rod([12.4,top-.69,0],[12.4,tip,0],.272,.14,crewGold,7);
 for(const d of [-1,1]){
    S.line([[12.38,top-.22,0],[9.83,h+8.36,d*6.581],[8.264,h-.44,d*9.643]],[.074,.097,.117],crewMidnight,5);
    S.rod([8.264,0,d*9.643],[8.264,h+.31,d*9.643],.191,.134,crewBronze,5);
 }
 S.stock("cloth").gilt(.076).tri([12.12,top-.333,0],[12.431,tip,-.137],[11.842,tip+.747,-7.482],crewPleatRed);
 return S.reset();
}
function crewPleatBlossom(S,b,high){
 const h=b.mast.y-CREW_PLEAT.y-.367;
 const pal=[0x6e2353,0xbf3468,0xf37a9d,0xffeadb],accent=[0x593075,0x8b4a88,0xff9fae,0xffceca];
 const count=high?13:9;
 S.reset();
 for(let i=0;i<count;i++){
    const a=i*2.399,r=i?4.477+hash2(i,23)*5.181:0;
    const x=12.44+r*Math.cos(a)+.144,z=r*Math.sin(a)*1.17;
    const y=h+(i===0?5.877:i%3*1.87+1.092)-r*.147;
    const root=[12.44,h-3.444,0],joint=[lerp(root[0],x,.782),y-3.264,z*.783];
    S.stock('wood').line([root,joint,[x,y,z]],[.718,.41,.19],0x673347,7);
    for(let j=0;j<(high?4:2);j++){
       const u=i*1.632+j*2.329;
       const radius=j?1.748:3.641;
       const px=x+(j?Math.sin(u)*3.62:0),pz=z+(j?Math.cos(u)*3.443:0);
       const py=y+(j?Math.sin(u*.79)*1.736:0);
       if(j)S.stock('wood').rod(joint,[px,py,pz],.314,.087,0x674343,5,false);
       crewTreeCrown(S.stock('leaf'),px,py,pz,radius,radius*.593,j%2?accent:pal,j+i*322,3);
    }
    if(!i)continue;
    const end=[x,y-3.82-(i%4)*.719,z];
    S.stock('wood').rod([x,y,z],end,.043,.033,crewGold,4,false);
    crewPleatLantern(S,x,end[1],z,.594,i%2?0xffb9a7:0xff6431,high);
 }
 return S.reset();
}
function crewPleatOrrery(S,b,high){
 const r=8.21;
 S.reset();
 for(const [j,w,col] of [[0,r,crewGold],[1,r*.934,0xe99139],[2,r*.777,crewFoil]]){
    const n=j===0?[1,0,0]:j===1?[.56,.543,1]:[.64,-.356,-.872];
    S.gilt(.93).hoop([0,0,0],n,w,.174,col,high?48:28,5);
    if(!j)S.gilt(.44).hoop([0,0,0],n,w-.498,.281,crewPleatDeep,high?48:28,5);
 }
 for(let i=0;i<36;i++){
    const a=i*TAU/36;
    S.at(0,0,0,0,a);
    S.gilt(.941).box(-.258,7.79,0,.228,i%3?.454:1.33,.142,crewGold);
    if(!(i%3)){
       S.gilt(.58).box(0,8.39,0,.517,.32,.437,crewOld);
       S.gilt(1.171).lathe([[8.433,.48],[9,.64],[9.731,0]],5,crewGold);
    }
 }
 S.reset().gilt(2.771).jewel(0,0,0,2.782,2.782,2.782,0xff9f3a,12,8);
 S.gilt(.231).hoop([0,0,0],[1,0,0],3.729,.183,crewPleatDeep,24,6);
 S.gilt(.647).rod([0,0,0],[0,5.16,1.15],.173,.127,crewOld,5);
 S.gilt(.409).jewel(0,5.16,1.15,1.1,1.1,1.1,0x4797ab,9,6);
 S.hoop([0,5.16,1.15],[.41,1,.17],1.619,.089,crewFoil,22,4);
 return S.reset();
}
