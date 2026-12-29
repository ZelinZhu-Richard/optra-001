/* The post dragon's head is a swept paper shell, with a separate
   hinged lower jaw. Two swept antlers and a ruff resemble the tips of
   writing brushes. The large dark eyes turn towards the courier. */
function vermMask(s){
 const {sumac,ox,red,scarlet,peach,gold,light,honey,dark,navy,pine,jade,rose,milk,cream,indigo,black,mint}=vermInk;
 vermBody(s,[
    [-.37,-3.37,3.48,2.33],[1.38,-1.12,4.14,4.32],[3.87,.46,5.18,5.27],
    [6.43,.72,5.12,4.75],[8.15,.66,4.35,3.72],[9.88,.5,3.21,2.48],
    [12.83,.22,2.98,1.99],[14.28,.37,3.39,2.04],[15.79,.52,2.76,1.57],[16.4,.42,1.98,1.13]
 ],[scarlet,red,scarlet,red,ox,sumac,gold,cream,dark],20);
 // A folded brow leads from the crown to the two nostrils.
 vermBody(s,[[8.04,2.86,.14,.17],[9.55,2.29,1.53,1.31],[11.83,1.59,1.31,1.24],
   [13.79,1.89,1.16,.92],[15.17,1.89,1.07,.43]], [gold,red,scarlet,ox,red],10);
 vermBody(s,[[13.26,1.35,2.16,.75],[14.48,1.72,3.17,1.31],[15.62,1.66,3.14,1.28],
    [16.84,1.19,2.57,1.09],[17.31,.9,1.84,.64]], [pine,jade,pine,navy,black,gold],12);
 // Paper teeth disappear into the lower lip with every bite.
 for(const sign of [-1,1]){
    const v=(x,y,z,...r)=>[x,y,z*sign,...r],mirror=path=>path.map(q=>v(...q));
    const stroke=(p,c,k)=>vermRod(s,mirror(p),c,k);
    const brush=(a,b,c,w,h,p,n)=>vermPlume(s,v(...a),v(...b),v(...c),w,sign*h,p,n);
    stroke([[10.4,-.78,2.35,.52],[10,-1.83,2.58,.43],[9.13,-2.66,2.66,0]],[milk,cream,milk],6);
    stroke([[14.8,-.34,2.04,.51],[14.51,-1.4,2.37,.45],[13.63,-2.69,2.62,0]],[milk,cream,milk],7);
    for(let i=0;i<4;i++)stroke([[10.96+.64*i,-.85,2.02,.33],[10.7+i*.64,-1.73,2.02,0]],[cream,milk],5);
    stroke([[6,-.87,4.77,.21],[8.34,-.99,4.1,.24],[10.11,-.82,3.08,.18],
        [12.81,-.65,2.86,.186],[14.69,-.43,3.12,.185],[16.24,-.31,2.35,.061]],
      [gold,light,gold,honey],6);
    stroke([[5.63,-.651,4.72,.33],[8.12,-1.44,3.9,.43],[10.6,-1.23,2.77,.258],
       [13,-1.02,2.54,.21],[15.16,-.8,2.64,.151],[16.31,-.47,2.08,.02]],[dark,black,black],5);
    // Rounded flared nostril, with a black paper curl and gold rim.
    jewel(s,15.83,2.11,1.83*sign,1.04,.98,1.065,jade,pine,9);
    stroke([[15.67,2.76,1.39,.16],[16.21,2.93,1.81,.174],[16.64,2.77,2.24,.15],
       [16.74,2.29,2.52,.1],[16.62,1.91,2.51,0]],[light,gold,cream],6);
    jewel(s,16.332,2.546,2.088*sign,.59,.491,.573,black,navy,7);
    stroke([[14.78,2.23,2.51,.31],[14.17,2.83,3.38,.29],[12.71,2.12,3.55,.06]],[gold,honey,light]);
    // Carved gold inlays and the red scale below each eye.
    brush([9.66,1.29,3.24],[10.76,1.39,3.09],[13.4,.46,3.21],.49,.33,[jade,pine,gold,navy]);
    brush([9.42,.39,3.51],[10.44,.29,3.33],[12.83,-.24,3.14],.31,.38,[scarlet,red,gold,ox]);
    brush([10.01,1.67,2.91],[11.81,1.36,2.84],[13.46,1.74,2.93],.26,.19,[milk,gold,gold,honey]);
    brush([8.39,.37,4.52],[6.11,-.45,5.45],[1.17,.41,7.66],1.02,.8,[milk,cream,gold,honey]);
    brush([9.01,.15,3.97],[6.31,-1.37,5.42],[2.01,-.74,7.48],.84,.85,[gold,honey,light,red]);
    brush([8.04,-1.28,3.97],[5.32,-2.63,5.18],[1.02,-3.38,6.64],.91,.69,[milk,cream,gold,ox]);
    brush([7.46,-1.62,4.14],[5.16,-3.65,4.4],[1.82,-5.44,5.65],.83,.64,[jade,pine,gold,navy]);
    // Eyebrows sweep far past the temple.
    brush([9.66,2.44,3.57],[7.05,4.34,4.68],[.53,5.59,6.75],1.21,1.04,[scarlet,red,gold,ox]);
    brush([9.89,2.62,3.8],[7.49,4.42,5.16],[3.52,5.47,6.25],.56,.58,[light,gold,milk,honey]);
    brush([9.13,3.14,4.15],[7.36,4.99,4.26],[5.96,6.81,3.97],.56,.59,[gold,honey,light,red]);
    brush([7.51,4,4.87],[5.51,4.73,5.73],[2.16,6.99,6.41],.81,.7,[milk,cream,light,gold]);
    brush([7.02,4.1,4.53],[4.72,4.01,6.26],[.22,4.47,7.54],.62,.69,[gold,red,cream,ox]);
    // A high branching antler. Blunt gold cuffs at the roots.
    const horn=[gold,light,gold,honey,honey,gold,cream];
    stroke([[4.7,3.31,2.78,1.13],[3.19,6.17,3.11,.84],[2.05,8.27,3.88,.69],
       [-1.42,9.23,5.05,.52],[-3.48,9.76,5.23,.41],[-6.44,12.63,5.58,0]],horn,7);
    stroke([[2.09,7.93,3.86,.48],[1.8,10.28,3.88,.34],[2.86,12.72,4.06,0]],horn,7);
    stroke([[-1.87,9.38,4.97,.43],[-2.48,11.28,4.94,.27],[-1.97,12.77,5.12,0]],horn,6);
    stroke([[-2.27,9.5,5.16,.386],[-4.48,9.24,6.21,.21],[-6.9,10.19,6.71,0]],horn,6);
    stroke([[4.32,4.47,2.95,1.13],[3.72,5.48,3.01,1.08]],[pine,jade],9);
    stroke([[3.85,5.18,3.03,1.177],[3.65,5.58,3.15,1.081]],horn,9);
    brush([3.17,1.87,4.58],[.47,3.61,6.07],[-3.15,7.56,8.73],1.69,.87,[jade,pine,gold,navy]);
    brush([3.54,1.8,4.44],[.52,3.24,6.98],[-2.29,6.54,8.63],.95,.76,[rose,red,peach,ox]);
 }
 // The stamp on the brow faces forward.
 const plaque=(k,w,col)=>{
    const p=(a,b)=>[8.09-.82*a+k,4.19+.69*a+k,b];
    s.quad(p(w,0),p(0,w*.85),p(-w,0),p(0,-w*.85),col);
 };
 plaque(0,1.58,navy);plaque(.097,1.34,gold);plaque(.162,.96,pine);plaque(.215,.71,mint);
 jewel(s,8.49,4.62,0,.503,.518,.49,light,milk,7);
 for(let i=0;i<4;i++){
    const x=7.61-i*2.19,y=5.13-i*.42;
    vermPlume(s,[x,y,0],[x-1.6,y+1.81,0],[x-4.3-i*.47,y+4.55,0],.96,.69,
       i%2?[honey,red,gold,ox]:[scarlet,ox,gold,honey],[0,0,1]);
 }
}

function vermJaw(s){
 const {ox,sumac,red,scarlet,gold,honey,cream,milk,dark,black,rose,light,jade,pine}=vermInk;
 // Pivots about (6, -1.53, 0) in the skull.
 vermBody(s,[[-2,-.89,3.03,1.48],[1.24,-.99,3.91,1.77],[3.39,-.7,2.86,.97],
    [6.74,-.41,2.41,.74],[8.67,-.39,2.82,.89],[10.34,-.12,2.12,.61]],
    [black,dark,dark,gold,ox,red,honey,cream,cream],16);
 jewel(s,6.19,.33,0,3.84,.26,1.94,rose,red,10);
 for(const d of [-1,1]){
    const teeth=(x,h,r)=>vermRod(s,[[x,-.19,2.09*d,r],[x-.21,h*.71,2.31*d,.29],[x-.57,h,2.42*d,0]],[milk,cream],6);
    teeth(6.26,1.21,.35);teeth(9.32,1.84,.49);
    vermRod(s,[[1,-.28,3.64*d,.29],[3.21,-.14,2.84*d,.24],[7.09,.06,2.42*d,.165],[9.03,.22,2.62*d,.213],[10.24,.31,1.9*d,.098]],[gold,honey,light],6);
    for(let i=0;i<7;i++){
       const u=i/6,x=1.8+u*7.92;
       vermPlume(s,[x,-.76,2.33*d],[x-2.7,-2.46,3.35*d],[x-4.86,-4.45-u*1.44,(3.99-u*2)*d],
         .81,.43*d,i%2?[milk,cream,light,honey]:[gold,honey,light,ox]);
    }
 }
 for(let i=-2;i<=2;i++){
    const f=i/2;
    vermPlume(s,[8.88,-.33,f],[7.33,-2.58,f*2],[4.7,-7.69+1.44*Math.abs(f),f*3.56],
       .67,.66,i%2?[jade,pine,gold,sumac]:[milk,cream,gold,ox],[0,0,1]);
 }
}
function vermEye(centre,mat,sign){
 const {sumac,navy,pine,jade,gold,light,honey,black,milk,cream,mint,red}=vermInk;
 const side=new THREE.Group(),lid=new THREE.Group(),eyeball=new THREE.Group();
 centre.add(side);side.scale.z=sign;
 side.add(lid);lid.add(eyeball);
 lid.position.set(7.56,2.08,4.43);lid.rotation.order='YXZ';lid.rotation.set(-.139,.453,-.231);
 // Concentric turned paper cups. The inner cup is animated separately.
 function cup(s,rings,n=24){
    for(let j=0;j<n;j++){
       const p=(i,k)=>{
          const [r,z]=rings[i],a=(j+k)*TAU/n;
          return [r*Math.cos(a),.899*r*Math.sin(a),z];
       };
       for(let i=1;i<rings.length;i++){
          const row=rings[i],col=row[3]&&j%2?row[3]:row[2];
          if(row[0])s.quad(p(i-1,0),p(i-1,1),p(i,1),p(i,0),col);
          else s.tri(p(i-1,0),p(i-1,1),p(i,0),col);
       }
    }
 }
 vermCut(lid,mat,s=>{
    cup(s,[[2.38,-1.35],[2.48,-.26,sumac],[2.42,.028,navy],[2.33,.19,honey,gold],
       [2.18,.28,gold,light],[2.06,.22,navy],[1.92,.33,black],[1.67,.51,milk,cream],[1.4,.59,milk],[0,.61,cream]]);
    for(let j=0;j<7;j++){
       const a=3.7+.38*j,x=2.31*Math.cos(a),y=2.17*Math.sin(a);
       s.tri([x-.14,y,.21],[x+.14,y,.21],[x*1.09,y*1.09,.14],navy);
    }
 });
 vermCut(eyeball,mat,s=>{
    cup(s,[[1.47,.34],[1.48,.65,navy],[1.37,.74,black],[1.23,.79,pine],
       [1.119,.84,jade,mint],[1.055,.87,jade],[1,.89,navy],[.92,.991,black],[0,1.07,black]]);
    jewel(s,.36,.487,1.111,.373,.359,.095,milk,0xffffff,8);
    jewel(s,-.419,-.382,1.039,.139,.129,.081,light,cream,6);
    s.tri([-.42,.704,1.012],[-.65,.308,.995],[-.754,.639,.936],jade);
 });
 return (t,q)=>{
    const phase=lineWrap(t+1.67,5.84);
    const wink=Math.max(0,1-Math.abs(phase-1.17)/.135);
    lid.scale.y=Math.max(.047,1-wink*wink*1.54);
    const near=1-ss(18,85,Math.hypot(q.u-6,q.h-1,q.v));
    const along=(q.u-7.56)*.899-(q.v*sign-4.43)*.437;
    eyeball.position.x=.217+.149*Math.sin(t*.79)+near*clamp(along*.063,-.671,.18);
    eyeball.position.y=.014+.054*Math.cos(t*1.05)+near*clamp((q.h-2)*.087,-.286,.325);
 };
}
function vermRuff(s){
 const {gold,red,honey,peach,cream,milk,light,navy,jade,ox,scarlet,pine,indigo}=vermInk;
 const shades=[[scarlet,red,gold,ox],[gold,honey,light,red],[jade,pine,gold,navy],
    [milk,cream,gold,honey],[ox,indigo,peach,navy]];
 for(let i=0;i<22;i++){
    const a=TAU*(i+.5)/22,v=Math.sin(a),h=Math.cos(a);
    const k=(i<11?i:21-i),reach=[9,6,10,5,7][k%5],span=7.2+hash2(k,123)*2.7;
    const p=(x,r,c=0)=>[x,-.67+r*h+v*c,r*v-h*c];
    vermPlume(s,p(4.47,4.19),p(.59,5.97,.38),p(1-reach,span,.15),
        1.46,1.29,shades[k%5],[0,v,-h]);
    vermPlume(s,p(4.25,4.68),p(1.94,5.46,-.91),p(1-reach*.88,span*.88,-1.58),
        .811,.91,shades[(k+1)%5],[0,v,-h]);
 }
}
function vermFace(parent,mat){
 const neck=new THREE.Group(),face=new THREE.Group();
 parent.add(neck);neck.add(face);
 const whiskers=vermWhiskers(face);
 vermCut(neck,mat,vermCollar);
 face.position.x=9.2;
 const jaw=vermCut(face,mat,vermJaw,6,-1.53,0);
 vermCut(face,mat,vermMask);
 const ruff=vermCut(face,mat,vermRuff);
 const eyes=[vermEye(face,mat,-1),vermEye(face,mat,1)],local={};
 function pose(q,t,bow=0){
    vermPlace(neck,q);
    lineAxes(q,P.x,P.y,P.z,local);local.u-=face.position.x;
    whiskers(t,bow);
    const rest=CALM?.33:1;
    face.rotation.y=(.083*Math.sin(.89*t)+.031*Math.cos(t*1.542))*rest;
    face.rotation.z=(.046+.084*Math.sin(1.413*t))*rest;
    face.rotation.x=.041*Math.cos(.811*t)*rest;
    face.position.y=-.29+.365*rest*Math.sin(t*1.541-.59);
    jaw.rotation.z=-.149-.083*Math.sin(2.28*t)-.127*Math.pow(.5+.5*Math.cos(t*1.38),5);
    ruff.rotation.x=.062*Math.sin(t*1.717);
    ruff.rotation.z=-.278*bow;
    for(const turn of eyes)turn(t,local);
 }
 return {neck,face,jaw,pose};
}
