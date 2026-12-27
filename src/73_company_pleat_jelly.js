/* The children of the lighthouse. A wide pleated bell contracts,
   the streamers lag behind its stroke and the tips curl back upward.
   Each pair of adjacent pieces shares its seam in the skin. */
function crewJellyHat(S,b){
 const id=b.i,ink=b.ink,bright=b.trim;
 const dark=crewMidnight;
 if(id===0){
    // A pinwheel, folded from four bills of lading.
    S.rod([0,0,0],[0,.351,0],.044,.024,crewBronze,6);
    for(let i=0;i<4;i++){
       S.at(0,.363,-.06,0,0,i*Math.PI*.5);
       S.tri([0,0,0],[.33,.178,-.022],[.298,-.127,.019],i%2?ink:crewPleatRed);
       S.tri([0,0,0],[.33,.178,-.022],[.126,.106,-.128],crewFoil);
    }
    S.reset().jewel(0,.363,-.141,.088,.088,.054,crewOld,7,3);
 }else if(id===1){
    // The oilskin cap still has the ship's brass number.
    S.lathe([[-.078,.258],[.011,.312],[.147,.326],[.221,.174]],10,ink);
    S.gilt(.741).lathe([[.018,.319],[.054,.319]],10,crewGold);
    S.gilt(.02).jewel(0,.046,-.183,.291,.052,.311,dark,9,3);
    S.badge(0,.129,-.33,.093,.092,-.034,crewGold);
 }else if(id===2){
    for(let i=0;i<6;i++){
       S.at(0,.058,0,0,0,i*TAU/6);
       S.jewel(0,.154,.047,.119,.179,.074,i%2?0xfa548b:0xff98ae,7,3);
    }
    S.reset().gilt(1.31).jewel(0,.056,-.086,.116,.116,.073,crewGold,8,4);
 }else{
    S.gilt(.62).hoop([0,.113,0],[0,0,1],.244,.036,crewGold,16,5);
    S.rod([0,.041,0],[.142,.2,0],.033,.024,dark,5);
    S.rod([0,.066,0],[-.161,.241,0],.026,.02,dark,5);
    S.gilt(1.5).jewel(0,.09,-.045,.112,.107,.054,bright,7,3);
    S.gilt(.1).lathe([[-.073,.261],[.032,.201]],8,ink);
 }
}
function crewJellyPattern(g,b){
 const {i,ink,cloth,trim}=b;
 g.joint(null,'root');
 g.joint('root','bell',0,0,0,S=>{
    S.lathe([[-.062,.941],[.028,1.078],[.169,1.041],[.417,.916],[.598,.767],[.762,.492],[.827,.239],[.856,0]],
       32,(k,n)=>n===1?crewGold:n===2?ink:n===3?cloth:k%4<2?ink:trim,Math.PI/32,.129);
    S.gilt(.44).lathe([[.742,.483],[.785,.507],[.794,.382],[.857,.261]],12,crewGold,0,.083);
    for(let j=0;j<8;j++){
       S.at(0,0,0,j*TAU/8);
       const apex=[0,.777,-.434];
       S.gilt(.244).line([apex,[0,.478,-.897],[0,.142,-1.057],[0,-.021,-1.058]],.017,crewFoil,4);
       S.gilt(1.38).badge(0,.102,-1.068,.074,.124,-.042,crewFoil);
       S.gilt(.05).tri([-.397,.03,-.91],[.397,.03,-.91],[0,-.162,-1.023],j%2?trim:ink);
    }
 });
 g.joint('bell','hat',0,.828,0,S=>crewJellyHat(S,b));
 g.joint('root','pearl',0,-.087,0,S=>{
    S.gilt(1.21).lathe([[-.664,.091],[-.611,.361],[-.493,.572],[-.306,.68],[.089,.618]],15,0xfff2c5);
    S.gilt(.1).lathe([[-.657,.311],[-.58,.423],[-.549,.432]],13,ink);
    S.gilt(1.21).badge(0,-.644,-.312,.131,.146,-.056,crewGold);
    for(const d of [-1,1])S.gilt(0).jewel(.432*d,-.336,-.513,.091,.045,.049,0xff7279,8,3);
    S.gilt(0).line([[-.083,-.34,-.677],[0,-.387,-.682],[.083,-.34,-.677]],.018,0x622d34,4);
 });
 for(const d of [-1,1]){
    g.joint('pearl','eye'+d,.236*d,-.229,-.616,S=>{
       S.gilt(.017).jewel(0,0,-.017,.105,.149,.077,0x152332,10,5);
       S.gilt(1.24).jewel(.024*d,.043,-.097,.035,.035,.022,crewShine,6,3);
       if(i===3)S.gilt(.53).hoop([0,0,-.053],[0,0,1],.157,.018,crewBronze,14,4);
    });
 }
 for(let j=0;j<8;j++){
    const turn=(j+.5)*TAU/8,short=j===0||j===7;
    const r=short?.469:.611,n=5,span=short?.133:j===1||j===6?.234:.177;
    const key='arm'+j+'-';
    for(let k=0;k<=n;k++){
       g.joint(k?key+(k-1):'root',key+k,k?0:Math.sin(turn)*r,k?-span:-.403,k?0:-Math.cos(turn)*r,
          k!==n?null:S=>{
          S.gilt(.89).jewel(0,-.047-k*span,0,.069,.089,.069,crewGold,6,3);
          S.gilt(1.437).jewel(0,-.127-k*span,.017,.047,.082,.047,trim,5,3);
       });
       g.flatY[g.map.get(key+k)]=-k*span;
       if(!k)continue;
       g.join(key+(k-1),key+k,S=>{
          const bot=lerp(.116,.02,k/n),top=bot+.096/n;
          S.gilt(k===n?1.33:.207);
          const y=-span*k,prev=y+span;
          S.quad([-top,prev,0],[0,prev,-.044],[0,y,-.044],[-bot,y,0],j%2?trim:ink);
          S.quad([0,prev,-.044],[top,prev,0],[bot,y,0],[0,y,-.044],j%2?cloth:trim);
       },(x,y)=>y<-span*(k-.5));
    }
 }
}
function crewJellyMake(v,b){
 const r=crewTailor('lamp-jelly-'+b.i,g=>crewJellyPattern(g,b),b.trim);
 v.sc.add(r.mesh);
 v.live.push(()=>crewDropRig(r));
 return r;
}
function crewJellyPose(r,b,t,awake,pop,eye){
 const {j}=r;
 const beat=t*3.164+b.i*4.721,stroke=ss(.06,.924,Math.cos(beat));
 const height=2.169+.146*Math.sin(beat-.7)+.342*pop;
 const pos=crewPleatPoint(b,b.r-4.35+.319*Math.sin(t*1.143),2.91+.403*Math.sin(t*.849+b.i),height);
 r.mesh.position.copy(pos);
 const face=crewYaw(pos,eye),neutral=Math.atan2(b.dx,b.dz);
 j.root.rotation.set(.066*Math.cos(beat-.521),neutral+clamp(angDiff(face,neutral),-1.41,1.41),
    .058*Math.sin(t*2.126)+pop*.217,'YXZ');
 j.bell.scale.set(1-stroke*.14,1+stroke*.137,1-stroke*.136);
 j.hat.rotation.y=b.i===0?.284:0;
 if(!b.i)j.hat.rotation.z=-t*3.526;
 const blink=1-.963*ss(.972,.999,Math.sin(t*1.526+b.i*1.41));
 for(const d of [-1,1])j['eye'+d].scale.y=blink;
 for(let n=0;n<8;n++){
    const turn=(n+.5)*TAU/8;
    const side=Math.sin(turn),front=Math.cos(turn);
    for(let k=0;k<5;k++){
       const u=k/4,flow=beat-.93-.713*k+.43*side;
       const twist=.377*Math.cos(flow+turn)+.121*front;
       const pull=(k===0?.359:-.073)+.27*Math.sin(flow)+.169*Math.cos(beat-u*4.15);
       j['arm'+n+'-'+k].rotation.set(pull,k===0?-turn:twist*.318,.135*Math.cos(flow)+.063*side,'YXZ');
    }
 }
 r.show.set(1,pop*.11,.179+awake*.396+pop*.311,0);
}
