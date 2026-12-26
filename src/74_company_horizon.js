/* Tideworks. Houses built onto the broken piers of a great aqueduct.
   Reliefs are solid paper. All distant colours share the city's mist. */
const crewLime=0xffd4a4,crewRose=0xc94f3b,crewSlate=0x245468,crewTeal=0x18747a,crewOcean=0x112e4a;
function crewAqueduct(S,h,w,z,th){
 const s=w*.5,R=s-.973,mid=h-.916-R;
 for(const d of [-1,1]){
    S.box((s-.447)*d,h*.5,z,.953,h+1.57,th,crewSlate,crewLime);
    S.box((s-.447)*d,mid,z,1.176,.421,th+.471,crewLime,crewOld);
    S.box((s-.447)*d,1.3,z,1.254,3.693,th+.446,crewOcean,crewTeal);
    for(let j=0;j<5;j++){
       const pt=(k,q)=>([d*Math.cos(Math.PI*k*.1)*R,mid+Math.sin(Math.PI*k*.1)*R,z+q*th*.5]);
       const a=pt(j,1),b=pt(j+1,1),c=pt(j+1,-1),e=pt(j,-1);
       const top=v=>[v[0],h,v[2]];
       S.quad(a,b,top(b),top(a),j%2?crewSlate:0x39707e);
       S.quad(e,c,top(c),top(e),j%2?crewSlate:0x39707e);
       S.quad(a,b,c,e,crewOcean);
       S.rod(a,b,.163,.164,crewLime,5,false).rod(e,c,.169,.17,crewLime,5,false);
    }
 }
 S.box(0,h+.154,z,w,.537,th+.53,crewLime,crewRose);
 S.box(0,h+.571,z-th*.411,w,.287,.283,crewOcean,crewTeal);
 S.box(0,h+.571,z+th*.411,w,.287,.283,crewOcean,crewTeal);
}
function crewSpire(S,h,w,n,seed=0,detail=true){
 const c=[crewLime,0xd37b58,0xdfb986,0xae5845,0xf6b077][seed%5];
 const roof=seed%2?crewTeal:crewRose,f=seed%2?crewSlate:0x842f31;
 S.lathe([[-3,w*1.36,w*1.28,0,0,crewOcean],[h*.396,w*1.072,w*1.137,0,0,crewSlate],
    [h-.881,w*1.029,w,0,0,crewLime],[h-.49,w*1.072,w*1.071,0,0,crewTeal],[h,w,w]
 ],8,crewSlate,.393);
 let base=h;
 for(let j=0;j<n;j++){
    const r=w*(1-.146*j);
    S.lathe([[base,r*1.233,r*1.22,0,0,crewLime],[base+.15*r,r*1.208,r*1.22,0,0,crewOcean],
       [base+.318*r,r,r,0,0,c],[base+1.24*r,r,r,0,0,f],[base+1.29*r,r*1.33,r*1.33,0,0,roof],
       [base+1.378*r,r*1.283,r*1.283,0,0,roof],[base+1.773*r,r*.849,r*.849,0,0,f],
       [base+1.986*r,r*.811,r*.808]],8,c,.393);
    if(detail)for(let k=0;k<8;k++){
       const a=k*TAU/8,q=Math.sin(a),v=Math.cos(a),x=q*r*.931,z=v*r*.931;
       const t=[x,base+.721*r,z];
       S.rod([x,base+.346*r,z],[x,base+1.159*r,z],r*.16,r*.121,crewSlate,4);
       S.gilt(1.281).rod([x*1.076,base+.476*r,z*1.076],[x*1.076,base+1.044*r,z*1.076],r*.09,r*.089,crewLime,4).gilt(0);
       S.plate([x*.834,base+1.604*r,z*.834],[x*1.669,base+1.694*r,z*1.669],
          [x*1.267,base+1.29*r,z*1.267],.104*r,roof,crewOld);
    }
    base+=r*1.88;
 }
 S.lathe([[base-.111,w*.671,w*.671,0,0,roof],[base+w*.691,w*.323,w*.331,0,0,crewOld],
   [base+w*1.063,w*.203,w*.199],[base+w*1.836,0]],8,crewOld);
 crewFinial(S,0,base+1.211*w,0,.76*w);
 if(detail){
    for(const d of [-1,1]){
       S.rod([.59*w*d,base,0],[.59*w*d,base+1.329*w,0],.037*w,.01*w,crewGold,5);
       S.plate([.59*w*d,base+1.289*w,0],[.59*w*d,base+.728*w,0],[w*(.59*d+.758),base+.993*w,.314*w],
          .014*w,crewWine,crewRed);
    }
 }
}
function crewKarst(S,x,y,z,rad,h,seed){
 const w=rad,r=h%2<1?-.54:.476,v=rad*.891;
 S.at(x,y,z,seed*4);
 S.lathe([[-7,w*1.429,v*1.42,0,0,crewOcean],[h*.28,w*1.14,v*1.06,r,0,0x224c5e],[h*.727,w*.913,v*.981,r,1,crewSlate],
    [h*.861,w*.92,v*.917,r*2,1,0x579592],[h-.913,w*.756,v*.892,r*2,1,0x06867b],
    [h+.31,w*.731,v*.83,r*2,1,0x65a577],[h+1.472,w*.616,v*.689,r*3,1]],11,0x94ac60,0,.162);
 for(let j=0;j<9;j++){
    const t=j*2.362,s=.56+hash2(seed,j)*1.3;
    const dx=Math.sin(t)*rad*.596,dz=Math.cos(t)*v*.59;
    S.rod([dx,h+.26,dz],[dx+.33,h+4.293*s,dz],1.042*s,0,j%3?0x166b65:0x165862,6);
 }
 return S;
}
function crewFarTown(v,seed=8971,offset=0){
 const s=new CrewClay(),g=rng(seed);
 // Three runs at different heights, with open water between them.
 for(const [side,dist,h,n] of [[.02,52,14,8],[1.741,66,22,9],[3.547,46,10,7],[4.817,82,29,10]]){
    const a=side+offset,c=Math.cos(a),b=Math.sin(a),w=13.312;
    const cut=side<1?Math.floor(n/2):g()<.5?1:4;
    for(let j=0;j<n;j++){
       const x=(j-n*.5+.5)*w;
       if(j!==cut){
          s.at(x*c-dist*b,-4,-dist*c-b*x,a);crewAqueduct(s,h,w,0,3.713);
       }
       if(j%2===1||j===cut){
          const t=x-w*.489;
          s.at(t*c-dist*b,-4,-dist*c-b*t,a);
          crewSpire(s,h-.138,2.051+g()*1.693,j===cut?3:1+Math.floor(g()*2),j,dist<59);
       }
    }
 }
 for(let j=0;j<39;j++){
    const a=g()*TAU,d=g()*87+71,x=Math.sin(a)*d,z=Math.cos(a)*d,r=3.61+g()*12.68;
    const h=5+Math.pow(g(),1.33)*41;
    crewKarst(s,x,-3,z,r,h,j);
    if(g()>.28){
       s.at(x,h-3.293,z,a);crewSpire(s,2.17,1.91+g()*1.881,1+Math.floor(g()*3),j,false);
    }
 }
 crewStack(v,s,{shadows:false});
}
function crewClockBell(v,x,y,z,size){
 const S=new CrewClay();
 S.lathe([[-3.58,3.26,3.26,0,0,crewOld],[-3.294,3.43,3.43,0,0,crewGold],
    [-3.166,3.466,3.467,0,0,crewTeal],[-2.337,2.832,2.831,0,0,crewOcean],[-2.12,2.818,2.816,0,0,crewGold],
    [-1.94,2.779,2.78,0,0,crewTeal],[.078,2.342,2.342,0,0,crewLime],[.19,2.34,2.34,0,0,crewSlate],
    [.539,2.338,2.338,0,0,crewOld],[.619,2.341,2.342,0,0,crewTeal],[1.906,1.892,1.892,0,0,crewGold],
    [2.49,.891,.89,0,0,crewOld],[2.878,.746,.743]],24,crewSlate);
 S.jewel(0,-3.916,0,.949,.971,.931,crewGold,12,5);
 S.hoop([0,3.799,0],[0,0,1],1.17,.273,crewGold,16,6);
 for(const u of [-1,1]){
    S.line([[u*.758,4.195,0],[5.162*u,6.296,-.357],[12.763*u,10.833,-2.919]],
       [.17,.143,.186],crewOld,6);
 }
 for(let j=0;j<12;j++){
    const a=j*TAU/12;
    S.at(2.61*Math.sin(a),-.971,2.61*Math.cos(a),a,.18).gilt(1.826)
       .badge(0,0,0,.277,.771,.196,0xffe58e,crewOld);
 }
 const obj=crewStack(v,S,{shadows:false});obj.scale.setScalar(size);
 obj.position.set(x,y,z);v.bell=obj;
}
