/* Four independent paper patterns. The first two creases on each
   side match Sen's fold, so all eight grips still use tensioned stays.
   Feathers, pincers, stamens and escapements have separate pivots. */
function crewGliderRig(i,wing=0){
 const m=CREW_GLIDERS[wing];
 const w=wing?crewTailor('wing-'+wing,g=>crewGliderPattern(g,wing),m.ink)
    :crewTailor('sail-'+i,g=>crewSailPattern(g,i),CREW_CAST[i].color);
 w.i=i;w.wing=wing;return w;
}
function crewSailRigging(g,d,edge){
 for(const n of ['tack','stay'])g.joint('root',n+d,0,0,0,S=>{
    S.rod([0,0,0],[0,-1,0],n==='stay'?.009:.014,.009,n==='stay'?crewGold:edge,5);
 });
 g.joint('root','strap'+d,0,0,0,S=>{
    S.rod([0,0,0],[0,-1,0],.023,.018,crewBronze,6);
 });
}
function crewGliderPattern(g,i){
 const ink=CREW_GLIDERS[i].ink,base=[0,0x104b65,0x7a1331,0x314193,0x262057][i],
    mid=[0,0x049994,0xd63021,0xd2538e,0x603caa][i],bright=[0,0x30e5bb,0xff7416,0xffc2d9,0x947bfa][i];
 const p={ink,base,mid,bright};
 g.joint(null,'root');
 g.joint('root','kite',0,0,0,S=>{
    const keel=[[0,.039,-1.277],[0,.062,-.773],[0,.122,-.037],[0,.056,.731],[0,.127,1.276]];
    S.strip(keel,[0,.092,.183,.096,0],[0,.131,.173,.082,0],[0,1,0],base,mid,mid);
    S.line(keel,[0,.129,.044,.063,0],crewGold,6);
    S.gilt(1.266).hoop([0,.279,-.123],[0,1,0],.202,.024,crewGold,12,5);
    S.gilt(1.87).jewel(0,.288,-.123,.124,.096,.184,ink,8,4);
    S.rod([0,.281,.052],[0,.163,1.023],.033,0,crewFoil,5);
    S.rod([0,.288,-.285],[0,.112,-1.113],.027,0,crewFoil,5);
    S.gilt(0).jewel(0,-.023,.16,.128,.11,.171,crewOld,7,4);
    if(i===1){
       S.strip([[0,.1,-.392],[0,.136,-.794],[0,.13,-1.033],[0,.033,-1.378]],
          [.085,.19,.092,0],[.073,.181,.113,0],[0,1,0],[mid,crewShine,crewGold],base);
       for(const d of [-1,1])S.jewel(.117*d,.252,-.817,.044,.04,.066,base,7,4);
    }
    for(const d of [-1,1]){
       if(i===4||i===2){
          const tip=[d*(i===2?.319:.73),.339,i===2?-1.221:-1.588];
          S.line([[0,.228,-.514],[d*.188,.301,-1.064],tip],[.032,.023,.009],crewGold,6);
          S.gilt(1.5).jewel(...tip,.048,.064,.084,ink,7,4).gilt(0);
       }
       if(i===3){
          for(let k=0;k<4;k++){
             const a=(k+.5)*Math.PI/4;
             S.strip([[0,.228,-.11],[d*.231*Math.sin(a),.328,.231*Math.cos(a)-.11],
                [d*.371*Math.sin(a),.488,.371*Math.cos(a)-.11]],[.051,.127,0],[.013,.036,0],[0,1,0],
                crewFoil,bright,crewPaper);
          }
       }
    }
 });
 for(const d of [-1,1]){
    const name='fan'+d,tip='flap'+d;
    const v=(x,y,z)=>[d*x,y,z];
    g.joint('kite',name,0,0,0,S=>{
       const fore=v(0,.002,-.995),aft=v(0,.015,.966),midpoint=v(.148,.127,.09);
       const bow=v(1.119,0,-.455),tail=v(1.119,0,.802);
       const p=v(.574,0,-.62),stay=v(.946,0,.822);
       const nodes=[fore,p,bow,tail,stay,aft,fore];
       for(let n=0;n<6;n++){
          const a=nodes[n],b=nodes[n+1],color=[bright,mid,base,mid,bright,base][n];
          const l=crewLerp3(midpoint,a,.866),r=crewLerp3(midpoint,b,.866);
          S.tri(midpoint,l,r,color);
          S.quad(l,r,b,a,n%2===0?base:crewGold);
       }
       S.line(nodes.slice(0,3),.033,crewGold,5).line(nodes.slice(3),.022,base,5);
       S.rod(bow,tail,.033,.021,crewOld,5);
       for(const k of [p,stay])S.jewel(...k,.043,.049,.051,crewGold,7,4);
       if(i===1||i===3){
          for(let k=0;k<3;k++){
             const start=v(.121+k*.32,.046,.217),end=v(.174+k*.445,.126-.039*k,1.588-k*.142);
             const c=crewLerp3(start,end,.674);
             S.strip([start,c,end],[.053,.251,0],[.031,.102,0],[0,1,0],bright,mid,
                k%2?crewGold:crewShine);
             S.rod(start,end,.027,.003,crewGold,5);
          }
       }
       if(i===4)crewMothDial(S,v(.654,.136,.161),.427,base,bright);
       if(i===2){
          const vtx=v(.833,.189,.74);
          for(let n=0;n<3;n++){
             const x=.285+n*.263,root=v(x,.187-.032*n,-.48);
             const knee=v(x+.109,.178,.248),prong=v(x+.17,.082,.941+.081*n);
             S.strip([root,knee,prong],[.007,.232,0],[.039,.132,0],[0,1,0],
                n===1?crewPaper:bright,base,mid);
             S.rod(root,knee,.01,.029,crewGold,5);
          }
          S.hoop(vtx,[0,1,0],.131,.022,crewGold,12,4);
          S.jewel(...vtx,.123,.09,.121,ink,7,4);
       }
    });
    g.joint(name,tip,d*1.119,0,0,S=>{
       const bow=v(0,0,-.455),tail=v(0,0,.802),center=v(.373,.119,.148);
       const peak=v(.696,.122,-.493),back=v(.57,0,.656);
       S.tri(bow,tail,center,base).tri(bow,center,peak,bright).tri(tail,center,back,mid);
       S.tri(center,peak,back,base);
       S.line([bow,peak],[.027,.012],crewGold,5);
       S.rod(tail,back,.021,.012,crewGold,5);
       if(i===1)crewPetrelWing(S,v,p);
       if(i===2)crewClawWing(S,v,p);
       if(i===3)crewLilyWing(S,v,p);
       if(i===4)crewMothWing(S,v,p);
    });
    if(i===1)g.joint(name,'pin'+d,d*.656,.191,.108,S=>crewWindmill(S,p));
    if(i===2)g.joint(tip,'pin'+d,d*.243,.112,.32,S=>crewPincer(S,v,p));
    if(i===3)g.joint(tip,'pin'+d,d*.182,.023,.431,S=>crewDew(S,v,p));
    if(i===4)g.joint(name,'pin'+d,d*.654,.207,.161,S=>crewMothHands(S,v,p));
    crewSailRigging(g,d,base);
 }
}
function crewGliderPose(w,a,t,bank){
 const {j,wing}=w;
 const spread=ss(8,30,a.sail);
 for(const d of [-1,1]){
    const pin=j['pin'+d];
    if(wing===1){
       pin.rotation.y=d*t*(CALM?0:6.431);
       j['flap'+d].rotation.z+=d*spread*.106*Math.sin(4.898*t-.46);
    }
    if(wing===2)pin.rotation.y=d*(lerp(.421,.006,spread)+
       spread*(.143*Math.sin(t*5.77)+clamp(-bank*d,-.174,.265)));
    if(wing===3){
       pin.rotation.z=d*lerp(-1.24,.158*Math.sin(4.43*t)+.034,spread);
       pin.rotation.y=d*(.117*Math.cos(t*3.277)+.067)*spread;
    }
    if(wing===4){
       pin.rotation.y=d*(Math.floor(t*4)+ss(.78,1,t*4%1))*TAU/48;
       j['flap'+d].rotation.z+=d*spread*.168*Math.sin(6.736*t);
    }
 }
}
