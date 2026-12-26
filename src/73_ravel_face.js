/* Ravel's paired head fins roll in on themselves like the ends
   of a scroll. A brass cap and two lamp eyes peep out between them. */
function mantaFace(parent,material){
 const {dark,navy,night,deep,iris,blue,aqua,mint,cream,sun,foil,rust,rose,dusk,pale,ink}=rayPalette;
 const coat=new Sheet(false),eyes=[],tips=[];
 function lace(s,pts,scale=1){
    for(let i=0;i<pts.length-1;i++){
       const [x,y,z,h,w]=pts[i],[a,b,c,r,o]=pts[i+1];
       const corner=(tail,j)=>{
          const angle=j*TAU/8;
          return tail?[a+o*Math.cos(angle)*scale,b+r*Math.sin(angle)*scale,c]:
            [x+w*Math.cos(angle)*scale,y+h*Math.sin(angle)*scale,z];
       };
       for(let j=0;j<8;j++)s.quad(corner(0,j),corner(1,j),corner(1,j+1),corner(0,j+1),
          j===0||j===4?foil:j===1||j===2?blue:j>4?cream:dark);
    }
 }
 for(const d of [-1,1]){
    // Nose, ivory jaw and a band of luminous gills on either side.
    const left=(x,y,z)=>[d*x,y,z];
    const brow=left(0,1.04,10.29),bridge=left(1.18,1.34,9.71),sweep=left(3.97,.86,9.39);
    const tip=left(0,.19,10.74),point=left(3.27,-.09,9.68),jaw=left(0,-1.21,9.81);
    coat.tri(brow,bridge,sweep,goldLeaf(d));
    coat.tri(tip,brow,sweep,night).tri(tip,sweep,point,blue);
    coat.tri(brow,bridge,left(0,2.95,5.13),deep);
    coat.tri(sweep,left(3.81,2.01,5.57),bridge,navy);
    coat.tri(left(3.81,2.01,5.57),bridge,left(0,2.95,5.13),navy);
    coat.tri(tip,point,jaw,ink);
    coat.tri(left(0,-.857,10.34),left(3.81,-.014,9.52),jaw,pale);
    coat.tri(left(0,-.857,10.34),left(0,-.642,10.51),left(3.81,-.014,9.52),mint);
    coat.tri(jaw,point,left(4.87,-.682,5.81),cream);
    coat.tri(jaw,left(4.87,-.682,5.81),left(0,-2.11,1.35),0xbabac4);
    coat.tri(left(0,2.79,7.22),left(3.97,.94,9.43),left(1.48,1.68,9.91),sun);
    coat.tri(left(0,2.79,7.22),left(0,1.23,10.37),left(1.48,1.68,9.91),cream);
    for(let i=0;i<6;i++){
       const z=5.91-i*1.21;
       coat.plate(left(1.72,-1.718,z+.88),left(4.82,-.93,z-.35),left(3.52,-1.323,z+.49),.172,i%2?ink:navy,foil);
    }
    // Scroll horns curve outward, then turn towards the sky.
    const curl=[
       [3.27,-.34,7.2,1.08,1.16],[4.41,-.34,9.4,1.21,1.08],[5.192,-.39,10.96,.94,.89],
       [5.83,-.39,12.32,.81,.68],[6.19,-.12,13.74,.65,.54],[6.12,.48,14.56,.54,.47],
       [5.78,1.13,15.09,.28,.23],[5.31,1.83,15.14,.027,.048]
    ].map(([x,...v])=>[d*x,...v]);
    lace(coat,curl);
    for(let i=1;i<5;i++){
       const v=curl[i],z=v[2],h=v[3],w=v[4];
       const pt=(j,t)=>[v[0]+w*Math.cos(TAU*j/8)*1.11,v[1]+h*Math.sin(TAU*j/8)*1.11,z+t];
       for(let j=0;j<8;j++)coat.quad(pt(j,-.09),pt(j,.14),pt(j+1,.14),pt(j+1,-.09),i%2?sun:rose);
    }
    const eye=branch(parent,d*2.77,.574,9.954);
    eye.rotation.set(-.44,d*.265,-d*.219,'YXZ');
    const ir=new Sheet(false);
    const ring=(j,s,z)=>[s*Math.cos(j*TAU/16)*1.157,s*Math.sin(j*TAU/16)*.853,z];
    for(let i=0;i<16;i++){
       for(const [w,a,z,v,c] of [[1.35,1.22,-.288,.09,dark],[1.22,1.055,.09,.258,foil],
        [1.055,.971,.258,.314,rust],[.971,.729,.314,.441,ink],[.729,.551,.441,.473,mint],[.551,.462,.473,.51,pale]]){
          ir.quad(ring(i,w,z),ring(i+1,w,z),ring(i+1,a,v),ring(i,a,v),c);
       }
       ir.tri(ring(i,.462,.51),ring(i+1,.462,.51),[0,0,.58],ink);
    }
    ir.at(-.085,.148,.592).lump(.101,1,17,pale);
    const lens=new THREE.Mesh(sheetGeo(ir),material);eye.add(lens);
    const spark=gleam(mint,5.1,.6,eye);spark.position.z=.676;eyes.push({eye,spark});
    const plume=new Sheet(false);
    plume.plate([0,0,0],[d*4.63,3.19,-2.57],[d*1.62,.548,-3.78],.236,deep,aqua);
    plume.plate([0,.111,.12],[d*4.86,3.21,-2.56],[d*2.18,1.17,-1.92],.106,foil,rose);
    plume.plate([0,.06,.06],[d*2.771,2.61,-2.36],[d*.42,1.29,-2.41],.148,blue,mint);
    const fin=new THREE.Mesh(sheetGeo(plume),material);
    fin.position.set(d*3.31,1.616,7.92);parent.add(fin);tips.push({fin,d});
 }
 // The centre keel, star and gilt fin can be read in silhouette.
 for(const side of [-1,1]){
    const a=(x,y,z)=>[side*x,y,z];
    coat.tri(a(.09,2.23,-1.22),a(.72,2.04,-7.4),a(.02,6.43,-6.662),blue);
    coat.tri(a(.72,2.04,-7.4),a(.02,6.43,-6.662),a(.03,.86,-9.7),night);
    coat.tri(a(.029,6.52,-6.7),a(.76,2.31,-6.24),a(.61,2.667,-4.43),foil);
 }
 const hull=new THREE.Mesh(sheetGeo(coat),material);
 hull.castShadow=hull.receiveShadow=true;parent.add(hull);
 function goldLeaf(d){return d>0?sun:foil;}
 return (t,r,heal,blink,angry)=>{
    for(const {eye,spark} of eyes){
       eye.scale.y=.847-blink*.669-.233*angry;spark.material.opacity=(.304+.255*angry+.107*heal)*(1-blink);
    }
    for(const {fin,d} of tips)fin.rotation.z=d*(.169*Math.sin(t*2+.42)+heal*.239-angry*.388);
 };
}
function stormClasps(parent){
 const {dark,navy,blue,mint,cream,sun,foil,rust,rose,pale,ink}=rayPalette;
 const parts=[];
 const rim=new Sheet(false);
 // Enamel medallion, radial lugs, two opposing tie bars.
 rim.at(0,0,0,0,Math.PI*.5).ring(12,1.32,-.39,1.615,-.078,rust,sun)
    .ring(12,1.615,-.078,1.526,.25,sun,foil).ring(12,1.526,.25,1.24,.48,foil,cream)
    .ring(12,1.24,.48,1.14,.29,rust).disc(24,1.16,.29,navy);
 for(let i=0;i<12;i++){
    const f=i*TAU/12;
    rim.at(-1.45*Math.sin(f),1.45*Math.cos(f),.35,0,0,f).box(0,.22,0,.116,i%3===0?.8:.372,.197,foil,cream);
 }
 const g=sheetGeo(rim),lit=gossamer();
 const lock=new Sheet(false);
 lock.at(0,0,.34).slab([[0,1.19],[.297,.45],[.925,0],[.258,-.37],[0,-1.19],[-.23,-.46],[-.928,0],[-.32,.334]],.3,cream,rose);
 lock.at(0,0,.51).slab([[0,.81],[.448,0],[0,-.81],[-.448,0]],.2,rose,rust);
 lock.at(0,0,.65).slab([[0,.38],[.201,0],[0,-.38],[-.201,0]],.1,pale,cream);
 const geometry=sheetGeo(lock);
 for(const [i,pos] of stormCords.entries()){
    const base=branch(parent,...pos);
    base.rotation.x=-.328;
    const ring=new THREE.Mesh(g,lit),star=new THREE.Mesh(geometry,lit);
    base.add(ring,star);
    const halo=gleam(0xffbe3c,9.18,.83,base);halo.position.z=.928;
    parts.push({base,star,ring,halo});
 }
 return (q,t,pose,wings)=>{
    for(let i=0;i<3;i++){
       const {base,star,ring,halo}=parts[i],on=q.section===i&&!q.between&&!q.won;
       base.visible=i>=q.section&&(i!==q.section||on);
       if(!base.visible)continue;
       const pin=rayBuckle(pose,i,{},wings[i]?.nodes);
       base.position.set(pin.x,pin.y,pin.z);
       base.rotation.set(-.276,0,pin.roll,'ZXY');
       ring.rotation.z=.25*t*(i%2?-1:1);
       const k=on?1.243+.092*Math.sin(t*5.43)+q.hit*.698:.578;
       base.scale.setScalar(k);
       halo.material.opacity=on?.688+.143*Math.sin(t*7.23)+q.hit:0;
       star.visible=on;
    }
 };
}
