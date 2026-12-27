// Each primary has a dark reverse, an ivory centre fold and a gold
// cut edge. Layers at the wrist hide the hinge when the fan contracts.
function crewBirdWing(g,d){
 const c=CREW_BIRD_INK;
 const shoulder=g.joint('breast','elbow'+d,.87*d,.321,-.427,S=>{
    S.rod([0,0,0],[1.492*d,.301,.293],.238,.214,c.blue,10);
    S.rod([0,.158,-.148],[1.478*d,.464,.178],.103,.081,crewGold,7);
    for(let i=0;i<7;i++){
       const x=.249*i,y=i*.054,z=i*.054;
       const end=1.987+.643*Math.sin(.481*i);
       S.strip([[d*x,y,z],[d*(x+.234),y+.06,z+.762],
          [d*(x+.136),y-.118,end-.619],[d*(x-.03),y-.294,end]],
          [.199,.337,.313,0],[.093,.166,.068,0],[0,1,.21],
          i%3?c.glaze:c.blue,c.ink,i%2?c.mint:c.steel);
       S.line([[d*(x+.172),y+.197,z+.761],[d*(x+.081),y-.047,end-.619],[d*(x-.03),y-.294,end]],
          [.022,.036,.001],crewGold,4);
    }
    S.rod([1.432*d,.284,.25],[1.432*d,.518,.25],.302,.273,crewOld,10);
    S.hoop([d*1.432,.492,.25],[0,1,.12],.244,.071,crewGold,10,5);
    S.jewel(d*1.432,.538,.25,.18,.124,.201,c.scarlet,7,4);
 });
 const wrist=g.joint(shoulder,'fan'+d,d*1.473,.264,.285,S=>{
    S.rod([0,0,0],[1.891*d,.096,-1.209],.198,.146,c.glaze,10);
    S.rod([0,.114,-.084],[1.959*d,.188,-1.313],.117,.061,crewGold,8);
    S.rod([0,-.079,.128],[1.81*d,.047,-1.047],.081,.061,c.scarlet,6);
    for(let k=0;k<7;k++){
       const x=k*.266,z=-.633*x;
       const a=[d*x,0,z],b=[d*(x+.711),.091,z+.541];
       const e=[d*(x+1.217),-.12,z+1.443+.434*Math.cos(k)];
       S.strip([a,b,e],[.211,.408,0],[.129,.139,.008],[0,1,0],
         k%2?c.porcelain:c.blue,c.ink,k%2?crewGold:c.glaze);
       S.strip([[a[0],.132,a[2]],[b[0],.234,b[2]],e],[.016,.048,0],[.051,.031,.002],[0,1,0],
          k%2?c.scarlet:crewGold,c.wine,crewFoil);
    }
    S.jewel(1.812*d,.111,-1.082,.342,.239,.413,c.ink,9,5);
    S.hoop([d*1.813,.193,-1.05],[0,1,.12],.263,.054,crewGold,12);
    S.gilt(1.01).jewel(d*1.832,.255,-1.04,.167,.162,.166,c.mint,7,4);
 });
 // Starting at the leading edge, grow a set of long tapered vanes.
 // The quills spread as the bird lifts and fold back on the dive.
 for(let i=0;i<10;i++){
    const f=i/9;
    g.joint(wrist,'quill'+d+'_'+i,d*(1.798-1.459*f),.061-.169*f,-1.133+f*1.021,S=>{
       const len=3.728-.358*f-.528*f*f;
       const hook=-.315+.519*f;
       const taper=[.137,.357,.421,.286,0],depth=[.095,.154,.096,.063,0];
       const point=(u,edge=0,h=0)=>[d*len*u,h+.077*u-.354*u*u+.174*u*u*u,edge+hook*u*u];
       const row=[0,.264,.62,.856,1].map(t=>point(t));
       const tone=i<2?c.red:i<6?c.ink:c.glaze;
       S.strip(row,taper,depth,[0,1,0],[c.blue,c.porcelain,i%2?crewGold:c.rose,tone],c.ink,i%3?c.glaze:c.blue);
       S.line([point(.038,-.149,.028),point(.264,-.381,.039),point(.62,-.448,.036),
          point(.858,-.292,.024),point(1)],[.021,.033,.021,.018,.001],crewGold,5);
       S.strip([point(.28,0,.171),point(.596,0,.114),point(.717,0,.11),point(.967,0,.019)],
          [.041,.142,.09,0],[.026,.044,.019,0],[0,1,0],tone,c.maroon,crewFoil);
       for(const h of [-1,1])S.strip([point(.722,-.329,h*.021),point(.804,0,.127*h),point(.722,.329,h*.021)],
          [.037,.083,.037],[.012,.016,.012],[0,h,0],crewOld,c.ink,crewFoil);
    });
 }
 // Three detachable crimson knots per wing.
 for(let k=0;k<3;k++)g.joint(wrist,'eyelet'+d+'_'+k,d*(.153+k*.773),.234,-.557*k,S=>{
    S.rod([0,-.15,0],[0,.506,0],.178,.107,c.maroon,7);
    for(const sign of [-1,1]){
       S.hoop([sign*.194,.344,.01],[0,.231,-1],.213,.063,c.scarlet,12,6);
       const pts=[[0,.316,0],[.252*sign,.132,-.097],[.356*sign,-.241,-.217],[.238*sign,-.408,-.329]];
       S.strip(pts,[.081,.115,.074,0],[.018,.046,.031,0],[0,.044,-1],c.red,c.wine,c.rose);
    }
    S.gilt(.727).jewel(0,.331,-.037,.174,.181,.169,c.scarlet,8,5);
    S.hoop([0,.316,-.148],[0,0,1],.129,.033,crewGold,8,4);
 });
}
