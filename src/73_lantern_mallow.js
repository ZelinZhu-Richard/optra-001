/* Mallow, a silkmoth. The larger wing is a rose window cut into
   eleven lights. A second, shorter window carries two long fishtails.
   Both fold backwards about the shoulder with a delay at the tips. */
const mothGlass={
 shadow:0x160d35,night:0x25205d,grape:0x46358d,berry:0x902775,flame:0xff5d42,
 pink:0xff8ea4,blush:0xffb8a9,milk:0xffebcb,moon:0xffea96,brass:0xe6923a,
 blue:0x2241b3,sky:0x3776e0,sea:0x00a3bf,ice:0x56fedc,slate:0x163779
};
function mothRoundel(s,y,z,r,alt=false){
 const {night,shadow,grape,flame,brass,ice,milk,moon,blue,sea}=mothGlass;
 const hoop=[[1.22,night],[1.08,shadow],[1,milk],[.914,brass],[.859,night],
    [.718,alt?flame:sea],[.631,alt?moon:ice],[.509,blue],[.429,shadow],[0,shadow]];
 const point=(i,u)=>{
    const [w]=hoop[i],a=TAU*u/18;
    return [-.43+.214*w*r,y+Math.sin(a)*w*r*.913,z+Math.cos(a)*w*r];
 };
 for(let j=0;j<18;j++){
    for(let i=1;i<hoop.length;i++){
       const c=hoop[i][1];
       if(i===hoop.length-1)s.tri(point(i-1,j),point(i-1,j+1),point(i,0),c);
       else s.quad(point(i-1,j),point(i-1,j+1),point(i,j+1),point(i,j),c);
    }
 }
 const v=(a,b)=>[-.46,y+a*r,z+b*r];
 s.quad(v(.447,.17),v(.276,.337),v(.064,.137),v(.246,.009),milk);
 s.tri(v(-.331,-.134),v(-.217,-.311),v(-.13,-.19),moon);
}
function mothPane(s,low){
 const {night,grape,shadow,berry,flame,pink,blush,milk,moon,brass,blue,sky,sea,ice,slate}=mothGlass;
 const cut=low?
   [[1.18,.17],[3.83,.65],[5.12,.37],[6.77,.03],[6.07,-.833],[5.03,-1.07],[5.728,-2.35],[4.31,-2.09],[3.28,-2.45],[2.91,-1.71],[1.87,-2.304],[1.26,-1.46],[.497,-1.19]]:
   [[.16,.36],[1.65,2.412],[3.09,3.243],[4.48,3.941],[6.56,4.18],[8.79,4.117],[8.161,2.953],[7.77,2.061],[7.899,1.28],[6.462,1.09],[6.211,.277],[4.518,.054],[3.079,-.41],[1,-.392]];
 const rows=[0,.222,.369,.413,.517,.768,.913,.975,1];
 const from=low?-.234:.091;
 function corner(k,j){
    const [z,y]=cut[k],u=rows[j],ridge=(k%2?.191:0);
    return [.256+ridge*u-.246*Math.sin(Math.PI*u),lerp(from,y,u),u*z];
 }
 for(let k=0;k<cut.length-1;k++){
    const inks=low?
      [night,berry,brass,k%3?grape:flame,k%2?blue:grape,k%3?berry:flame,shadow,moon]:
      [night,k%2?blue:grape,brass,k%2?slate:sky,k%2?sea:sky,k%3?blue:slate,shadow,k%3?brass:ice];
    for(let j=1;j<rows.length;j++){
       const a=corner(k,j),b=corner(k+1,j),c=corner(k+1,j-1),d=corner(k,j-1);
       if(j===1)s.tri(a,b,c,inks[0]);
       else s.quad(a,b,c,d,inks[j-1]);
    }
    const [z,y]=cut[k],[x,h]=cut[k+1];
    const cross=(f,l)=>[-.024,lerp(from,lerp(y,h,l),f),lerp(z,x,l)*f];
    s.quad(cross(.269,.061),cross(.971,.04),cross(.971,-.018),cross(.269,-.061),night);
    s.tri(cross(.422,.068),cross(.817,.067),cross(.709,.116),low?pink:ice);
    s.quad(cross(.789,.52),cross(.856,.24),cross(.928,.52),cross(.856,.71),low?blush:milk);
    s.tri(cross(.596,.18),cross(.711,.43),cross(.748,.16),low?flame:ice);
    if(!low&&k<6){
       const a=corner(k,8),b=corner(k+1,8);
       s.quad(a,b,[b[0],b[1]+.068,b[2]],[a[0],a[1]+.069,a[2]],ice);
    }
 }
 if(low){
    mothRoundel(s,-.903,3.447,.769,true);
    vermPlume(s,[.12,-1,4.23],[.64,-2.294,5.051],[1.773,-3.83,7.25],.61,-.43,[berry,night,pink,flame],[0,0,1]);
    vermRod(s,[[.1,-1.378,2.74,.181],[.662,-2.434,3.791,.226],
       [1.691,-3.347,5.48,.19],[3.04,-3.869,5.785,.026]],[night,flame,brass],5);
 }else{
    mothRoundel(s,1.969,5.459,1.334);
    mothRoundel(s,1.927,2.757,.433,true);
    const a=[-.04,.16,.426],b=[-.11,2.62,2.79],c=[.082,3.86,5.31];
    vermPlume(s,a,b,c,.334,.085,[slate,night,moon,ice]);
    vermPlume(s,[.15,3.19,3.021],[.043,4.12,6.15],[.22,4.471,9.288],.294,.075,[night,grape,ice,sky]);
 }
}

function mothMask(s){
 const {shadow,night,sky,grape,berry,milk,moon,brass,ice,blush}=mothGlass;
 // A dark velvet mask, down collar and two combed antennae.
 vermBody(s,[[-1.631,.264,.427,.315],[-1.293,.331,.919,.87],
   [-.447,.317,.983,.909],[.12,.24,.678,.757],[.759,.21,.39,.413]],
   [grape,night,night,shadow,shadow,berry,shadow],14);
 for(const d of [-1,1]){
    for(let j=0;j<5;j++){
       const z=.281*j,y=-.743+j*.138;
       vermPlume(s,[-.11,.29,d*z],[-.926,y,.956*d*z],[-1.047,y-.579,(z+.16)*d],
        .335,.286,d===1?[milk,blush,moon,brass]:[moon,blush,milk,brass],[0,0,d]);
    }
    const p=(a,b,c,r)=>[a,b,d*c,r];
    vermRod(s,[p(-.704,.562,.32,.16),p(-.862,1.367,.812,.133),p(-.71,1.803,1.42,.116),
       p(-.494,2.423,1.91,.084),p(-.688,3.17,1.998,0)],[brass,moon,ice],6);
    for(let j=0;j<8;j++){
       const f=j/7;
       vermRod(s,[p(-.794+.219*f,1.282+f*.929,.73+f*.932,.068),
          p(-.744,1.789+f*1.117,.732+.709*f,0)],[moon,ice],4);
    }
    jewel(s,-.686,3.016,d*2,.089,.186,.094,ice,milk,6);
    jewel(s,-1.389,.33,.522*d,.321,.491,.399,brass,moon,11);
    jewel(s,-1.482,.351,.522*d,.336,.441,.342,night,shadow,11);
    jewel(s,-1.648,.356,.49*d,.185,.314,.215,sky,ice,11);
    jewel(s,-1.767,.373,.476*d,.097,.241,.139,shadow,night,9);
    jewel(s,-1.866,.472,.427*d,.065,.071,.062,milk,moon,7);
    s.tri([-1.564,.62,.18*d],[-1.51,.934,.48*d],[-1.11,1.122,1.34*d],moon);
    jewel(s,-1.524,.134,.796*d,.053,.1,.178,berry,blush,6);
    // Pincer feet cradle the stolen wick.
    for(let j=0;j<2;j++){
       const h=j*.284;
       vermRod(s,[p(-.336+h,-.27,.516,.146),p(-.34+h,-.987-h,1.134,.124),
          p(-1.12,-1.498-h,.882,.111),p(-1.486,-1.64-h,.35,0)],[night,brass,grape],5);
    }
 }
 jewel(s,-1.655,.068,0,.201,.16,.164,brass,moon,6);
 s.tri([-1.072,1.153,0],[-1.669,.571,-.17],[-1.669,.571,.17],moon);
}
function mothAbdomen(s){
 const {shadow,night,grape,moon,brass,ice,berry,blue}=mothGlass;
 vermBody(s,[[.02,.21,.58,.675],[.915,-.12,.873,.936],[3.469,-1.466,.435,.541],[4.12,-1.687,.13,.161]],
   [grape,night,blue,berry,moon,brass,shadow],12);
 for(let i=0;i<5;i++){
    const x=1+i*.599,h=-.113-i*.306,r=.884-i*.112;
    vermBody(s,[[x-.115,h,r-.048,r+.066],[x-.047,h,r+.019,r+.086],[x+.052,h,r,r+.103]],
       [ice,moon,brass,blue,night],10);
 }
 for(const d of [-1,1])vermPlume(s,[1.567,-.66,.451*d],[3.137,-1.793,.787*d],[4.981,-3.546,1.623*d],
   .673,.346*d,[grape,night,ice,berry]);
}
function mothWingPair(body,mat,low){
 const s=new Sheet(false);mothPane(s,low);
 const g=sheetGeo(s),pos=g.attributes.position;
 const rest=pos.array.slice(),p=pos.array;
 pos.setUsage(THREE.DynamicDrawUsage);
 const wings=[];
 for(const d of [-1,1]){
    const m=new THREE.Mesh(g,mat);m.scale.z=d;
    m.position.set(low?.37:-.257,low?-.372:.23,d*.468);
    m.frustumCulled=false;m.receiveShadow=m.castShadow=true;body.add(m);wings.push(m);
 }
 // Bend once at each transverse strip. Keep both sides on the
 // same mesh. They share curvature, but beat at different angles.
 const bands=38,cos=new Float32Array(bands+1),sin=new Float32Array(bands+1);
 return (time,beat,charge,hook)=>{
    const phase=beat+(low?-.91:0);
    for(let j=0;j<=bands;j++){
       const t=j/bands;
       const a=t*(.47*Math.sin(phase-1.132*t)+.143*Math.sin(phase*2-t))+.18*charge*t;
       cos[j]=Math.cos(a);sin[j]=Math.sin(a);
    }
    for(let j=0;j<rest.length;j+=3){
       const x=rest[j],z=rest[j+2],f=Math.abs(z)*3,k=f|0,b=f-k;
       const c=lerp(cos[k],cos[k+1],b),sine=lerp(sin[k],sin[k+1],b);
       p[j]=x*c+z*sine;p[j+2]=z*c-x*sine;
    }
    g.computeVertexNormals();pos.needsUpdate=true;
    for(let j=0;j<2;j++){
       const d=j?1:-1,w=wings[j];
       w.rotation.order='YXZ';
       const flap=.21+.391*Math.sin(phase+.04*d)-.173*charge;
       w.rotation.y=d*(flap+.19*hook);
       w.rotation.x=-d*((low?-.087:.059)+.087*Math.sin(phase+.315)+.114*charge);
       w.rotation.z=.095*Math.sin(time*2.18-.03*d);
    }
 };
}
function makeMallow(parent){
 const root=new THREE.Group(),body=new THREE.Group();parent.add(root);root.add(body);
 const mat=paper({crease:.241,extra:`
   vec3 ink=diffuseColor.rgb;
   float azure=step(.163,ink.b)*(1.-step(.295,ink.r));
   float lit=step(.81,ink.g)+step(.83,ink.r)*.6;
   float stripe=.52+.48*cos(.855*vL.z+vL.y*1.23-uTime*2.081);
   c+=vec3(.011,.064,.104)*azure*stripe;
   glow+=ink*(.175+.28*stripe+.57*vFx.w)*azure+lit*ink*(.234+.27*uDusk);
   c=mix(c,vec3(1.,.69,.37),vFx.w*.465);
 `});
 const upper=mothWingPair(body,mat,false),lower=mothWingPair(body,mat,true);
 const mask=vermCut(body,mat,mothMask),tail=vermCut(body,mat,mothAbdomen);
 const bulb=vermCut(body,vermMaterial(),vermLantern,-.947,-.686,0);
 const light=chaseGlows(body,13,12),seat={};
 function play(bed,d){
    const close=d?.phase==='finish';
    root.visible=!!d&&(!close||d.cue>586)&&d.phase!=='gather';
    if(!root.visible)return;
    if(close){
       // To Orra the great blue shape in the dark is a creature
       // small enough to perch on a knuckle.
       const t=(linePrizeTicks-d.cue)*STEP,k=ss(.011,1.73,t);
       vermPlace(root,lineSpot(bed,letterSeat,letterEdge,0,seat));
       const y=1.217-.113*Math.cos(t*2.1)+.023*Math.sin(t*9.28);
       body.position.set(.526+.068*Math.sin(t*4.32)+.386*(1-k),
            y+.191*(1-k)+Math.sin(Math.PI*k)*.28,.512-.126*(1-k)+.055*Math.sin(4*t));
       body.rotation.set(.193+.087*Math.sin(t*4.33),2.793+.242*Math.sin(t*3.72),.284*Math.sin(t*2.186));
       body.scale.setScalar(.032+.014*(1-k));
       const beat=t*(CALM?6:11);
       upper(t,beat,.483,.17);lower(t,beat,.473,.17);
       tail.rotation.z=.147*Math.sin(t*4.216);mask.rotation.y=-.18;mask.rotation.z=.04;
       bulb.rotation.z=.136*Math.cos(t*5.821);
       mat.userData.u.uFx.value.w=.297;bulb.material.userData.u.uFx.value.z=.851;
       light.clear();
       light.dot(-1.43,-1.16,0,.694,0x48ceff,.42);
       light.finish();return;
    }
    const g=lineGates[d.stage],t=d.tick*STEP;
    const charge=d.phase==='charge'?ss(.043,.94,1-d.cue/d.start):0;
    const leaving=d.phase==='rise'?ss(0,.956,1-d.cue/d.start):0;
    const entry=d.phase==='approach'?ss(13,51,g.at-d.u):0;
    const glow=ss(.113,.943,charge),jolt=ss(16,51,d.flash);
    root.visible=leaving<.997;
    if(!root.visible)return;
    const lit=d.move==='spark';
    const sweep=1+Math.sin(t*1.48);
    const approach=entry*11+leaving*14;
    lineSpot(bed,g.at+.433*Math.cos(t*2.36),0,0,seat);
    vermPlace(root,seat);
    const flutter=(CALM?.69:1)*(t*6.831+.675*Math.sin(t*1.667));
    body.position.set(1.78*jolt+1.31*charge+leaving*11,3.214+.243*sweep+approach+1.67*charge,
        .29*Math.sin(t*1.646)+entry*7+leaving*13);
    body.rotation.set(.087*Math.sin(t*1.7)-leaving*3.54,.123*Math.sin(t*.861)+leaving*1.57,.17*jolt-.14*charge-.09);
    body.scale.setScalar(1-.671*entry-.43*leaving);
    tail.rotation.z=-.009+.172*Math.sin(t*2.366);
    mask.rotation.y=.073*Math.sin(t*1.018)+clamp(d.v*.046,-.26,.26);
    mask.rotation.z=.184*Math.cos(flutter*.431)+.166;
    upper(t,flutter,charge,jolt);lower(t,flutter,charge,jolt);
    bulb.rotation.z=.139*Math.sin(t*3.14);
    const tint=lit?0xff982b:d.move==='thread'?0xff2518:0x55caff;
    bulb.material.userData.u.uFx.value.z=.104+.826*glow;
    mat.userData.u.uFx.value.w=.494*charge+jolt*.78;
    light.clear();
    light.dot(-1.94,-2.022,0,4.914+glow*2.7,tint,.553+glow);
    light.dot(-1.68,.14,0,8.67,0x5e4afc,.612*jolt+.16);
    light.finish();
 }
 return play;
}
