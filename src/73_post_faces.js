/* Workers of Quire. Their five trades and the clerk share the same
   sleeves, eyelines, hands and walking skeleton. Colours follow the old
   paper figures at their letter boxes. Hats and tools have real backs. */
const postDyes=[
 // skin, shading, cheeks, lip, brow, hair, shadow, thread, iris, coat
 [0xc67a53,0x934331,0xc35d34,0x672130,0x67403a,0xffe8ba,0x917054,0xfff7c9,
    [0x291322,0x456541,0xeac46a],0x416947,0x192e3a,0x244735,0x83a944,0xffeead],
 [0xffb16f,0xce6646,0xf57345,0xa92c1f,0x65253d,0x803329,0x381e33,0xf29b43,
    [0x35123a,0xab2d22,0xffbb34],0xd33319,0x431733,0x882438,0xfd7316,0xffdb57],
 [0x985034,0x4f1e25,0xd76739,0x591728,0x281632,0x221734,0x100f28,0x696089,
    [0x120e2a,0x0a646a,0x8ed578],0x1d6194,0x191a47,0x1c3c73,0x219fbd,0x79e2c1],
 [0xffca98,0xd47052,0xf48e66,0xa63336,0x3c1726,0x37213a,0x1b1533,0xaf6959,
    [0x180f32,0x7a3666,0xff9c50],0x6d3781,0x231744,0x472561,0xc15a9b,0xfc8231],
 [0xd78a58,0x8b3f30,0xcf5624,0x6a3026,0x733c24,0xe8d5aa,0x9e7153,0xfff2cc,
    [0x191431,0x236181,0x87cdd1],0xb45718,0x4c2731,0x763527,0xf59b28,0xffd870]
];
function postCut(k){
 if(k===5)return {id:'post-5',p:wickUniform,palm:(s,d)=>postPalm(s,wickUniform,d)};
 const [skin,shade,red,lip,brow,hair,shadeHair,gloss,eyes,base,dark,deep,lite,trim]=postDyes[k];
 const p={skin,shade,red,lip,brow,hair,shadeHair,gloss,eyes,base,dark,deep,lite,trim,lace:0xffeccf};
 return {id:'post-'+k,p,face:[3,0,2,1,3][k],head:[1.11,1.251,1.168,1.095,1.129][k],
    palm:(s,d)=>postPalm(s,p,d),cap:s=>postHat(s,p,k),hair:s=>postHair(s,p,k),coat:s=>postClothes(s,p,k),bob:s=>postTrade(s,p,k)};
}
function postHair(s,p,k){
 const grey=k===0||k===4;
 s.reset().satin(.68);
 s.jewel(0,.042,.083,.197,.179,.157,p.shadeHair,14,7);
 if(k===2){
    for(let i=0;i<13;i++){
       const a=(i-6)*.317,x=Math.sin(a)*.181,z=Math.cos(a)*.169+.055;
       const h=.11*Math.cos(i*1.27);
       s.jewel(x,.02+h*.32,z,.076,.082,.087,i%3?p.hair:p.shadeHair,8,5);
       s.jewel(x*.97,-.084-h*.25,z,.072,.069,.074,p.hair,8,5);
       if(i%3===0)s.jewel(x*1.32,-.124,z,.015,.022,.019,p.trim,6,4);
    }
 }else{
    for(let j=0;j<=10;j++){
       const a=(j-5)*.354,x=Math.sin(a),z=Math.cos(a),h=(k===3?.297:.106)+Math.cos(a*3.12)*.034;
       const lock=(r,y)=>[r*x,y,.034+r*z];
       s.strip([lock(.142,.13),lock(.194,.047),lock(.196,-.053),lock(.159,-h-.068),lock(.181,-h-.081)],
          [.061,.066,.054,.026,0],[.032,.034,.041,.021,.002],[x,.121,z],p.hair,p.shadeHair,p.gloss);
    }
 }
 if(k===1||k===3){
    const w=k===1?.094:.107;
    for(const d of [-1,1]){
       const x=(k===1?.194:.065)*d,y=k===1?.086:.123,z=k===1?.107:.238;
       s.jewel(x,y,z,w,w*1.104,w,p.hair,10,6);
       s.gilt(.652).hoop([x,y,z],[d,.02,.71],w,.011,crewOld,14,4);
       s.gilt(0);
    }
 }
 // Combed fringe. Keep a sliver of forehead between fringe and brows.
 for(let j=0;j<8;j++){
    const f=(j-3.5)/3.5,x=.167*f,z=-.167+.108*f*f;
    const y=grey?.08:.058+.027*Math.cos(j*1.641);
    s.strip([[x*.63,.176,z*.464],[x*.83,.132,z*.811],[x,.095,z],[x+.026,y,z-.004],[x+.049,y-.012,z+.023]],
       [.033,.052,.037,.014,.001],[.036,.046,.031,.012,.001],[f*.5,.22,-1],p.hair,p.shadeHair,j%3?null:p.gloss);
 }
 for(const d of [-1,1]){
    const h=k===3?.247:grey?.113:.089;
    s.strip([[d*.124,.114,-.093],[d*.16,.03,-.081],[d*.173,-h*.46,-.057],[d*.158,-h,-.083]],
       [.051,.039,.022,0],[.041,.024,.02,.001],[d,.062,-.59],p.hair,p.shadeHair,p.gloss);
    if(grey){
       s.at(d*.118,-.061,-.112,-d*.63).line([[0,0,0],[.024*d,-.005,.003]],.002,p.shade,4);
       s.reset();
    }
    if(k===4){
       const point=(x,y,z)=>[x*d,y,z];
       s.strip([point(.003,-.104,-.176),point(.043,-.112,-.177),point(.091,-.118,-.14),
          point(.141,-.107,-.11),point(.157,-.071,-.129),point(.138,-.064,-.116)],
          [.018,.035,.034,.019,.011,.001],[.02,.027,.033,.011,.006,.001],
          [d*.39,0,-1],p.hair,p.shadeHair,p.gloss);
    }
 }
 if(k===0){
    s.jewel(0,-.163,-.083,.094,.047,.063,p.shadeHair,10,6);
    for(const d of [-1,0,1])s.strip([[.051*d,-.143,-.119],[.061*d,-.18,-.106],
       [.047*d,-.208,-.097],[.023*d,-.24,-.121]],[.031,.045,.029,0],[.012,.028,.024,0],
       [d*.25,0,-1],p.hair,p.shadeHair,p.gloss);
 }
}

/* Open these fingers for the greeting. The wrist, not the middle of
   the palm, is the end of the two-bone reach. Local +Y points to the tip. */
function postPalm(s,p,d){
 s.satin(.45).jewel(0,.029,0,.05,.058,.033,p.dark,9,6);
 s.at(0,.033,-.028);
 s.gilt(.394).badge(0,0,0,.019,.027,-.005,p.trim,crewGold);s.reset();
 for(let i=0;i<4;i++){
    const x=(i-1.5)*.02*d,h=[.122,.137,.131,.113][i];
    const a=[x,.047,-.006],b=[x*1.12,.088,-.009],c=[x*1.31,h,-.021];
    s.rod(a,b,.016,.012,p.dark,6);
    s.rod(b,c,.012,.009,p.skin,6);
    s.jewel(...c,.009,.009,.01,p.skin,6,4);
 }
 s.rod([-.023*d,.021,.003],[-.061*d,.053,-.017],.023,.016,p.dark,7);
 s.rod([-.061*d,.053,-.017],[-.077*d,.071,-.027],.016,.012,p.skin,7);
 s.jewel(-.077*d,.071,-.027,.011,.011,.011,p.skin,6,4);
}
