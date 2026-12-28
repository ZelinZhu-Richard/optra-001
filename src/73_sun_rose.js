/* The dial has seven little sisters. Each has two whorls of folded
   metal, a toothed escapement and a letter hanging in the aperture.
   The points below live in the plane of the flower, +Z toward home. */
const rosePaper=(i,r,h=0,n=12)=>[Math.sin(i*TAU/n)*r,Math.cos(i*TAU/n)*r,h];
function roseWhorl(rear){
 const S=new Sheet(false),c=orielInk,p=rosePaper;
 for(let i=0;i<12;i++){
    const r=rear?4.73:i%3===0?5.32:4.46,t=i+(rear?-.28:.132);
    const foot=p(i,1.746,-.066),joint=p(i,2.516,.226),spine=p(t,r*.816,.428);
    const tip=p(t,r,-.187),left=p(i-.462,2.96,-.043),right=p(i+.485,3.17,-.114);
    const inner=rear?c.lapis:c.red,middle=rear?c.teal:c.flame;
    const bright=rear?c.sea:c.gold,shade=rear?c.night:c.rust;
    S.tri(foot,left,joint,shade).tri(joint,right,foot,inner)
       .tri(joint,left,spine,middle).tri(right,joint,spine,inner)
       .tri(left,tip,spine,bright).tri(right,spine,tip,middle);
    const stem=p(i,2.267,.279);
    S.tri(p(i-.089,2.8,.403),stem,spine,c.cream)
       .tri(stem,p(i+.134,2.786,.407),spine,bright);
    S.tri(p(t-.074,r*.816,.44),spine,tip,bright)
       .tri(p(t+.074,r*.816,.44),tip,spine,c.light);
    const a=p(i-.39,2.554,.16),b=p(i+.39,2.554,.16);
    S.tri(foot,a,joint,c.umber).tri(joint,b,foot,c.honey);
    if(!rear){
       const gem=p(i,2.435,.354);
       S.tri(p(i,2.109,.227),p(i-.101,2.419,.318),gem,c.foam)
         .tri(p(i-.101,2.419,.318),p(i,2.685,.358),gem,c.sea)
         .tri(p(i,2.685,.358),p(i+.101,2.419,.318),gem,c.blue)
         .tri(p(i+.101,2.419,.318),p(i,2.109,.227),gem,c.teal);
    }
 }
 return S;
}
function roseClock(){
 const S=new Sheet(false),c=orielInk,p=rosePaper;
 for(let i=0;i<72;i++){
    const u=i/6,v=(i+1)/6;
    const piece=(a,b,z,col)=>S.quad(p(u,a,z),p(v,a,z),p(v,b,z),p(u,b,z),col);
    piece(1.72,2.23,.188,c.umber);
    piece(1.71,1.81,.207,i%6===0?c.white:c.gold);
    piece(2.09,2.234,.214,i%2?c.honey:c.light);
    S.quad(p(u,1.726,-.27),p(v,1.726,-.27),p(v,1.726,.205),p(u,1.726,.205),i%2?c.red:c.copper);
    const height=i%6===0?.489:i%3===0?.239:.089;
    S.tri(p(u-.052,2.147,.229),p(u,1.976-height,.229),p(u+.052,2.147,.229),i%6?c.honey:c.ice);
    if(i%6===3){
       S.tri(p(u-.134,2.21,.209),p(u,2.67,.286),p(u+.134,2.21,.209),c.cream);
    }
 }
 return S;
}
function roseLetter(){
 const S=new Sheet(false),c=orielInk;
 S.box(0,0,0,1.72,1.028,.11,c.cream,c.wheat);
 for(const side of [-1,1]){
    S.at(0,0,side*.067,side<0?Math.PI:0);
    S.tri([-.852,.499,0],[0,-.203,.065],[.852,.499,0],c.white)
     .tri([-.852,-.499,0],[0,.107,.013],[.852,-.499,0],c.light);
    jewel(S,0,-.108,.077,.178,.187,.091,c.red,c.copper,8);
    S.tri([-.067,-.114,.17],[0,.031,.173],[.067,-.114,.17],c.gold);
 }
 return S;
}
function makeSunRoses(parent){
 const parts=[roseWhorl(true),roseWhorl(false),roseClock(),roseLetter()];
 const shared=parts.map(s=>{
    // At a hairpin the camera can pass through a petal. Dissolve the
    // close folds along the paper grain before they obscure the courier.
    const m=model(s,{crease:.062,extra:`
       float veil=smoothstep(3.67,10.16,vViewPosition.z);
       float fibre=nW.r*.44+nB.r*.56;
       if(veil<fibre)discard;
       glow+=vec3(1.,.436,.071)*(1.-smoothstep(.0,.046,veil-fibre))*(1.-veil);
       glow+=c*.139;`},parent);
    m.castShadow=m.receiveShadow=false;
    parent.remove(m);return m;
 });
 return sunRoses.map(q=>{
    const root=branch(parent),pieces=shared.map(m=>m.clone());
    root.add(...pieces);
    const [back,front,rim,mail]=pieces;
    const prev=sunRoses[q.i-1]||noonDial;
    root.position.set(q.x,q.y,q.z);
    root.lookAt(prev.x,prev.y+1,prev.z);
    const upright=root.quaternion.clone();
    const horizontal=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-Math.PI/2);
    return {root,back,front,rim,mail,upright,horizontal};
 });
}

// A letter folded into a swallow, small enough to carry the lion.
// The deck faces +Z. Its outside folds leave a notch for the tail.
function foldCubLetter(parent){
 const s=new Sheet(false),c=orielInk;
 const nose=[0,.112,1.062],keel=[0,-.204,-.41],tail=[0,-.016,-.348];
 for(const d of [-1,1]){
    const v=(x,y,z)=>[d*x,y,z];
    const foot=v(.277,-.012,-.498),bow=v(.269,-.016,.36),ridge=v(.332,.116,.083);
    const point=v(.921,.247,-.665),tip=v(.518,.094,-.849);
    s.tri(nose,bow,ridge,c.gold).quad(foot,tail,[0,-.013,.47],bow,c.cream);
    s.tri([0,-.013,.47],nose,bow,c.white).tri(foot,bow,ridge,c.red);
    s.tri(tail,foot,keel,c.copper).tri(nose,keel,foot,c.blue);
    s.tri(ridge,foot,tip,c.flame).tri(ridge,tip,point,c.honey);
    s.tri(nose,ridge,point,c.ice).tri(nose,point,v(.443,.113,-.126),c.gold);
    s.tri(ridge,v(.647,.208,-.451),v(.548,.152,-.522),c.red);
    s.tri(tip,v(.657,.203,-.381),point,c.light);
    vane(s,v(.157,-.092,-.185),v(.307,-.172,-1.196),.128,.062,c.ice,c.teal,c.gold);
 }
 jewel(s,0,-.147,-.41,.086,.139,.096,c.foam,c.teal,6);
 return model(s,{crease:.075},parent);
}
