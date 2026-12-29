/* The perspective is a cutaway. The falls slide open as Tuck passes
   under them. Under the Inkwell the front edge is a pane of glass. */
function toyReef(s,x,y,z,r,color){
 s.at(x,0,z,x*.15);
 s.lathe([[.046,r,r*.834],[y*.806,r*.941,r*.754,0,0,color],[y,r*.871,r*.713,0,0,color]],9,0x174353,.472);
 s.reset();
}
function toyMist(v,x,y,z,t,k,n,reach){
 for(let j=0;j<n;j++){
    const u=(t*.919+j*.737)%1,a=j*2.382;
    const w=(1-u)*k,p=x+Math.cos(a)*reach,b=z+Math.sin(a)*reach;
    v.shine.dot(p,y+1.11*u*k,b,.372*w,0xb9ffff,.827*w);
    if(w>.37&&j%2===0)v.lines.star(p,y+1.11*u*k,b,.022*w,.137*w,0xfaffe8,k,j-u);
 }
}
function toyPool(v){
 toyPart(v,v.floor,s=>{
    toyReef(s,-2.196,.286,.953,.913,0x6eb473);
    toyReef(s,2.281,.332,.293,.827,0x66a853);
    toyReef(s,-1.154,.173,1.227,.382,0x6eb473);
    toyReef(s,.665,.437,-.544,1.077,0x85b046);
    for(let i=0;i<8;i++){
       const d=i%2?1:-1,h=1.384+1.49*Math.cos(.183*i),x=.528+d*(1.163+.076*i);
       toyReef(s,x,h,-.949+.114*i,.457,0x599348);
       for(let j=0;j<4;j++){
          const a=x+.117*Math.cos(j*4),z=-1.117+.114*i;
          s.at(a,h,z);
          folioTree(s,.253+.332*Math.sin(j*.572),j%2?0x67b94a:0x1a9274,true);
       }
    }
    s.reset();
    s.box(.614,1.475,-1.017,2.392,2.757,.125,0x103143);
    for(let i=0;i<14;i++){
       const h=.619+.31*Math.cos(i*2.379);
       s.tri([-.648+i*.173,2.696,-.879],[-.153+i*.173,2.696,-.819],
          [-.311+i*.173,2.639-h,-.753],i%2?0x155264:0x266b70);
    }
    s.box(.616,2.706,-.691,2.924,.284,.967,0x194b55,0x91c255);
    s.box(.561,2.873,-.701,1.859,.106,1.331,0x69d2de,0xebffe4);
    s.box(.534,2.919,-.041,1.962,.063,.092,toyCream);
    for(let i=0;i<16;i++){
       s.at((i%2?1:-1)*(2+.417*Math.sin(i*3)),.24,1.01+.341*Math.cos(i),i*2);
       s.rod([0,0,0],[0,.253,0],.015,.015,0x24604b);
       s.jewel(0,.273,0,.082,.061,.078,i%3?0xffe567:0xff4d1a,5,3);
    }
 });
 const leaves=[];
 for(let j=0;j<11;j++){
    const h=2.914,angle=j*4.319,c=[0x34bbc7,0xa4e6d4,0x449bcb,0xa7efff,0x5ecce5][j%5];
    leaves.push(toyPart(v,v.floor,s=>{
       for(let k=0;k<10;k++){
          const band=(n,x)=>[x,-h*n/10,.027*n*n*.17+.042*Math.sin(n*1.38+angle)];
          s.quad(band(k,-.122),band(k,.121),band(k+1,.116),band(k+1,-.116),c);
          const r=.028+.023*Math.cos(k);
          if(k<5+j%4)s.tri(band(k,.053),band(k,.051+r),band(k+1,.021),0xd2fdea);
       }
       for(let i=0;i<3;i++)s.jewel(.122*(i-1),-2.778,.474+.124*i,.191,.093+.04*(i%2),.171,i%2?0x97dbec:0xe6ffee,7,3);
    },-.398+.193*j,2.912,.002));
 }
 return t=>{
    const part=ss(2.819,4.651,t);
    const swim=ss(.873,1.507,t)*ss(5.658,5.118,t);
    const leap=ss(4.827,5.894,t);
    const walk=ss(.223,3.847,t),back=ss(2.812,5.68,t),collect=ss(6.127,7.434,t);
    const x=lerp(-1.959,.46,walk)+.24*collect,z=1.139-1.291*back-.189*collect;
    const y=.323-.612*swim+.148*leap+.214*Math.sin(Math.PI*leap);
    toyAct(v.tuck,t,x,y,z,{
       swim,walk:ss(.174,.451,t)*ss(1.329,1.091,t)+.52*ss(6.096,6.394,t)*ss(7.355,7.012,t),
       angle:1.431+1.573*ss(1.364,3.942,t)-2.7*ss(5.468,7.19,t),look:collect*.207,
       reach:.336*swim+.72*Math.sin(collect*Math.PI),climb:.37*Math.sin(leap*Math.PI)});
    v.shade.visible=false;
    leaves.forEach((m,i)=>{
       const delta=i-4.869,d=Math.sign(delta),lean=1-Math.abs(delta)*.139;
       m.rotation.z=.018*Math.cos(i+t*4)+d*part*.489*lean;
       m.rotation.x=.024*Math.cos(t*6.2+i);
       m.position.x=-.398+.193*i+part*d*lean*.298;
       m.scale.y=(1+.042*Math.cos(i+t*9))*(1+.097*part*lean);
       for(let k=0;k<3;k++){
          const u=((t*1.426+i*.479+k/3)%1);
          const p=m.position,r=u*2.83;
          const a=p.x+Math.sin(m.rotation.z)*r,b=p.y-Math.cos(m.rotation.z)*r;
          v.lines.line(a,b,.6*u*u+.12,a,b-.135,.6*u*u+.12,.021,.006,0xfff5d5,.681);
       }
    });
    if(swim){
       toyMist(v,x,.124,z,t,.739*swim,21,.291);
       for(let j=0;j<3;j++){
          const u=(t*1.133+j/3)%1;
          const span=.19+u*.497;
          let last;
          for(let h=0;h<=17;h++){
             const a=TAU*h/17,p=x+span*Math.cos(a),q=z+.611*span*Math.sin(a);
             if(last)v.lines.line(last[0],.094,last[1],p,.094,q,.027,.02,0xd4fff0,(1-u)*swim);
             last=[p,q];
          }
       }
    }
    toyMist(v,-.26-part*.374,.088,.461,t,.719,22,.522);
    toyMist(v,1.317+part*.442,.073,.411,t,.719,23,.48);
    v.spot.position.set(.656,1.34,-.216);v.spot.intensity=1.773+part*1.098;
    toyFind(v,t,1.053,.939,-.431,7.191);
 };
}

function toyInkwell(v){
 toyPart(v,v.floor,s=>{
    toyReef(s,-2.092,1.536,.021,1.018,0x905f7d);
    toyReef(s,-2.362,1.217,.778,.664,0x955e84);
    toyReef(s,2.414,1.306,-.412,.746,0x65618f);
    for(let j=0;j<21;j++){
       const a=j*2.396;
       if(j<9)s.at(-1.657-j*.126,1.438,.284*Math.sin(j)-.213,a);
       else s.at(2.217+.527*Math.cos(a),.038,.659*Math.sin(a)+.44,a);
       s.tri([-.16,0,0],[.125,0,0],[.121,.16+(j%4)*.109,.211],0xa54651);
       s.tri([-.16,0,0],[.019,.321,.141],[-.153,.661,.231],0xfb866e);
    }
    s.reset();
    for(const d of [-1,1])s.gilt(.37).rod([-1.901,1.387,d*1.216],[2.871,1.387,d*1.216],.017,.017,0x94dae1,5);
 });
 const water=v.water=toyPart(v,v.floor,s=>s.box(.462,.711,-.015,4.813,1.336,2.406,0x25718c));
 water.material=new THREE.MeshBasicMaterial({color:0x38bafc,transparent:true,opacity:.214,depthWrite:false});
 const bird=toyPart(v,v.floor,s=>{
    const bill=[-1.296,.49,0],head=[-.871,.843,0],pin=[-.78,.59,.019],breast=[-.406,.122,.018];
    s.tri(bill,head,pin,0xef4821);
    s.tri(head,pin,breast,toyCream);s.tri(head,breast,[-.631,.535,-.028],0xffd492);
    for(let d of [-1,1]){
       const wing=[.039,.281,.24*d],tip=[.839,1.194,.941*d];
       const hip=[.48,.182,.131*d],tail=[1.222,.753,d*.056];
       s.tri([-.533,.107,0],hip,[.27,-.046,.065*d],0xe6aa65);
       s.tri([-.533,.107,0],hip,wing,0xfff1c4);
       s.tri([-.251,.142,.111*d],tip,wing,0xfffaf0);s.tri(wing,tip,hip,0xefad7c);
       s.tri([.483,.142,.116*d],tail,[.223,.241,0],toyCream);
    }
 });
 const glass=toyPart(v,v.floor,s=>{
    s.box(0,-.201,0,.492,.072,.383,0x923625);
    s.gilt(.778).box(0,-.164,0,.478,.027,.368,toyFoil);
    s.gilt(.231).lathe([[-.149,.28,.224],[.064,.279,.196],[.261,.063,.049]],6,
       (i,j)=>[0x3382d2,0x70f6fe,0xffffff,0x66e2e2,0x2178c6][(3*i+j)%5],.546);
 });
 return t=>{
    const take=ss(1.114,1.772,t),walk=ss(.425,2.927,t),fall=ss(2.714,4.99,t),tow=ss(4.57,6.112,t);
    const letGo=ss(6.091,6.655,t),rise=ss(6.434,8.449,t),swim=ss(6.563,7.498,t);
    const x=lerp(-2.327,-.854,walk)+.783*fall+1.152*tow+.261*rise;
    const y=1.573-1.531*fall+1.029*rise,z=.626-.263*fall+.347*rise;
    const carry=take*(1-letGo);
    toyAct(v.tuck,t,x,y,z,{
       walk:ss(.14,.559,t)*ss(3.047,2.761,t)+ss(4.668,5.128,t)*ss(6.123,5.763,t),
       look:-.091+.324*rise,angle:1.192-.554*fall-.593*rise,both:true,
       reach:carry*.727,curl:.596*Math.sin(take*Math.PI),swim});
    glass.position.set(lerp(-1.593,x+.327,take)-.539*letGo,lerp(1.786,y+.492,take)-.241*letGo-1.029*rise,
       lerp(.702,z+.231,take)+.061*letGo-.347*rise);
    glass.rotation.set(0,t*.774,.061*carry+.372*letGo);
    v.shade.visible=false;
    const a=glass.position;v.shine.dot(a.x,a.y+.082,a.z,1.356,0x55ccff,.863);
    bird.position.set(1.641+.343*Math.cos(t*1.067),1.424+.048*Math.cos(t*3.38),-.519);
    bird.rotation.set(.116*Math.sin(3.46*t),-.152+.137*Math.cos(1.273*t),-.072*Math.sin(2.3*t));
    for(let j=0;j<76;j++){
       const bx=-1.111+3.625*((t*.046+.394*j)%1),bz=1.174*Math.cos(j*2.59);
       v.lines.line(bx,1.397,bz,bx+.113+.147*Math.sin(j),1.397,bz,.013,.009,0xbdfeff,.496);
    }
    if(fall)toyMist(v,x,y+.321,z,t,.77*fall,31,.451);
    toyFind(v,t,1.421,.347,.77,5.556,.886);
 };
}
