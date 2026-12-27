/* The leg has three load-bearing segments and a separate boot. Front
   elbows bend towards the flank. Hind stifles point the other way. */
function crewHartLeg(g,i){
 const c=CREW_HART_INK,front=i<2,d=i%2?1:-1;
 g.joint('root','thigh'+i,0,0,0,S=>{
    const r=front?.291:.352;
    S.satin(.694);
    S.lathe([[-1.113,.074,.122],[-.951,.144,.167],[-.616,r*.793,r*.918,0,front?-.05:.036],
       [-.162,r,r*1.337],[.184,r*.917,r*1.097],[.368,r*.529,r*.89],[.47,0,0]],12,
       (k,j)=>j<2?c.glaze:k<3||k>7?c.chalk:c.ice);
    S.satin(.1);
    for(let n=0;n<3;n++){
       const z=(.14-.154*n)*(front?1:-1);
       S.strip([[d*.173,.173,z],[r*d,-.076,z-.06],[d*(r-.063),-.478,z+.037],
          [.175*d,-.705-.064*n,z+.087]],[.071,.141,.086,0],[.038,.049,.054,0],
          [d,0,0],n===1?c.ice:c.glaze,c.dusk,c.chalk);
    }
    S.gilt(.67).hoop([.141*d,-.925,.029],[d,0,0],.095,.018,crewGold,11,4);
    S.jewel(.148*d,-.914,.028,.045,.073,.073,c.lagoon,7,4);
 });
 g.joint('root','shin'+i,0,0,0,S=>{
    S.satin(.54).lathe([[-1.079,.098,.087,0,0,c.dusk],[-.905,.125,.127,0,0,c.lagoon],
       [-.693,.106,.109,0,0,c.lagoon],[-.502,.129,.122,0,0,c.sea],
       [-.236,.182,.175,0,0,c.glaze],[.124,.154,.171]],10,c.ice);
    for(const sign of [-1,1]){
       S.strip([[.121*sign,.042,-.039],[.16*sign,-.172,-.052],[.119*sign,-.317,-.049],
          [.109*sign,-.661,.041]],[.081,.118,.097,0],[.042,.049,.028,0],
          [sign,0,0],c.chalk,c.glaze,c.ice);
    }
    S.satin(0);
    S.lathe([[-.86,.122,.14,0,0,crewGold],[-.793,.131,.143,0,0,c.red],
       [-.672,.13,.135,0,0,crewGold],[-.633,.12,.125]],10,crewOld);
    S.line([[.178*d,-.202,-.078],[.138*d,-.461,-.027],[.125*d,-.64,0]],.018,crewGold,4);
 });
 g.joint('root','pastern'+i,0,0,0,S=>{
    S.satin(.4).lathe([[-1.072,.129,.141,0,0,c.night],[-.892,.132,.135,0,0,c.dusk],
       [-.64,.09,.108,0,0,c.deep],[-.184,.105,.111,0,0,c.dusk],[-.026,.135,.142],[.077,.094]],10,c.lagoon);
    S.satin(0).lathe([[-.998,.14,.131,0,0,crewGold],[-.926,.147,.15,0,0,c.sea],
       [-.763,.132,.145,0,0,crewOld],[-.712,.126,.147]],10,crewGold);
    S.strip([[0,-.888,.128],[0,-.797,.243],[0,-.609,.314]],
       [.096,.064,0],[.053,.039,0],[1,0,0],crewGold,crewOld);
    S.line([[.11*d,-.078,-.062],[.095*d,-.325,-.053],[.096*d,-.662,-.043]],.016,crewGold,5);
    S.jewel(.092*d,-.381,-.037,.027,.079,.05,c.mint,6,3);
 });
 g.joint('root','shoe'+i,0,0,0,S=>{
    S.satin(.17).jewel(0,.228,0,.125,.139,.153,c.deep,8,4);
    for(const sign of [-1,1]){
       S.at(.077*sign,0,-.069,-sign*.107);
       S.lathe([[.008,.091,.241,0,-.047,crewOld],[.043,.092,.252,0,-.04,crewGold],
          [.078,.094,.233,0,-.061,c.deep],[.207,.078,.137,0,.027,c.dusk],[.246,.063,.087,0,.062]],9,c.night);
       S.line([[0,.038,-.29],[0,.118,-.227],[0,.191,-.128]],.011,crewGold,5);
    }
    S.reset();
 });
}
function crewHartSash(g,d){
 const c=CREW_HART_INK;
 let parent='neck';
 for(let i=0;i<9;i++){
    const height=i===8?.106:.081+Math.sin(i*.68)*.014;
    const label='silk'+i+'_'+d;
    g.joint(parent,label,i?0:.567*d,i?0:.696,i?.416:-.139,S=>{
       const a=[0,height,0],b=[0,-height,0],p=[0,height,.425],q=[0,-height,.425],l=[.026*d,0,0],u=[.03*d,0,.425];
       if(i===8){
          const tip=[.012*d,0,.217];
          S.tri(a,tip,p,c.red).tri(b,q,tip,c.rose).tri(a,b,tip,c.wine);
       }else{
          S.quad(a,p,u,l,i%2?c.rose:c.red).quad(l,u,q,b,i%2?c.wine:c.red);
       }
       S.line([a,p],.008,crewGold,4);
       if(i===6||i===7){
          S.tri([.043*d,.069,.06],[.044*d,0,.23],[.043*d,-.069,.06],crewFoil);
          S.tri([-.01*d,.069,.06],[-.011*d,0,.23],[-.01*d,-.069,.06],crewFoil);
       }
    });
    parent=label;
 }
}
