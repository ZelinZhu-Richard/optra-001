/* The local X axis points out to sea. A front door faces back down
   the page to the harbour. All terrace corners come from the field. */
function crewPleatShape(b,v){
 return v.poly.map(([x,z])=>[b.dx*x+b.dz*z,b.dx*z-b.dz*x]);
}
function crewPleatHouse(S,b,block,high,major){
 const {skin,r,s,y}=block,ink=b.ink,dark=crewPleatDeep;
 const shape=crewPleatShape(b,skin);
 S.reset().at(r,y,s);
 const sand=[0xffddb0,0xffd897,0xffebdd,0xffd89d][b.i];
 const wall=major?sand:crewPaint(sand,.923);
 crewPleatPlinth(S,shape,y,wall,major?b.cloth:crewPleatStone,ink);
 S.at(r,y,s);
 crewPleatRibbon(S.stock('wood'),shape,.021,-.377,-.049,dark);
 const half=Math.max(...shape.map(v=>v[0])),span=Math.max(...shape.map(v=>v[1]));
 const stops=major?Math.max(2,Math.round(y/3.631)):1;
 for(let j=0;j<stops;j++){
    const h=y/stops,h0=j*h;
    S.reset().at(r,h0,s);
    const points=k=>shape.map(([x,z])=>[x*1.039,k,z*1.039]);
    crewBand(S.stock('wood'),points(.089),points(.326),dark);
    crewBand(S.gilt(.462),points(.326),points(.404),crewOld);
    for(let u=0;u<4;u++){
       const len=u%2?span:half,wid=u%2?half:span,size=major?1.593:u%2?1.222:1.116;
       const count=major||u%2?3:1;
       const window=(wid-(major?1.698:.819))*2/count;
       const dx=-Math.round(Math.cos(u*Math.PI*.5)),dz=Math.round(Math.sin(u*Math.PI*.5));
       for(let l=0;l<count;l++){
          const across=(l-(count-1)*.5)*window;
          const X=r+dx*(len+.022)-dz*across,Z=s+dz*(len+.022)+dx*across;
          const door=!j&&!u&&l===(count-1)*.5;
          S.at(X,h0+(door?1.276:Math.min(h*.486,1.651)),Z,u*Math.PI*.5+Math.PI*.5);
          const height=door?2.359:Math.min(1.371,h*.415),y0=-height*.5,y1=height*.5,w=size*.5;
          S.stock('wood').gilt(0).box(0,0,0,size+.189,height+.185,.151,dark);
          if(door){
             for(const d of [-1,1]){
                S.box(w*.484*d,0,-.081,w*.923,height-.051,.09,ink);
                S.gilt(1).badge(w*.154*d,0,-.188,.079,.13,-.031,crewFoil);
             }
          }else{
             const lit=.743+hash2(u*116+j,l+r)*.831;
             S.stock('glass').gilt(1+lit).quad([-w,y0,-.082],[-w,y1,-.082],[w,y1,-.082],[w,y0,-.082],crewGold);
             if(high){
                S.stock('wood').gilt(.266).box(0,0,-.112,.067,height,.072,dark);
                S.box(0,.097,-.113,size,.092,.069,dark);
                S.box(0,y0-.051,-.17,size+.261,.131,.306,ink);
             }
          }
          if((high||door)&&j<stops-1){
             S.stock('tiles').gilt(.163).box(0,y1+.186,-.34,size+.45,.141,.989,ink);
             S.gilt(.492).box(0,y1+.219,-.86,size+.52,.106,.127,crewGold);
          }
       }
    }
 }
 for(const [dx,dz] of shape){
    S.reset().stock('wood').rod([r+dx,.086,s+dz],[r+dx,y-.3,s+dz],.161,.127,dark,5,false);
 }
 S.reset();
}
function crewPleatFlower(S,x,y,z,rad,i,high){
 const dyes=[[0x175561,0x388859,0x70a965,0xb6d77f],[0x882833,0xd33b30,0xff6741,0xffbf58],
   [0x9b3366,0xdb5280,0xff8fa5,0xffebca],[0x834a29,0xcb711d,0xf1ab32,0xffff85]][i];
 S.reset().stock('wood');
 const h=y+rad*1.791;
 S.line([[x,y,z],[x-.241,h-rad,z+.189],[x+.341,h,z]], [.226,.172,.086],0x553541,6);
 for(let k=0;k<(high?6:3);k++){
    const a=k*2.4,d=k===0?0:rad*.618,scale=rad*(k===0?.982:.596);
    const u=x+Math.sin(a)*d,w=z+Math.cos(a)*d,v=h+rad*(k===0?.296:-.26+k*.073);
    if(k)S.stock('wood').rod([x-.151,h-rad,z+.189],[u,v,w],.129,.063,0x624343,5,false);
    crewTreeCrown(S.stock('leaf'),u,v,w,scale,scale*.681,dyes,k+i*62,3);
 }
 S.reset();
}
function crewPleatSquare(S,b,high){
 const ink=b.ink,front=crewPleatShape(b,b.base);
 crewPleatPlinth(S,front,8.2,0x3b5d66,b.i===2?0xeedbe0:crewPleatStone,ink);
 S.at(-4.97,0,0);
 S.gilt(.1).ring(32,6.218,.018,5.924,.018,ink);
 S.gilt(.681).ring(32,6.378,.019,6.22,.019,crewGold);
 S.gilt(0).ring(32,4.31,.024,4.114,.024,ink);
 S.gilt(.229).disc(32,2.656,.028,ink);
 crewPleatSeal(S,0,.039,0,2.167,crewMidnight,.737);
 for(const block of b.blocks.slice(1)){
    if(block.skin.kind==='house'){
       crewPleatHouse(S,b,block,high,block.skin===b.tower);
       crewPleatEaves(S,b,block,high);
    }
    else if(block.skin.kind==='quay'){
       S.at(block.r,block.y,block.s);
       crewPleatPlinth(S,crewPleatShape(b,block.skin),block.y,ink,b.cloth,ink);
    }
 }
 for(const d of [-1,1]){
    const X=-11.637,Z=d*10.933;
    S.reset().stock('wood').rod([X,0,Z],[X,7.721,Z],.154,.103,crewPleatDeep,6);
    S.gilt(.83).rod([X,7.621,Z],[X,8.17,Z],.234,.031,crewGold,6);
    crewPleatString(S,[X,7.467,Z],[3.226,9.437,Z],1.973,8,ink,high);
    crewPleatFlower(S,-4.906,1.621,d*11.681,b.i===2?3.101:1.833,b.i,high);
    if(high){
       crewPleatFlower(S,11.41,0,d*10.369,2.891,b.i,true);
       crewPleatFlower(S,-13.91,0,d*11.717,1.193,b.i,true);
    }
 }
 crewPleatWorkshop(S,b,high);
 crewPleatSpire(S,b,b.tower.y-CREW_PLEAT.y+b.tower.roof.rise);
 if(b.i===1)crewPleatRigging(S,b,high);
 if(b.i===2)crewPleatBlossom(S,b,high);
 if(b.i===3){
    const y=b.mast.y-CREW_PLEAT.y;
    S.reset().gilt(.582).rod([6.04,y,0],[12.47,y,0],.29,.433,crewGold,7);
    S.at(12.44,y,0).lathe([[-7.1,2.029],[-6.773,3.16],[-4.531,2.92],[-3.61,1.661]],9,0x224662);S.reset();
 }
 if(!b.i)crewPleatString(S,[-11.637,7.313,10.933],[-11.637,7.313,-10.933],1.921,12,ink,high);
 return S.reset();
}
