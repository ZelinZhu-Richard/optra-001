/* The rain sword. Forty-eight seams meet at the ferrule. Each
   alternate seam folds *in* as the slider drops. The other twenty
   four are the ribs. No change of mesh between sword and umbrella. */
const CREW_IRO_SHAFT=1.481;
const CREW_IRO_RIB=1.312;
const CREW_IRO_RAYS=48;
const CREW_IRO_DYE={
 skin:0xffbf91,shade:0xbb6259,red:0xff8472,lip:0xb63532,brow:0x44274a,
 hair:0xfff3dc,gloss:0xfffff6,shadeHair:0x86b8d9,mid:0xc7d9ee,
 eyes:[0x501431,0xde431d,0xffcf29],night:0x161635,sea:0x112955,
 teal:0x076480,pool:0x2adecc,sky:0x96fbeb,
 ink:0x210f2c,trim:0xe4473a,deep:0x9a1441,scarlet:0xef2a1b,honey:0xff9641,wine:0x741835
};
function crewIroHandle(S){
 const C=CREW_IRO_DYE;
 S.gilt(.266).lathe([[-.362,.016],[-.26,.046],[-.215,.036],[-.189,.054],
   [-.166,.031],[.156,.031],[.177,.067],[.209,.051],[.231,.029],[CREW_IRO_SHAFT,.024]],10,
   (i,j)=>j===1||j===3||j===7?crewGold:j===6?crewOld:j===5?C.wine:i%2?C.night:C.sea);
 for(let i=-4;i<=4;i++)S.gilt(.636).rod([-.031,i*.031,-.019],[.028,i*.031+.027,-.022],.003,.003,crewGold,4);
 S.hoop([0,-.321,0],[0,0,1],.084,.011,crewOld,12,4);
 S.badge(0,-.346,0,.039,.065,.033,C.pool,C.teal);
 S.badge(0,-.346,0,.039,.065,-.033,crewShine,C.pool);
}
function crewIroFerrule(S){
 const C=CREW_IRO_DYE;
 S.gilt(.867).lathe([[-.073,.079],[-.03,.092],[.016,.111],[.046,.079],
   [.059,.045],[.119,.027]],12,(i,j)=>j===2?C.scarlet:j===3?crewGold:C.sea);
 S.gilt(1.331).strip([[0,.055,0],[0,.169,0],[0,.327,0],[0,.586,0]],
    [.031,.081,.052,0],[.027,.038,.023,0],[0,0,-1],crewFoil,C.teal,C.sky);
 S.gilt(.783).rod([0,.094,-.022],[0,.37,-.021],.012,.003,crewGold,5);
}
function crewIroLeaf(S,i){
 const C=CREW_IRO_DYE,R=CREW_IRO_RIB,N=CREW_IRO_RAYS;
 const pt=(j,t,h=0)=>[Math.sin(TAU*j/N)*t*R,h,-Math.cos(TAU*j/N)*t*R];
 const angle=i%6,ri=i%2;
 const lace=i%8<4,bright=ri?0x98132c:0xd91d20;
 const stripe=ri?C.scarlet:0xff5a27;
 const dark=ri?C.wine:0x551329;
 const band=angle===0||angle===5;
 const outline=(t,j)=>t+(j%2?-.021:0);
 let u=0;
 const ring=(t,c,p=0)=>{
    const x=pt(i,u),y=pt(i+1,u),m=pt(i,t),n=pt(i+1,t);
    S.gilt(p).satin(.156);
    if(u===0)S.tri(x,n,m,c);
    else S.quad(x,y,n,m,c);
    u=t;
 };
 ring(.127,C.night);ring(.167,crewGold,.7);ring(.196,dark);
 ring(.226,band?crewFoil:C.honey,.309);
 ring(.258,ri?bright:stripe);ring(.271,crewOld,.656);
 ring(.674,bright);
 ring(.679,band?crewFoil:stripe,.481);
 // A row of fans with gilded tips. The long triangles alternate
 // their valley bone while they open.
 const a=pt(i,outline(.708,i)),b=pt(i+1,outline(.708,i+1));
 S.quad(pt(i,u),pt(i+1,u),b,a,dark);
 const r=pt(i,.867),v=pt(i+1,.867);
 if(ri){S.tri(a,r,b,lace?C.wine:stripe);S.tri(r,v,b,lace?crewPaper:bright);}
 else{S.tri(a,v,b,lace?bright:stripe);S.tri(a,r,v,lace?crewShine:dark);}
 u=.867;
 ring(.881,crewGold,.962);ring(.912,dark);ring(.927,crewFoil,.793);
 ring(.955,bright);ring(.978,band?C.sky:C.night,.376);ring(1,crewOld,.842);
}
function crewIroUmbrella(g,parent='haft'){
 g.joint(parent,'sunshade',0,CREW_IRO_SHAFT,0,crewIroFerrule);
 const C=CREW_IRO_DYE,R=CREW_IRO_RIB,N=CREW_IRO_RAYS;
 for(let i=0;i<N;i++){
    const angle=i*TAU/N,c=Math.cos(angle),s=Math.sin(angle);
    g.joint('sunshade','seam'+i,0,0,0,i%2?null:S=>{
       S.gilt(.347).rod([0,-.016,0],[R*s,-.011,-R*c],.013,.006,C.ink,5);
       S.gilt(.914).rod([0,.008,0],[R*s,.004,-R*c],.004,.003,crewGold,4);
       S.gilt(1.327).rod([s*R*.976,0,-c*R*.976],[s*R*1.061,0,-c*R*1.061],.017,0,crewFoil,5);
       if(!(i%6)){
          S.gilt(.521).rod([s*.397,.011,-c*.397],[s*.732,.009,-c*.732],.009,.011,crewOld,4);
          S.gilt(1.42).jewel(s*.733,.014,-c*.733,.026,.019,.026,C.sky,6,4);
       }
    });
 }
 for(let i=0;i<N;i++){
    const angle=(i+.5)*TAU/N,n=Math.cos(angle),s=Math.sin(angle);
    g.join('seam'+i,'seam'+(i+1)%N,S=>crewIroLeaf(S,i),(x,y,z)=>x*n+z*s>0);
 }
 const slider=g.joint(parent,'runner',0,0,0,S=>S.gilt(.878).lathe([[-.089,.034],[-.063,.053],[-.019,.062],[.022,.048]],10,crewOld));
 for(let i=0;i<12;i++)g.joint(slider,'stay'+i,0,0,0,S=>{
    S.gilt(.621).rod([0,0,0],[0,-.472,0],.009,.006,crewGold,5);
 });
}
function crewIroOpen(r,t,spin){
 const {j}=r,N=CREW_IRO_RAYS;
 const angle=TAU/N;
 const alpha=lerp(.143,1.284,sat(t));
 const cos=Math.cos(alpha),sin=Math.sin(alpha);
 const a=sin*Math.cos(angle);
 // Both halves of every gore must retain their cut angle. Solve
 // dot(rib, valley) = cos(pi/24) for the inner valley inclination.
 const beta=Math.atan2(a,cos)-Math.acos(clamp(Math.cos(angle)/Math.hypot(a,cos),-1,1));
 const crown=j.sunshade;
 crown.rotation.y=spin;
 const u=crewV();
 for(let i=0;i<N;i++){
    u.set(Math.cos(angle*i),0,Math.sin(angle*i));
    j['seam'+i].quaternion.setFromAxisAngle(u,(i%2?beta:alpha)-Math.PI*.5);
 }
 // The socket rides a real linkage. The two lengths are constant
 // so even at full extension the brass stay ends on its rib.
 const reach=.422*sin,along=Math.sqrt(.472*.472-reach*reach);
 j.runner.position.y=CREW_IRO_SHAFT-.422*cos-along;
 j.runner.rotation.y=spin;
 for(let i=0;i<12;i++){
    u.set(Math.sin(4*i*angle)*reach,along,-Math.cos(4*i*angle)*reach);
    j['stay'+i].quaternion.setFromUnitVectors(crewDown,u.normalize());
 }
}
