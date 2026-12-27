/* A print is centred on the hinge it belongs to. The sixteen street
   meshes are four reusable sheets. Stonework for each harbour moves
   in one rigid piece. The raised paint on a crease is cosmetic. */
const crewPleatDeep=0x163445,crewPleatRed=0xc83926,crewPleatStone=0xe1c18f;
function crewPleatSeal(S,x,y,z,r,ink,lit=0,angle=0){
 const pts=(u,v)=>[x+r*(u*Math.cos(angle)-v*Math.sin(angle)),y,z+r*(v*Math.cos(angle)+u*Math.sin(angle))];
 const hi=pts(.73,0),low=pts(-.7,0),l=pts(0,-.543),m=pts(0,.543),m2=pts(-.23,.04);
 S.gilt(lit).tri(l,hi,m2,crewFoil).tri(hi,m,m2,crewGold);
 S.tri(m2,low,l,ink).tri(m2,m,low,crewOld).gilt(0);
}
function crewPleatLantern(S,x,y,z,r,c,high=true){
 S.reset().at(x,y,z);
 const n=high?8:6;
 S.gilt(1.762).lathe([[-.97*r,.563*r],[-.63*r,r],[.51*r,r],[.91*r,.53*r]],n,(j,i)=>i===2?c:crewGold);
 if(high){
    S.gilt(.34);
    for(let i=0;i<4;i++){
       const a=i*Math.PI*.5;
       S.rod([r*Math.cos(a),-.669*r,r*Math.sin(a)],[r*Math.cos(a),.58*r,r*Math.sin(a)],r*.06,r*.06,crewPleatDeep,4,false);
    }
 }
 S.gilt(.82).lathe([[-1.73*r,.04*r],[-1.007*r,.343*r],[-.91*r,.56*r]],n,crewPleatRed);
 S.gilt(.4).lathe([[.779*r,.731*r],[.935*r,.691*r],[1.31*r,.193*r]],n,crewPleatDeep);
 S.reset();
}
function crewPleatString(S,A,B,dip,count,col,high=true){
 const line=[];
 for(let n=0;n<=count;n++){
    const t=n/count,p=crewLerp3(A,B,t);
    p[1]-=4*dip*t*(1-t);line.push(p);
    if(n&&n!==count){
       const [x,y,z]=p;
       if(n%2)crewPleatLantern(S,x,y-.42,z,.285,n%4===1?0xffbf59:col,high);
       else{
          const size=.491,tint=n%3?col:crewPaper;
          S.stock('cloth').quad([x-size*.7,y,z-size*.37],[x+size*.768,y,z+size*.24],
             [x+size*.801,y-.61,z+size*.521],[x+.041,y-.968,z+.387],tint);
       }
    }
 }
 S.reset().line(line,.037,crewMidnight,4);
}
function crewPleatPage(S,b,high){
 const p=CREW_PLEAT,w=p.span,h=p.half,n=crewPleatDeep,ivory=0xffe3b6;
 S.reset().stock('wood').box(0,-.214,0,w,.428,h*2,n,0xe4c79d);
 S.stock().quad([-w*.5,.012,-h+.63],[-w*.5,.012,h-.63],[w*.5,.012,h-.63],[w*.5,.012,-h+.63],b.cloth);
 for(const d of [-1,1]){
    for(const [z,l,c] of [[h-.741,.241,b.ink],[h-.189,.31,n],[h-.407,.083,crewGold]]){
       S.box(0,-.067,z*d,w,.172,l,c);
    }
    // Red edges and round inset seals hint at the arms below.
    S.gilt(.47).rod([-w*.501,-.73,d*(h-.29)],[w*.501,-.73,d*(h-.29)],.587,.587,b.ink,7,false);
    for(let j=-2;j<=2;j++){
       const x=2.38*j;
       S.at(x,-.696,(h+.269)*d,0,Math.PI/2);
       S.gilt(.513).lathe([[-.16,.283],[.044,.393],[.158,.234]],7,(i,k)=>k>1?crewFoil:crewOld);
       S.reset();
       if(high)S.tri([x-.873,.038,3.98*d],[x,.038,4.426*d],[x+.872,.038,3.98*d],crewPaint(b.ink,1.037));
    }
    for(const k of [-1,1]){
       const x=k*(w*.5-.14);
       S.gilt(.183).box(x,.006,2.44*d,.188,.026,5.77,b.ink);
       if(high)for(let j=1;j<=5;j++)S.box(x,.037,j*.941*d,.198,.035,.327,ivory);
    }
    if(high){
       S.gilt(.36).rod([-w*.5,-.012,h*d],[w*.5,-.012,h*d],.123,.123,crewGold,5,false);
       S.reset();
       for(const k of [-1,1]){
          S.tri([k*4.7,.031,d*3.931],[k*5.3,.031,d*3.946],[k*5.3,.031,d*1.589],b.ink);
       }
    }
 }
 S.reset().gilt(.261).ring(16,2.465,.034,2.32,.034,b.ink,b.ink);
 S.gilt(.884).ring(16,2.21,.034,2.142,.034,crewFoil,crewGold);
 S.stock().gilt(0).disc(22,1.925,.039,b.ink);
 crewPleatSeal(S,0,.047,0,1.742,crewPleatDeep,.741);
 for(const j of [-1,1]){
    S.gilt(.12).tri([3.78*j,.033,-.628],[4.931*j,.033,0],[3.78*j,.033,.628],b.ink);
 }
 return S.reset();
}
function crewPleatTile(S,shape,h,color,pad=0){
 const a=shape.map(([x,z])=>[x,h,z]);
 if(pad){
    for(const p of a){
       const r=Math.hypot(p[0],p[2]);p[0]*=1+pad/r;p[2]*=1+pad/r;
    }
 }
 for(let j=1;j<a.length-1;j++)S.tri(a[0],a[j+1],a[j],color,6);
 return S;
}
function crewPleatRibbon(S,shape,h,lo,hi,dye){
 const get=k=>shape.map(([x,z])=>{
    const w=1+k/Math.hypot(x,z);return [x*w,h,z*w];
 });
 crewBand(S,get(lo),get(hi),dye);return S;
}
function crewPleatPlinth(S,shape,h,wall,top,cornice){
 let old=null;
 for(const [y,pad,c,k,g] of [[-h,-.79,0],[Math.min(-1.158,-h+.612),-.146,crewPleatDeep,2],[-1.13,0,wall,2],
       [-1.054,.231,crewGold,0,.51],[-.483,.314,cornice,3],[-.388,.402,crewGold,0,.83],
       [-.13,.418,crewMidnight,0],[-.026,.241,cornice,0],[0,0,top,0]]){
    const row=shape.map(([x,z])=>{
       const w=1+pad/Math.hypot(x,z);return [x*w,y,z*w];
    });
    if(old)crewBand(S.gilt(g||0).stock(k),old,row,c);old=row;
 }
 S.gilt(0).stock('paving');
 crewPleatTile(S,shape,0,top);
 crewPleatRibbon(S.stock(),shape,.016,-.866,-.221,cornice);
 crewPleatRibbon(S.gilt(.846),shape,.019,-1.045,-.978,crewGold);
 return S.reset();
}

function crewPleatHub(S,town,high){
 const shape=town.quay.poly,ink=crewPleatDeep;
 crewPleatPlinth(S,shape,8.47,0x2c5263,0xe2c499,ink);
 // Inlaid wayfinder. Eight brass knuckles around the inner iris
 // foreshadow the armature beneath the water.
 S.gilt(.32).ring(42,16.93,.018,16.013,.018,ink);
 S.gilt(.827).ring(42,16.21,.023,16.32,.023,crewGold);
 S.gilt(0).disc(36,9.873,.019,0x174962);
 S.gilt(.67).ring(36,9.86,.022,9.553,.022,crewGold,crewFoil);
 for(let j=0;j<8;j++){
    const t=Math.PI*.25*j;
    const color=CREW_PLEAT_WARDS[j>>1];
    S.reset().at(0,0,0,t);
    const inner=3.31,r=j%2?12.3:15.41;
    S.tri([-2.114,.042,inner],[0,.042,r],[0,.042,inner],j%2?crewGold:color.cloth);
    S.tri([2.114,.042,inner],[0,.042,inner],[0,.042,r],j%2?crewOld:color.ink);
    if(high){
       for(const d of [-1,1]){
          S.gilt(.496).tri([d*1.37,.045,7.33],[0,.045,r-.29],[0,.045,6.09],d===1?0xaf6d30:crewGold);
       }
    }
    if(!(j%2))continue;
    S.box(0,.042,18.296,4.116,.126,2.476,ink);
    S.rod([0,-7.045,19.61],[0,.412,19.61],2.37,1.557,ink,8);
    S.gilt(.813).rod([0,.411,19.61],[0,.581,19.61],1.554,1.43,crewGold,8);
    const h=5.916;
    for(const d of [-1,1]){
       const A=[1.102*d,.351,19.1],B=[1.156*d,h,19.188];
       S.gilt(.113).rod(A,B,.184,.116,0x8d3131,6,false);
       S.gilt(.841).rod([A[0],h-.49,A[2]],[A[0],h+.074,A[2]],.216,.141,crewGold,6);
    }
    S.gilt(.244).box(0,h-.9,19.181,3.165,.21,.31,ink);
    S.box(0,h-.22,19.181,4.989,.224,.668,ink,crewGold);
    S.stock('cloth').quad([-.846,h-.912,19.1],[.846,h-.912,19.1],[.846,2.09,19.1],[-.846,1.838,19.1],color.ink);
    S.stock().gilt(1.416).badge(0,3.58,19.161,.511,.736,.094,crewFoil,color.trim);
    const p=crewPleatPoint({dx:Math.sin(t),dz:Math.cos(t)},19.19);
    crewPleatLantern(S,p.x-CREW_PLEAT.x,h+.618,p.z-CREW_PLEAT.z,.777,color.trim,high);
 }
 S.reset().gilt(.496).ring(16,4.86,.059,4.29,.059,0x182d3b);
 S.gilt(.614).ring(16,4.42,.065,4.294,.065,crewGold);
 S.gilt(.13).disc(32,4.291,.064,crewMidnight);
 for(let k=0;k<8;k++){
    const a=k*Math.PI/4;
    S.at(0,0,0,a).gilt(.481);
    S.tri([0,.066,0],[.021,.066,4.174],[2.954,.066,2.978],k%2?0x813b33:crewPleatRed);
    S.gilt(.87).rod([0,.064,1.99],[0,.064,4.163],.061,.024,crewGold,4,false);
 }
 S.reset().gilt(.326).disc(16,1.822,.093,crewPleatDeep);
 crewPleatSeal(S,0,.112,0,2.181,crewPleatRed,1.11,Math.PI*.5);
 return S.reset();
}
function crewPleatMesh(v,S,label,x,y,z,yaw=0){
 const mesh=crewTownMesh(v,S,label);
 mesh.position.set(x,y,z);
 mesh.rotation.set(0,-yaw,0,'YXZ');
 return mesh;
}
function crewPleatDraw(v){
 const p=CREW_PLEAT,t=v.field.pleat,high=v.level>0;
 const hub=crewPleatMesh(v,crewPleatHub(new CrewMason(),t,high),'Pleat · The seal',p.x,p.y,p.z);
 const ports=[];
 for(const b of t.wards){
    const S=crewPleatPage(new CrewMason(),b,high),first=crewPleatMesh(v,S,b.name+' · Leaf',0,0,0);
    const leaves=[first];
    for(let j=1;j<4;j++){
       const mesh=first.clone();
       v.sc.add(mesh);leaves.push(mesh);
    }
    const pier=crewPleatMesh(v,crewPleatSquare(new CrewMason(),b,high),b.name,0,0,0,b.yaw);
    const port={leaves,pier};
    if(b.i>0){
       // Raise the lanterns out of frame for close fights and the two puzzle boards.
       const wire=new CrewMason();
       crewPleatString(wire,[-11.637,7.313,10.933],[-11.637,7.313,-10.933],1.921,12,b.ink,high);
       port.wire=crewPleatMesh(v,wire,b.name+' · Lanterns',0,0,0);
       pier.add(port.wire);
    }
    if(b.i===0){
       port.kites=crewPleatMesh(v,crewPleatKites(new CrewMason(),b,high),'Kite Mill · Eight sails',7.67,b.mast.y-p.y-1.589,0);
       pier.add(port.kites);
    }
    if(b.i===3){
       port.clock=crewPleatMesh(v,crewPleatOrrery(new CrewMason(),b,high),'Gilt House · Seven nights',6.038,b.mast.y-p.y,0);
       pier.add(port.clock);
    }
    ports.push(port);
 }
 v.pleat={hub,ports};
 crewPleatPose(v,0);
}
function crewPleatPose(v,time){
 const {ports}=v.pleat;
 for(const b of v.field.pleat.wards){
    const r=ports[b.i];
    if(r.kites)r.kites.rotation.x=time*.343+.076*Math.sin(time*.53);
    if(r.clock)r.clock.rotation.set(-.146*time,.158*Math.sin(time*.58),-.194,'XZY');
    if(r.fold!==b.open){
       r.fold=b.open;
       for(const s of b.panels){
          const j=s.hinge,mesh=r.leaves[j];
          mesh.position.set(s.x,s.y,s.z);
          mesh.rotation.set(0,-b.yaw,(j%2?-1:1)*b.theta,'YXZ');
       }
       r.pier.position.copy(b.base);
    }
 }
}
