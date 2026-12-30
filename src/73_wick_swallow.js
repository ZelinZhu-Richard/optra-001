/* The first spark, unfolded. Sitting at the sternum keeps Tuck's
   balance above the wing roots. Every feather pivots on the same crease
   as its coverts. The two longest tail feathers carry the signal trails. */
const emberQuill=0xffad16,emberSnow=0xfff4ae,emberOrange=0xfa510e,emberRose=0x9f142b;
function wickBreast(s){
 const hot=emberOrange,cream=emberSnow,gold=emberQuill;
 s.gilt(.456).strip([[0,.09,-1.684],[0,.071,-1.237],[0,0,-.716],[0,0,-.135],[0,.01,.55],[0,.163,1.483]],
   [.156,.321,.447,.463,.312,.072],[.178,.325,.374,.294,.301,.053],[0,1,0],gold,hot,cream);
 s.jewel(0,.106,-.45,.336,.327,.564,0xff9514,9,5);
 for(const d of [-1,1]){
    s.plate([0,-.222,-1.174],[.563*d,-.087,-.413],[.118*d,-.217,.999],.025,cream,gold);
    s.plate([.042*d,.062,-1.34],[.551*d,.084,-.574],[.275*d,.159,.552],.023,0xffbc22,emberRose);
    s.plate([.147*d,.244,-.747],[.473*d,.133,-.344],[.276*d,.137,.42],.016,hot,cream);
    s.gilt(.92).line([[.245*d,.25,-.938],[.41*d,.181,-.537],[.372*d,.166,0],[.14*d,.167,.813]],.023,gold);
 }
 s.gilt(.17).jewel(0,.305,-.031,.364,.116,.424,0x762333,8,4);
 s.hoop([0,.349,-.031],[0,1,0],.326,.021,0xff9914,14);
 for(let i=-2;i<=2;i++){
    s.at(.07*i,.157,.357,i*.13);
    s.strip([[0,.004,.018],[0,.043,.38],[0,.088,.954]],[.084,.151,.001],.034,[0,1,0],
        i%2?0xf87011:gold,i%2?gold:cream,0xffee88);
 }
}
function wickHead(s){
 const gold=emberQuill;
 s.gilt(.481).jewel(0,.032,-.016,.339,.314,.425,gold,9,5);
 s.jewel(0,-.126,-.126,.323,.216,.322,emberSnow,9,4);
 s.gilt(.81).strip([[0,.036,-.269],[0,.014,-.455],[0,-.063,-.759]],
    [.211,.146,.003],[.13,.152,.004],[0,1,0],0xff7833,0x842538,gold);
 for(const d of [-1,1]){
    s.plate([d*.283,.118,.091],[d*.131,.313,-.113],[d*.247,.285,.897],.021,0xff720d,0xffec88);
    s.gilt(.48).plate([d*.209,.219,.161],[d*.078,.217,-.154],[d*.288,.407,.682],.017,emberSnow,gold);
    s.plate([d*.293,.12,.281],[d*.178,.218,-.301],[d*.45,.182,.583],.025,emberRose,emberOrange);
    // Brass sight over a dark, inked cheek.
    s.at(.262*d,.069,-.226,-.766*d,-.209,.119*d);
    s.jewel(0,0,0,.139,.101,.053,0xaf3219,8);
    s.jewel(0,0,-.036,.067,.066,.042,0x191734);
    s.jewel(-.019*d,.019,-.075,.023,.019,.011,0xfffcef,6,4);
    s.reset();
 }
 s.gilt(.87).plate([0,.461,.361],[-.079,.292,.03],[.079,.292,.03],.033,0xfff4ad,0xffb13a);
}
function wickRootWing(s,d){
 const g=emberQuill,c=emberSnow,o=emberOrange;
 s.gilt(.36);
 const a=[0,.039,-.293],b=[d*1.575,.021,-.51],e=[d*1.594,.037,.695];
 s.plate(a,b,e,.053,g,o);
 s.plate(a,[0,.003,.733],e,.037,c,g);
 s.line([a,[d*.771,.108,-.49],b],.055,c);
 for(let i=0;i<6;i++){
    const x=(.077+.254*i)*d;
    const tip=[x+.51*d,-.142+Math.sin(i*.485)*.202,1.421-i*.025];
    s.strip([[x,.057,.181],[x+.179*d,.069,.766],tip],[.19,.229,.005],
      [.071,.058,0],[0,1,0],i%2?o:0xff7428,g,c);
    s.plate([x-.127*d,.127,.353],[x+.013*d,.126,.187],[x+.344*d,.118,.908],.009,g,c);
    s.plate([x-.081*d,.122,-.181],[x+.188*d,.113,-.282],[x+.272*d,.147,.353],.024,c,g);
 }
 s.gilt(.68).line([[.07*d,.096,.027],[.94*d,.165,-.277],[1.448*d,.113,-.238]],.025,o);
}
function wickFarWing(s,d){
 const g=emberQuill,c=emberSnow,o=emberOrange;
 s.gilt(.617);
 const a=[-.177*d,.023,-.5],b=[1.931*d,-.087,-.279],p=[.836*d,.157,.656];
 s.plate(a,p,b,.039,g,o);
 s.plate(a,[-.221*d,.104,.654],p,.033,c,o);
 for(let i=0;i<6;i++){
    const x=i*.202*d;
    const y=.109-.073*i/6;
    s.plate([x,y+.032,-.302],[x+.31*d,y,-.388],[x+.697*d,.14,.719-i*.091],.019,i%2?g:c,0xe17a12);
 }
 s.line([a,[1.14*d,.047,-.453],b],.047,c);
 s.line([a,[.843*d,.139,-.071],[1.724*d,.105,.069]],.019,emberRose);
}
function wickLongFeather(s,d,i,silver){
 const g=silver?0xbcfcff:emberQuill,c=silver?0xffffff:emberSnow,o=silver?0x5caee6:emberOrange;
 const y=.036-.027*i;
 const x=d*(2.987-i*.334),z=-.024+i*.31;
 const n=.861-i*.08;
 s.gilt(.326);
 s.strip([[0,y,0],[x*.348,.063-i*.014,.075+z*.33],[x*.681,y,z*.728],[x,.22*n,z]],
    [.171,.31,.212,0],[.063,.068,.067,.003],[0,1,0],i===0?g:i<4?silver?0x85d8ff:0xff9724:o,i%2?o:g,i%2?g:c);
 s.plate([x*.344,y+.076,z*.334],[x*.477,y+.076,z*.386-.142],[x*.914,.185*n,z*.879],
    .014,i<2?c:silver?0x85d8ff:0xffae23,silver?0xe5ffff:0xffde6d);
 s.gilt(.72).line([[x*.253,.129,z*.241],[x*.632,y+.083,z*.661],[x,.22*n,z]], [.026,.019,.004],c,4);
 const u=x*.682,b=y+.088,w=z*.708;
 s.plate([u-.144*d,b,w],[u,b+.018,w-.084],[u+.205*d,b,w+.088],.01,emberRose,g);
 s.plate([u-.144*d,b,w],[u,b+.017,w+.092],[u+.205*d,b,w+.088],.01,o,emberRose);
}
function wickSwiftRig(silver=0){
 return crewTailor(silver?'wick-silver-'+silver:'wick-swallow',g=>{
    g.joint(null,'root',0,0,0,wickBreast);
    g.joint('root','head',0,.228,-1.492,wickHead);
    for(const d of [-1,1]){
       const wing=g.joint('root','wing'+d,d*.249,.009,-.44,s=>wickRootWing(s,d));
       const tip=g.joint(wing,'tip'+d,d*1.464,-.018,0,s=>wickFarWing(s,d));
       for(let i=0;i<7;i++)g.joint(tip,'quill'+d+'.'+i,.192*d,.039-i*.016,-.431+.145*i,
          s=>wickLongFeather(s,d,i,d===silver));
       g.joint('root','tail'+d,.066*d,.029,.386,s=>{
          s.gilt(.537);
          s.strip([[0,0,0],[.272*d,.059,.73],[.664*d,.126,1.722],[1.169*d,.178,2.851]],
             [.079,.192,.137,0],[.07,.107,.047,.005],[0,1,0],emberOrange,emberRose,emberQuill);
          s.line([[.124*d,.083,.26],[.433*d,.162,1.25],[1.169*d,.187,2.851]],[.042,.034,.008],emberSnow);
       });
    }
 },0xffbf51);
}
function wickTailPose(rot,q,d){
 const t=q.time;
 return rot.set(-.092+.088*(q.calm?.552:1)*Math.sin(t*4.6-d)-.184*q.strike,
    q.turn*.18+d*.062*Math.sin(t*3.13+d),0);
}
function wickSwiftPose(r,q,p){
 const t=q.time,calm=q.calm,s=calm?.552:1;
 const drive=ss(-1.731,.139,t);
 const hit=q.strike,turn=q.turn;
 const beat=q.wing?Math.sin(TAU*(1-q.wing/129)):0;
 const stroke=t*5.526;
 const power=.117+.138*(1-drive)+.084*q.tail;
 const {j}=r;
 r.mesh.position.set(0,0,0);
 j.head.rotation.set(.171*p.pitch+.063*Math.sin(2.6*t)+hit*.29,-.327*turn,-.647*p.bank,'YXZ');
 for(const d of [-1,1]){
    const kick=Math.sin(stroke)*power+beat*.46;
    const shoulder=.125+kick*s+.141*d*turn+hit*.449*s;
    const drop=(Math.sin(stroke-1.016)*power*.914-.35*beat-.23)*s;
    j['wing'+d].rotation.set(.056*Math.sin(stroke),-.047*d,d*shoulder,'ZYX');
    j['tip'+d].rotation.set(-.066*beat,.035*d*turn,d*drop,'ZYX');
    for(let i=0;i<7;i++){
       const b=j['quill'+d+'.'+i];
       const hinge=.151*Math.sin(stroke-2-i*.116)+beat*.23;
       b.rotation.set(.039*Math.sin(stroke+1),-d*(.054*turn+.072*hit)*i/7,d*(.024+.114*(1-i/6)+s*hinge));
    }
    wickTailPose(j['tail'+d].rotation,q,d);
 }
 r.show.set(1,hit*.478,.21+.38*q.tail,0);
}
