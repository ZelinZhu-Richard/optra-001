/* The bell above Windrow Shore. A strip wrapped around a logarithmic
   spiral widens with every chamber. Its trailing rim meets the inner
   edge of the next turn, even at the lip over the animal's eyes. */
const nacreInk={
 milk:0xfff5d1,silk:0xffdfb5,salt:0xfff6eb,jade:0x16b1ae,lagoon:0x006778,
 coral:0xee5140,apricot:0xff9372,wine:0x851443,berry:0xc9224e,abyss:0x1d112c,ink:0x2d2149,
 copper:0xb54a1c,amber:0xffac37,gold:0xffd765,ice:0xb5fff7,pearl:0x68eed7,red:0xff3421
};
const nacreSheen=`
 float band=clamp(abs(dot(normalize(vNormal),normalize(vViewPosition))),.0,1.);
 float shell=sin(1.31*length(vL.xy)+band*8.+vFx.w);
 float rim=(1.-band)*(1.-band);
 vec3 hue=mix(vec3(.06,.37,.34),vec3(.39,.17,.26),shell*.5+.5);
 glow+=c*(.201+vFx.z*.36)+hue*(.124+.83*rim)*smoothstep(.13,.64,max(c.g,c.r));
`;
function nacreSpire(s){
 const c=nacreInk,segments=208,lip=-.826;
 const turn=TAU/68,gain=.123,ratio=Math.exp(-gain*TAU);
 const point=(i,j,raise=0)=>{
    const t=(i-segments)*turn,a=t+lip,b=j*Math.PI/9;
    const r=10.264*Math.exp(t*gain);
    const f=1-(1-ratio)*(.5-.5*Math.cos(b));
    const l=f*r,crease=i%4===0?1.029:1;
    const swing=a-.087*Math.sin(b);
    const z=(1.184+.317*r)*Math.sin(b)*crease+Math.sin(b*2)*.124;
    return [.709+Math.cos(swing)*l*crease,7.21+Math.sin(swing)*l*crease,z+raise];
 };
 for(let i=0;i<segments;i++){
    const j1=segments-i;
    for(let j=-9;j<9;j++){
       const k=Math.abs(j+.5),band=(j1+Math.floor(k*.423))%6;
       const stripe=band===0||band===5&&k<5;
       const col=j1===1?c.gold:j1===2?c.berry:k>7?c.lagoon:k>6?c.jade:k>5?c.gold:
          !stripe?band===1?c.silk:c.milk:k>3?c.apricot:band===5?c.coral:c.berry;
       s.quad(point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1),col);
    }
    if(i<74)continue;
    for(const d of [-1,1]){
       const rim=(m,j,r)=>point(m,d*j,d*r);
       s.quad(rim(i,5.17,.081),rim(i+1,5.17,.081),rim(i+1,5.365,.088),rim(i,5.365,.088),c.copper);
       if(j1%6===4){
          const h=i/segments;
          jewel(s,...rim(i,3.94,.176),.24*h,.24*h,.157,c.salt,c.gold,5);
       }
    }
 }
 jewel(s,.71,7.21,0,1.471,1.396,1.93,c.amber,c.jade,13);
 jewel(s,.71,7.21,1.801,.917,.861,.54,c.ice,c.pearl,11);
}
function nacreMantle(s){
 const c=nacreInk;
 jewel(s,-.587,.303,-.972,4.647,3.813,3.195,c.lagoon,c.ink,18);
 jewel(s,.742,.317,-.144,3.647,3.587,3.117,c.jade,c.lagoon,14);
 jewel(s,1.847,.282,.146,2.794,2.451,2.617,c.pearl,c.jade,14);
 // The travelling coat has pleats like the gills of a mushroom.
 for(let i=0;i<19;i++){
    const a=TAU*i/19,y=Math.cos(a),z=Math.sin(a);
    const p=(f,h,b=0)=>[f,y*h-z*b,z*h+y*b];
    s.tri(p(-.533,2.777),p(-2.497,3.792,.673),p(-3.791,i%2?4.129:4.604),
       i%2?c.coral:c.gold);
    s.tri(p(-.533,2.777),p(-2.497,3.564,-.674),p(-3.791,i%2?4.129:4.604),i%2?c.berry:c.apricot);
    if(y>.046)continue;
    vane(s,p(2.155,1.44),p(4.35,2.733,.86),.511,.38,i%2?c.milk:c.silk,c.jade,c.ice);
 }
 for(const d of [-1,1]){
    jewel(s,.311,.586,d*2.364,1.941,1.83,.632,c.ink,c.lagoon,14);
    // Three gold eyelashes curl out from under each hood.
    for(let i=0;i<3;i++){
       vane(s,[-.67+.39*i,1.019,d*2.429],[-3.74+i*1.31,2.644+.292*i,d*3.072],.48,.42,c.silk,c.apricot,c.gold);
    }
    for(let i=0;i<5;i++)jewel(s,-1.457+.56*i,-.928+.087*i,d*2.764,
       .195,.184,.171,i%2?c.ice:c.gold,c.amber,5);
    for(let i=0;i<4;i++){
       const a=[i*.734-1,1.017,d*1.343],b=[2.81+.673*i,2.971+.59*i,d*.446];
       vane(s,a,b,.98,.773,i%2?c.coral:c.apricot,i%2?c.berry:c.gold,c.salt);
    }
 }
}
function nacreEye(s,d){
 const c=nacreInk;
 s.at(0,0,0,d>0?.202:Math.PI-.202,Math.PI*.5);
 s.ring(14,1.42,0,1.32,.34,c.amber,c.gold,.077);
 s.ring(14,1.32,.34,1.21,.428,c.milk,c.silk);
 s.ring(14,1.21,.428,.992,.63,c.ink,c.abyss);
 s.ring(16,.992,.63,.87,.746,c.jade,c.ice,.041);
 s.ring(16,.87,.746,.56,.832,c.lagoon,c.jade,.094);
 s.ring(16,.56,.832,.015,.933,c.abyss);
 jewel(s,-d*.33,.934,-.341,.282,.106,.277,c.salt,c.ice);
 jewel(s,d*.225,.953,-.082,.113,.112,.104,c.salt,c.ice);
}
function nacreArms(parent,mat){
 const s=new Sheet(false),c=nacreInk;
 const bones=[],rest=[],indexes=[],weights=[],arms=[];
 // Each arm runs along +X in bind space. One skeleton drives the
 // pleated sleeves, ventral stripe, gilt suckers and light at the tip.
 const links=10;
 for(let i=0;i<9;i++){
    const a=i*TAU/9,reach=7.133+4.579*(i%3===0)+2.738*(i%3===1);
    const y=Math.cos(a)*1.411,z=Math.sin(a)*1.774;
    const origin=2.013,offset=bones.length,base=s.p.length;
    const r=t=>(.641+.109*Math.cos(a))*Math.pow(1-.966*t,.813);
    const p=(t,j,l=1)=>{
       const b=j*TAU/7;
       return [origin+t*reach,y+r(t)*Math.cos(b)*l,z+r(t)*Math.sin(b)*l];
    };
    const colors=[c.jade,c.lagoon,c.ink,c.milk,c.apricot,c.berry,c.lagoon];
    for(let j=0;j<22;j++){
       const t=j/22,u=(j+1)/22;
       for(let k=0;k<7;k++){
          const col=j===6||j===19?c.gold:colors[k];
          s.quad(p(t,k),p(u,k),p(u,k+1),p(t,k+1),col);
       }
       if(j%2===0){
          const l=r(t)*.336;
          jewel(s,...p(t,2,1.08),l,l,l,c.silk,c.gold,5);
       }
    }
    jewel(s,...p(1,0),.237,.131,.138,c.milk,c.ice,6);
    for(let j=base;j<s.p.length;j+=3){
       const h=clamp((s.p[j]-origin)/reach*links,0,links),k=Math.min(Math.floor(h),links-1);
       indexes.push(offset+k,offset+k+1,0,0);
       weights.push(1-(h-k),h-k,0,0);
    }
    const limb=[];
    for(let j=0;j<=links;j++){
       const bone=new THREE.Bone();
       if(j){limb[j-1].add(bone);bone.position.x=reach/links;}
       else bone.position.set(origin,y,z);
       bones.push(bone);limb.push(bone);
       rest.push(new THREE.Matrix4().makeTranslation(-origin-j*reach/links,-y,-z));
    }
    arms.push({limb,a});
 }
 const geo=sheetGeo(s);
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(indexes,4));
 geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
 const mesh=new THREE.SkinnedMesh(geo,mat);
 for(const {limb} of arms)mesh.add(limb[0]);
 mesh.bind(new THREE.Skeleton(bones,rest),new THREE.Matrix4());
 mesh.frustumCulled=false;parent.add(mesh);
 return arms;
}

function nacreCapstan(s){
 const c=nacreInk;
 s.at(0,0,0,0,Math.PI*.5);
 s.ring(12,.95,-1.77,1.66,-.712,c.ink,c.abyss,.126);
 s.ring(12,1.66,-.712,1.529,-.177,c.copper,c.berry,.11);
 s.ring(12,1.529,-.177,1.25,.026,c.ink,c.abyss);
 s.ring(12,1.25,.026,1.11,.174,c.gold,c.amber);
 s.ring(12,1.11,.174,.94,.192,c.abyss,c.wine);
 s.ring(12,.94,.192,.811,.084,c.apricot,c.copper);
 s.disc(12,.811,.084,c.abyss);
 for(let i=0;i<8;i++){
    const a=i*TAU/8;
    s.at(0,0,0,0,0,a);
    s.box(0,1.687,-.761,.411,.832,.829,c.ink,c.copper);
    s.box(0,1.934,-.892,.37,.154,1.193,c.berry,c.apricot);
    jewel(s,0,1.369,-.02,.1,.126,.151,c.milk,c.gold,5);
    if(i%2)continue;
    // Four pincers hook over the rim to hold the shutter closed.
    spar(s,[0,2.09,-1.036],[0,2.668,-2.82],.234,c.abyss,c.copper);
    vane(s,[0,2.61,-2.583],[0,1.827,-3.92],.39,.04,c.amber,c.apricot,c.ink);
 }
}
function nacreHook(s){
 const c=nacreInk;
 s.at(0,0,0,0,Math.PI*.5);
 s.ring(6,.021,-2,.487,-.6,c.wine,c.red);
 s.ring(6,.487,-.6,.49,.721,c.ink,c.abyss);
 s.ring(6,.49,.721,.672,1.149,c.amber,c.copper);
 s.ring(6,.672,1.149,.015,2.251,c.red,c.silk);
 for(let i=0;i<4;i++){
    s.at(0,0,0,0,0,i*TAU/4);
    s.plate([0,.31,-1.833],[0,1.633,-.524],[0,.359,.28],.189,c.red,c.berry);
    s.plate([0,1.633,-.524],[0,1.181,1.613],[0,1.162,-.165],.189,c.gold,c.coral);
 }
}
function nacreModel(parent){
 const root=branch(parent,nacreSite.x,nacreSite.y,nacreSite.z);
 const animal=branch(root),face=branch(animal,5.121,1.225,.832);
 const mat=paper({crease:.079,extra:nacreSheen});
 function shell(p,make){
    const s=new Sheet(false);make(s);
    const m=new THREE.Mesh(sheetGeo(s),mat);
    p.add(m);return m;
 }
 shell(animal,nacreSpire);
 shell(face,nacreMantle);
 const arms=nacreArms(face,mat),eyes=[];
 for(const d of [-1,1]){
    const eye=shell(face,s=>nacreEye(s,d));
    eye.position.set(.373,.617,d*2.774);eyes.push(eye);
 }
 const shackles=new Sheet(false);nacreCapstan(shackles);
 const metal=sheetGeo(shackles);
 const locks=nacreAnchors.map(()=>{
    const mesh=new THREE.Mesh(metal,paper({crease:.08}));
    root.add(mesh);return mesh;
 });
 const b=new Sheet(false);nacreHook(b);
 const hook=model(b,{crease:.086},root);hook.castShadow=false;
 return {root,animal,face,eyes,arms,mat,locks,hook,lines:chaseInk(root,41,2048),shine:chaseGlows(root,42,98)};
}
