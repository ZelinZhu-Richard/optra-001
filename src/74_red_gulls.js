/* There is a much smaller red bird under each pair of shears.
   The two blades open as the postmark leaves its beak. */
function redShears(parent){
 const root=branch(parent),s=new Sheet(false),wings=[];
 const tip=[0,-.133,-1.487],forehead=[0,.479,-.767],tail=[0,.021,1.113];
 const chin=[0,-.548,-.317],stern=[0,-.146,.824];
 for(const d of [-1,1]){
    const brow=[d*.42,.216,-.433],cheek=[d*.227,-.18,-.754];
    s.tri(forehead,brow,tail,0x333963).tri(brow,chin,tail,0x161731)
       .tri(chin,brow,cheek,0x450d28).tri(forehead,brow,cheek,0x19172b)
       .tri(tip,forehead,cheek,0xffb529).tri(tip,chin,cheek,0xbd2221)
       .tri([0,.117,-1.199],[d*.46,.322,-.595],[d*.256,.041,-.833],0x111425)
       .tri([d*.153,.146,-1.079],[d*.338,.207,-.777],[d*.242,.078,-.894],0xff4328)
       .tri(brow,[d*.825,.873,.579],forehead,0x0b1121)
       .tri(brow,[d*.763,.763,.591],[d*.525,.424,.092],0xbd151f)
       .tri(stern,[d*.426,0,.557],[d*.886,.034,2.243],0x0c1834)
       .tri(stern,[d*.886,.034,2.243],tail,0xf74d21);
    const arm=branch(root),hinge=branch(arm),cover=new Sheet(false),foil=new Sheet(false);
    const a=[0,.096,-.38],b=[d*1.607,.302,-.748],c=[d*1.211,.061,.473];
    cover.tri(a,b,c,0x19152e).tri(a,c,tail,0x0b1029)
       .tri([0,.117,-.348],[d*1.587,.328,-.727],[d*1.038,.292,-.384],0xc4281e)
       .tri([d*.532,.149,.419],[d*1.371,.107,.158],[d*1.339,.003,1.283],0x9c1724);
    flatModel(cover,arm);
    hinge.position.set(d*1.369,.16,-.142);
    for(let j=0;j<5;j++){
       const reach=2.479-j*.335,z=-.637+.257*j;
       const joint=[-.179*d,.04,z],point=[d*reach,.38-j*.168,z+.684+j*.207];
       const feather=[.444*d,.009,z+.386];
       foil.tri(joint,point,feather,j%2?0x171832:0x242649)
          .tri(joint,[d*(reach-.229),point[1]-.054,point[2]-.155],point,j===0?0xc2ecff:0xff542b)
          .tri(joint,[-d*.319,-.018,z+.377],feather,0x120e29);
    }
    foil.at(0,.063,.015).ring(12,.356,-.053,.283,.142,0x954033,0xffbf3d)
       .disc(12,.284,.143,0x821126).disc(8,.162,.15,0xffde72);
    flatModel(foil,hinge);
    wings.push({d,arm,hinge});
 }
 flatModel(s,root);
 return {root,wings};
}
function redLetter(parent){
 const paper=new Sheet(false);
 paper.box(0,0,0,1.263,.751,.065,0x141531,0x401638);
 for(const s of [-1,1]){
    paper.tri([.63*s,-.374,.041],[.63*s,.359,.041],[0,-.049,.043],0x6d1331)
       .tri([.62*s,.363,.052],[0,-.124,.061],[0,.363,.057],0x272641)
       .tri([.623*s,.357,.065],[0,-.142,.071],[0,-.069,.073],0xffbc3b);
 }
 paper.at(0,-.034,.061,0,Math.PI*.5).ring(10,.183,0,.167,.063,0x861a2a,0xff522a)
    .disc(10,.17,.064,0xdc2416);
 stampWax(paper,'Star',.157,.069,0xffffa6);
 return flatModel(paper,parent);
}
function redFrame(yaw,x,y,forward){
 const c=Math.cos(yaw),s=Math.sin(yaw);
 return crewV(P.x+x*c-forward*s,P.y+y,P.z-x*s-forward*c);
}
function redHead(q,m,n=q.tick){
 const u=n-m.at,d=m.side,reach=ss(-254,-44,u);
 const flee=m.wing?0:ss(m.hit?117:9,m.hit?201:173,u);
 const wide=ss(1.331,.493,camera.aspect);
 const flap=CALM?0:Math.sin(3.761*u*STEP);
 const x=d*(lerp(6.283,3.617,reach)+flee*8.783+.366*flap)*(1-.399*wide);
 const y=lerp(4.969,3.854,reach)+flee*7.271+.316*flap;
 const z=lerp(26,9.796,reach)+2.335*flee;
 return redFrame(redBearing(q),x,y,z);
}
function redHunt(v,q,m){
 const n=q.tick,age=n-m.at,a=m.hit?n-m.hit:-1;
 const head=redHead(q,m),{wings,root}=v.foe;
 const send=m.wing?ss(m.wing,m.free,n):0;
 const flap=CALM?.442:Math.cos(age*.047);
 const panic=ss(-117,-33,age)*ss(63,0,age);
 const fall=m.wing?n-m.free:-1;
 const end=fall<0?1:ss(26,0,fall);
 const f=ss(-245,-166,age)*ss(201,168,age)*end;
 root.visible=f>.001;
 if(!root.visible)return head;
 const yaw=redBearing(q)+Math.PI;
 const turn=ss(55,171,age)*(m.hit?ss(151,97,a):1)*(m.wing?0:1);
 root.position.copy(head);
 root.scale.setScalar(f*(1.095-.216*ss(1.333,.5,camera.aspect)));
 root.rotation.set(-.148+.193*panic+.311*send+.14*flap,
    yaw-.316*m.side+turn*m.side*1.53,(-.091+.229*flap)*m.side,'YXZ');
 for(const {arm,hinge,d} of wings){
    arm.rotation.z=d*(.284+.457*flap+.384*panic+.531*send);
    hinge.rotation.z=d*(-.659+.276*flap-.29*send);
    hinge.rotation.y=-d*(.197+.376*panic+.517*send);
    const rivet=hinge.localToWorld(crewV(0,.16,.01));
    v.shine.dot(rivet.x,rivet.y,rivet.z,2.2*f,0xff611c,.848);
 }
 const cut=root.localToWorld(crewV(0,-.136,-1.493));
 v.shine.dot(cut.x,cut.y,cut.z,4.193*f,0xff3514,.772);
 return head;
}
