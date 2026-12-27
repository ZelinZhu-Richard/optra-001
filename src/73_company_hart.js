/* Aster is folded at full size, in metres. The same saddle, antler
   sockets and cloven hooves serve the crossing and the journey home. */
const CREW_HART_INK={
 ice:0xedffff,quill:0xfff6db,chalk:0xfff9ed,cream:0xffe7b6,
 lilac:0xbfaedc,glaze:0xb6ebf3,mint:0x70e2dd,
 dusk:0x476086,deep:0x18243e,night:0x10142c,lagoon:0x237d88,
 sea:0x2cb3b1,coal:0x321f35,red:0xe63132,rose:0xff6940,
 wine:0x8c192d,wax:0x8a2c32,pearl:0xfffedd
};
// A horizontal series of oval cross sections. Rows span nose to tail.
// Keep a sharp seam at the underside where two paper edges meet.
function crewHartOval(S,rows,n,ink){
 let prev;
 for(let i=0;i<rows.length;i++){
    const [z,y,w,h]=rows[i],row=[];
    for(let k=0;k<n;k++){
       const t=k/n*TAU;
       row.push([w*Math.sin(t),y+h*Math.cos(t),z]);
    }
    if(prev)for(let k=0;k<n;k++){
       const m=(k+1)%n;
       const tone=typeof ink==='function'?ink(Math.cos((k+.5)*TAU/n),i,k):ink;
       S.quad(prev[k],row[k],row[m],prev[m],tone);
    }
    prev=row;
 }
 return S;
}
function crewHartHide(S){
 const c=CREW_HART_INK;
 S.satin(.716);
 crewHartOval(S,[
   [-1.68,-.112,0,0],[-1.55,-.083,.353,.517],[-1.25,.023,.559,.918],
   [-.937,.087,.648,.913],[-.475,.011,.69,.794],[-.14,-.043,.64,.733],
   [.39,.006,.57,.624],[.783,.097,.537,.63],[1.16,.05,.655,.737],
   [1.512,.014,.43,.534],[1.68,.049,0,0]
 ],16,(h,j)=>h<-.84?c.glaze:h<-.5?0xd8eff9:h<.2?c.chalk:j<5?c.ice:c.quill);
 S.satin(0);
 for(const d of [-1,1]){
    // The edge of the hindquarter drops to a spray of mint feathers.
    for(let k=0;k<4;k++){
       const z=.663+k*.213,y=.295-Math.abs(1.02-z)*.33;
       S.strip([[.479*d,y+.196,z-.155],[.61*d,y-.006,z],[.678*d,y-.26,z+.208],
          [.579*d,y-.486+.052*k,z+.363]], [.021,.104,.097,0],[.061,.063,.045,0],
          [d,0,0],k%2?c.quill:c.glaze,c.lilac,c.ice);
    }
    for(let i=0;i<7;i++){
       const z=.685+.106*i,x=(.536+.08*Math.sin(i*.61))*d,y=.328+.131*Math.sin(i*1.226);
       S.jewel(x,y,z,.064,.041,.066,i%3?crewGold:crewPaper,6,3);
    }
    S.line([[.222*d,.714,-.863],[.647*d,.362,-.75],[.727*d,-.008,-.79],[.65*d,-.347,-.998],
       [.487*d,-.514,-1.291],[.184*d,-.565,-1.554]],[.052,.102,.139,.119,.095,.07],c.lagoon,8);
    S.line([[.482*d,.604,-.912],[.68*d,.272,-.718],[.739*d,-.032,-.77],
       [.702*d,-.312,-.977],[.426*d,-.524,-1.36]],.031,crewGold);
    S.gilt(.86).hoop([.773*d,.013,-.804],[d,0,0],.151,.03,crewGold,13);
    S.gilt(.12).jewel(.793*d,.013,-.804,.089,.125,.125,c.sea,8,4).gilt(0);
 }
}
function crewHartSaddle(S){
 const c=CREW_HART_INK;
 // Gilt-edged courier blanket, then the seat and the roll of maps.
 for(const d of [-1,1]){
    const rim=[[.064*d,.838,-.44],[.418*d,.64,-.518],[.62*d,.437,-.563],[.761*d,.035,-.563],
       [.741*d,-.279,-.23],[.731*d,-.416,.171],[.644*d,-.28,.807],[.613*d,.193,.69],
       [.526*d,.479,.672],[.122*d,.776,.623]];
    const center=[.748*d,.189,.053];
    for(let k=1;k<rim.length;k++)S.tri(rim[k-1],rim[k],center,k%2?0x185562:0x143d55);
    S.line(rim,.026,crewGold,5);
    S.line(rim.map(([x,y,z])=>[.91*x+.081*d,.91*y+.022,.895*z+.026]),.016,c.rose,5);
    // A stack of ivory letters is tucked under each buckle.
    for(let k=0;k<3;k++){
       S.at(d*(.745+.026*k),.192-.046*k,.058+.038*k,d*1.571,.053,.091-k*.091);
       S.box(0,0,0,.713,.387,.031,k===2?c.chalk:crewPaper);
       S.tri([-.352,.193,.019],[0,-.049,.022],[.352,.193,.019],c.cream);
       S.line([[-.352,.19,.024],[0,-.047,.025],[.352,.19,.024]],.007,crewOld,4);
    }
    S.at(.819*d,.047,.158,d*1.571);
    S.box(0,0,0,.115,.64,.029,c.red);
    S.box(0,0,0,.084,.645,.036,c.wine);
    S.badge(0,.048,.052,.125,.155,.069,crewGold,crewOld);
    S.jewel(0,.044,.117,.052,.068,.041,c.sea,6,3);S.reset();
 }
 S.satin(.21);
 S.lathe([[.594,.464,.533,0,.027],[.752,.5,.63,0,.004],[.823,.43,.597,0,.051]],
    12,c.wax);
 for(const d of [-1,1]){
    const z=d*.526+.036;
    S.strip([[-.424,.753,z],[-.286,.86,z],[0,.948,z],[.286,.86,z],[.424,.753,z]],
       [.056,.076,.104,.076,.056],.076,[0,0,1],c.wine,c.coal,c.red);
    S.line([[-.391,.809,z],[-.204,.961,z],[0,1.017,z],[.204,.961,z],[.391,.809,z]],.026,crewGold);
 }
}
function crewHartRuff(S){
 const c=CREW_HART_INK;
 S.satin(.77);
 S.lathe([[-.581,.341,.322,0,-.282],[-.14,.574,.635,0,-.153],
   [.183,.607,.668,0,-.179],[.687,.441,.593,0,-.41],[1.073,.315,.428,0,-.653],
   [1.372,.263,.289,0,-.765],[1.533,.127,.123,0,-.824]],16,i=>{
    const a=Math.min(i,15-i);return a<4?c.quill:a<7?c.ice:c.glaze;
 });
 S.satin(.11);
 for(const d of [-1,1]){
    // Long interlocking folds down the throat and up the nape.
    for(let k=0;k<6;k++){
       const y=1.282-k*.195,z=-.647+.113*k,x=.224+.057*k;
       S.strip([[x*d,y+.105,z-.132],[(x+.115)*d,y-.033,z-.02],[(x+.147)*d,y-.193,z+.355],
          [(x+.05)*d,y-.163,z+.657]],
          [.031,.161,.123,0],[.027,.087,.064,0],[d,0,0],k%2?c.chalk:c.ice,c.glaze,c.quill);
       S.strip([[.11*d,y+.107,z-.196],[(.166+.049*k)*d,y-.027,z-.358],[(.165+.061*k)*d,y-.304,z-.462],
          [(.054+.033*k)*d,y-.632,z-.591]], [.049,.116,.137,0],[.061,.065,.132,0],
          [d*.63,0,-1],k%2?c.ice:c.quill,c.glaze,k%3?c.chalk:c.glaze);
    }
    S.line([[d*.1,.347,-1.026],[d*.403,.508,-.921],[d*.596,.595,-.627],[d*.607,.702,-.294],
       [d*.357,.814,-.041],[0,.854,.053]],.112,c.red,9);
    for(const y of [-.098,.098])S.line([[d*.1,.347+y,-1.082],[d*.427,.508+y,-.955],[d*.624,.599+y,-.633],
       [d*.647,.702+y,-.294],[d*.381,.835+y,-.009],[0,.854+y,.065]],.023,crewGold);
 }
 S.gilt(.81);
 S.hoop([0,.188,-1.117],[0,.236,-1],.206,.041,crewGold,16);
 S.jewel(0,.189,-1.127,.174,.178,.087,c.lagoon,9,5);
 S.badge(0,.194,-1.221,.059,.133,-.03,crewGold,crewFoil);
}
function crewHart(g){
 g.joint('root','body',0,2.643,0,S=>{crewHartHide(S);crewHartSaddle(S.reset());});
 g.joint('body','neck',0,.286,-.911,crewHartRuff);
 g.joint('neck','head',0,1.512,-.819,crewHartFace);
 g.joint('body','brush',0,.27,1.339,S=>{
    const c=CREW_HART_INK;
    for(let k=-2;k<=2;k++)S.strip([[0,0,0],[k*.068,.014,.284],[k*.114,-.199,.492],[k*.082,-.58+.092*k,.663]],
       [.074,.147,.144,0],[.085,.073,.051,0],[0,.76,1],Math.abs(k)%2?c.glaze:c.ice,c.lagoon,c.chalk);
 });
 for(const d of [-1,1]){
    g.joint('body','iron'+d,d*.827,-.853,.124,S=>{
       const c=CREW_HART_INK;
       S.hoop([0,.129,0],[0,0,1],.163,.024,crewGold,10,4);
       S.box(0,0,0,.237,.044,.182,crewOld,crewGold);
       S.rod([0,.281,0],[0,.637,0],.03,.043,c.wax,5);
       S.jewel(0,.617,0,.077,.066,.058,crewGold,5,4);
    });
    crewHartEar(g,d);crewHartCrown(g,d);
    crewHartSash(g,d);
 }
 for(let i=0;i<4;i++)crewHartLeg(g,i);
}
