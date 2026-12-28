/* Three rows of folded locks. Each pair curls away from the nose and
   catches a different beat of the sea breeze. Deepest red at the root,
   cream along the knife edge. The dark spaces leave the hours legible. */
function orielLock(S,i,row){
 const c=orielInk;
 const f=hash2(i+7,row+35),g=hash2(i,row+22),h=hash2(i+18,6+row);
 const a=i*TAU/(row===0?24:18);
 const d=Math.sin(a)<0?-1:1,flow=d*(.379+.367*f-.266*Math.cos(a));
 const radius=row===2?2:row===1?2.22:3.98;
 const length=(row===0?4.46:row===1?4.35:2.81)+.696*(f-.5)-.26*Math.cos(a);
 const spire=radius+length;
 const t=(u,x,z)=>[d*x+flow*(u*u-.11),radius+length*u,z];
 S.wash(-1);
 if(row===0){
    const end=i%3?c.flame:c.gold;
    S.strip([t(0,0,-1.46),t(.32,.17,-.726),t(.63,.11,-.494),t(.82,-.013,-1.03),t(1,.451,-1.699)],
       [1.35,1.341,1.086,.625,0],[.532,.841,.753,.551,0],[0,.136,1],
       [c.umber,c.rust,c.copper,end],c.umber,c.red);
    S.gilt(.52).strip([t(.47,-.173,.093),t(.634,-.23,.161),t(.81,.014,-.442),t(1,.456,-1.697)],
       [.021,.076,.051,0],[.064,.063,.132,0],[0,.46,1],c.honey,c.flame,c.gold);
 }else if(row===1){
    const z=.281+h*.516;
    const spine=[t(0,-.061,.12),t(.238,-.12,1.021),t(.549,.173,1.281),t(.832,.347,z),t(1.098,.072,z-.677)];
    const bright=i%3===0?c.light:c.gold;
    S.strip(spine,[.843,1.448,1.347,.68,0],[.801,1.021,1.09,.661,0],[0,.011,1],
       [c.rust,c.copper,c.flame,c.honey],c.red,bright);
    S.gilt(.33).strip([t(.203,-.171,2.036),t(.548,.159,2.382),t(.811,.359,z+.691),t(1.098,.072,z-.64)],
       [0,.122,.081,0],[.012,.112,.057,0],[0,.463,1],c.wheat,c.copper,c.light);
    S.gilt(.08).strip([t(.286,.26,1.537),t(.518,.97,1.461),t(.787,.998,1.056),t(1.049,1.066,.169)],
       [.235,.532,.46,0],[.261,.377,.211,0],[.23*d,.192,1],c.copper,c.umber,c.honey);
 }else{
    const lift=.41+g*.607;
    const back=2.111-.77*Math.cos(a);
    S.strip([t(0,-.01,1.234),t(.301,0,back),t(.624,-.247,back+lift),t(.786,-.09,back+lift-.433),t(.989,.237,.713)],
       [.543,.917,.954,.693,0],[.713,.78,.616,.347,0],[0,0,1],
       [c.umber,c.red,c.copper,c.honey],c.umber,c.flame);
    if(i%3===0)S.gilt(1.36).badge(.125*d,spire-.97,back+lift+.379,.153,.38,.155,c.gold,c.honey);
 }
}
function orielSunWheel(S){
 const c=orielInk;
 // A hollow bronze rail. Alternating bevels keep the circle round
 // in the distance and let the brushed surface catch the sun in motion.
 const pt=(t,r,z)=>[Math.sin(t)*r,Math.cos(t)*r,z];
 const rows=[[7.997,-.301],[7.878,.102],[8.004,.392],[8.616,.481],[8.81,.31],[8.88,-.24],[7.997,-.301]];
 S.gilt(1.07);
 for(let i=0;i<96;i++){
    const a=i*TAU/96,b=(i+1)*TAU/96;
    for(let j=1;j<rows.length;j++){
       const h=rows[j-1],k=rows[j];
       S.quad(pt(a,...h),pt(b,...h),pt(b,...k),pt(a,...k),[c.umber,c.honey,c.umber,c.gold,c.copper,c.umber][j-1]);
    }
 }
 for(const [r,w,col] of [[7.89,.053,c.light],[8.12,.036,c.honey],[8.56,.043,c.light],[8.997,.044,c.gold]]){
    S.gilt(1.215).hoop([0,0,.46],[0,0,1],r,w,col,72,4);
 }
 for(let i=0;i<60;i++){
    const a=i*TAU/60,large=!(i%5);
    S.at(0,0,0,0,0,-a).gilt(.738);
    if(!large){
       S.box(0,8.341,.52,.083,.286,.119,c.gold,c.honey);
       continue;
    }
    // Twelve kite-shaped hour posts, open in the centre.
    const pole=i%3===0;
    const tip=pole?11.19:10.081;
    const p=[0,7.429,.34],t=[0,tip,.135];
    for(const d of [-1,1]){
       const l=[.553*d,8.816,.484],r=[d*.245,8.917,.762];
       S.gilt(.886).tri(p,l,r,c.honey).tri(l,t,r,d===1?c.light:c.gold)
         .tri(l,p,[0,8.764,-.51],c.copper).tri(t,l,[0,8.764,-.51],c.umber);
       S.gilt(1.375).line([p,l,t],[.029,.066,.009],c.light,4);
       S.gilt(.951).line([[0,7.67,.601],[d*.513,8.799,.718],[0,9.49,.519]],
          [.014,.023,.009],c.gold,4);
    }
    S.gilt(1.475).badge(0,8.66,.773,.171,.396,.113,c.foam,c.sea);
 }
 S.reset();
}
function orielMane(g){
 for(let r=0;r<3;r++){
    const n=r===0?24:18;
    for(let i=0;i<n;i++){
       g.joint('mask','ray'+r+'p'+i,0,0,0,S=>orielLock(S,i,r));
    }
 }
 g.joint('mask','escapement',0,0,-1.74,orielSunWheel);
 g.joint('mask','halo',0,0,-2.578,S=>{
    const c=orielInk;
    S.gilt(1.846).hoop([0,0,0],[0,0,1],9.439,.021,c.light,80,4)
      .hoop([0,0,0],[0,0,1],9.679,.052,c.honey,80,4);
    for(let i=0;i<12;i++){
       S.at(0,0,0,0,0,-i*TAU/12);
       S.badge(0,9.621,.05,.31,.543,.076,c.light,c.gold);
       if(i%2===0)S.gilt(.633).hoop([0,9.621,0],[0,0,1],.411,.064,c.gold,10,4);
    }
 });
}
function orielHour(g){
 g.joint('root','hour',0,0,0,S=>{
    const c=orielInk;
    S.gilt(.534).jewel(0,0,-.056,1.411,1.411,.562,c.pitch,16,5)
      .gilt(1.149).hoop([0,0,.047],[0,0,1],1.35,.16,c.honey,21,5)
      .gilt(1.675).hoop([0,0,.424],[0,0,1],1.051,.069,c.light,21,4);
    for(let i=0;i<4;i++){
       S.at(0,0,0,0,0,-i*TAU/4);
       S.gilt(1.369).badge(0,1.381,.442,.389,.816,.157,c.light,c.honey);
    }
    S.reset().gilt(2.39).wash(-2).badge(0,0,.64,.632,1.127,.356,c.white,c.foam);
    S.badge(0,0,.617,1.086,.399,.36,c.foam,c.sea);
 });
 g.joint('root','key',0,0,0,S=>{
    const c=orielInk;
    S.wash(-2).gilt(1.644).hoop([0,0,0],[0,0,1],1,.017,c.foam,32,4);
    for(let i=0;i<8;i++){
       S.at(0,0,0,0,0,-i*TAU/8);
       S.tri([-.068,1.192,.01],[.068,1.192,.01],[0,.905,.01],c.ice);
    }
 });
}
