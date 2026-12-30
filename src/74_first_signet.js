/* The stamped bird is the guide's stunt double. Exchange only the
   sheets. Its wing tips, the silk and the closed hand keep the same
   three joints. The dispatch reel and the trail guide keep their ink. */
function gazeWing(d){
 const s=new Sheet(false).at(0,0,0);
 const p=(x,y,z)=>[x*d,y,z];
 const shoulder=p(0,0,-.15),tip=p(.77,.015,.395),elbow=p(.417,.042,-.116);
 const keel=p(.421,.071,.079),fold=p(.319,.023,.154),base=p(0,0,.1);
 const out=p(.602,.025,.321),inset=p(.296,.014,.228);
 // Print the compass directly into both sides of a single fold.
 const rim=[shoulder,elbow,keel,base];
 const inner=[p(.213,.029,-.104),p(.372,.051,-.011),p(.254,.047,.077),p(.087,.022,-.009)];
 const centre=p(.236,.049,-.011);
 for(let i=0;i<4;i++){
    const n=(i+1)%4,a=inner[i],b=inner[n];
    const ray=a.map((v,j)=>(v+b[j]+6*centre[j])*.125);
    s.tri(rim[i],rim[n],a,i<2?0xffd462:0xff9516)
     .tri(a,rim[n],b,i===0?0xffec9d:0xffbf33)
     .tri(a,b,ray,0xd42c11)
     .tri(a,ray,centre,0xfffada).tri(ray,b,centre,0xffee91);
 }
 const flash=p(.637,.028,.201),lip=p(.689,.021,.278);
 s.tri(elbow,flash,keel,0xff8b0c).tri(flash,lip,keel,0xfff6bd)
  .tri(lip,tip,keel,0xe75714).tri(keel,tip,fold,0xffc038)
  .tri(fold,base,keel,0xff7412).tri(fold,base,inset,0xb7381e)
  .tri(tip,out,fold,0xa12318).tri(inset,out,fold,0xffd864)
  .tri(out,p(.698,.027,.418),fold,0xff7514);
 return s;
}
function gazeHeart(){
 const s=new Sheet(false).at(0,0,0);
 const beak=[0,.068,-.45],chin=[0,-.044,-.256],nose=[0,.11,-.326];
 const crown=[0,.183,-.208],neck=[0,.146,-.098],keel=[0,-.125,-.092];
 const tail=[0,.035,.28],back=[0,.137,.046];
 for(const d of [-1,1]){
    const p=(x,y,z)=>[x*d,y,z],lip=p(.065,.044,-.29);
    const ear=p(.122,.086,-.169),cheek=p(.117,.006,-.202),jaw=p(.094,-.049,-.15);
    const side=p(.141,.003,-.046),fold=p(.081,.025,.207);
    s.tri(beak,nose,lip,0xffdd47).tri(beak,lip,chin,0xb43a18)
     .tri(nose,lip,crown,0xfff59d).tri(lip,crown,ear,0xffc120)
     .tri(ear,neck,crown,0xf5600f).tri(ear,lip,cheek,0x9a311c)
     .tri(cheek,lip,chin,0xffc52d).tri(cheek,chin,jaw,0xfffbdd)
     .tri(jaw,chin,keel,0xffeda1).tri(ear,cheek,jaw,0xe75120)
     .tri(neck,ear,side,0xe13b0c).tri(ear,side,jaw,0xfbc52a)
     .tri(side,jaw,keel,0xff7d19).tri(back,neck,side,0xffb71c)
     .tri(keel,side,fold,0xfc7612).tri(back,side,fold,0xf7940c)
     .tri(keel,fold,tail,0xcc3021).tri(fold,tail,back,0xfff9bc);
    // Ink eye and a fleck of foil. Its plane follows the cheek fold.
    const eye=(x,y,n=0)=>p(.107+n+.414*x,y+.076,-.233+x);
    const dot=eye(0,0,.004);
    for(let j=0;j<10;j++){
       const at=i=>eye(.032*Math.cos(i*TAU/10),.041*Math.sin(i*TAU/10));
       s.tri(dot,at(j),at(j+1),j>=5?0x142049:0x271430);
    }
    s.tri(eye(-.016,.004,.01),eye(.01,.019,.01),eye(-.019,.03,.01),0xfffee8);
    const fork=p(.277,.105,.551),inside=p(.118,.06,.416),spur=p(.242,.084,.334);
    s.tri(side,fold,spur,0xffba1b).tri(fold,spur,inside,0xde3113)
     .tri(inside,spur,fork,0xff8621).tri(inside,fold,tail,0xe94516)
     .tri(fold,inside,fork,0xffe472);
 }
 return s;
}
function gazeDress(s,active){
 const {bird,wings}=s;
 if(active&&!s.signet){
    const body=bird.children.find(o=>o.isMesh&&!wings.includes(o));
    const ink=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:false});
    const cuts=[gazeWing(-1),gazeWing(1),gazeHeart()];
    s.signet=[...wings,body].map((node,i)=>({node,bare:node.geometry,base:node.material,ink,cut:sheetGeo(cuts[i])}));
 }
 if(s.signet)for(const {node,base,bare,ink,cut} of s.signet){
    node.geometry=active?cut:bare;
    node.material=active?ink:base;
 }
}
