/* Blot is still asleep on the north shore. The gold leaf in a
   finished story folds itself into the whale in his dream. */
function roofDreamBook(parent){
 const root=branch(parent),s=new Sheet(false);
 const sun=0xffb62a,wax=0xdc5210,cream=0xfff3bb,peach=0xff8741;
 // Span, crown, crease, keel. A shorter nose and broad cheeks
 // distinguish the calf even against Edda's silhouette.
 const rings=[
    [1.91,.053,.091,-.007,-.113],[1.648,.563,.548,.077,-.25],
    [1.069,.752,.714,.063,-.427],[.25,.771,.649,-.021,-.437],
    [-.613,.593,.396,-.016,-.326],[-1.18,.368,.227,.029,-.166],
    [-1.669,.152,.24,.135,.022]
 ];
 const at=(d,i,j)=>{
    const [z,w,c,h,k]=rings[i];
    return [[0,c,z],[d*w*.652,lerp(h,c,.754),z],[d*w,h,z],
       [d*w*.808,lerp(h,k,.61),z],[0,k,z]][j];
 };
 const fins=[],tail=branch(root,0,.139,-1.659);
 const leaves=new Sheet(false),eye=0x0b2853;
 for(const d of [-1,1]){
    const a=(i,j)=>at(d,i,j);
    for(let i=0;i<rings.length-1;i++)for(let j=0;j<4;j++){
       const ink=[(i%2?sun:0xffce38),i%2?peach:wax,cream,0xffc578][j];
       s.quad(a(i,j),a(i+1,j),a(i+1,j+1),a(i,j+1),ink);
       if(j===1){
          const edge=k=>{
             const p=a(k,2);
             return [p[0]+d*.007,p[1]+.048,p[2]];
          };
          s.quad(a(i,2),a(i+1,2),edge(i+1),edge(i),0xffdf5c);
       }
    }
    for(const i of [0,rings.length-1])for(let j=0;j<4;j++)s.tri([0,rings[i][3],rings[i][0]],a(i,j),a(i,j+1),cream);
    s.box(.687*d,.227,1.08,.138,.179,.178,eye);
    s.box(.763*d,.265,1.131,.019,.054,.051,cream);
    for(let i=0;i<3;i++){
       const c=[.471*d,.495,.568-i*.286];
       s.tri(c,[.643*d,.401,c[2]-.037],[.543*d,.501,c[2]-.139],cream);
    }
    const fin=branch(root,.536*d,.029,.716),flipper=new Sheet(false);
    const mid=[.514*d,-.097,-.584],tip=[1.129*d,-.117,-1.417],shoulder=[.77*d,-.102,-.56];
    const base=[0,-.166,-.5];
    flipper.tri([0,0,0],base,mid,wax).tri([0,0,0],mid,shoulder,sun);
    flipper.tri(shoulder,mid,tip,cream).tri(base,mid,tip,peach);
    fins.push({fin,d});
    model(flipper,{crease:.146,extra:'glow+=c*.57;'},fin);
    const fluke=[1.023*d,.208,-.196],flick=[.748*d,.11,.024];
    leaves.tri([.103*d,0,.018],flick,[0,.08,-.362],peach);
    leaves.tri([0,.08,-.362],flick,fluke,sun);
    leaves.tri([0,.08,-.362],fluke,[.436*d,.03,-.481],cream);
 }
 model(leaves,{crease:.09,extra:'glow+=c*.71;'},tail);
 model(s,{crease:.105,extra:'glow+=c*.488;'},root);
 return {root,fins,tail};
}
function roofDream(v,p,t,escort){
 if(p.marks!==7){
    if(v.dream)v.dream.root.visible=false;
    return;
 }
 const {root,fins,tail}=v.dream??=roofDreamBook(v.rig.root);
 const age=p.last.age*STEP,open=ss(.023,.891,age);
 const k=p.launch/roofLand,end=ss(.916,.688,k);
 root.visible=open*end>.001;
 if(!root.visible)return;
 const u=CALM?0:age*2.621;
 const first=roofBooks[p.last.id],d=Math.sign(p.chart.sway);
 const takeoff=ss(0,.417,k);
 const span=3.69+.384*Math.sin(u)+takeoff*2.414;
 const x=lerp(first.x,escort.x+d*span,open);
 const y=lerp(first.y+1.354,escort.y+2.313+.47*Math.cos(u),open)+6.53*open*(1-open);
 const z=lerp(first.z,escort.z+1.727+.69*Math.sin(u*.782),open);
 root.position.set(x,y,z);
 root.scale.setScalar((.832+takeoff*.561)*open*end);
 root.rotation.set(.21*Math.sin(u),-d*.695+.416*Math.cos(u*.774),.167*Math.sin(u*.54),'YXZ');
 for(const {fin,d} of fins)fin.rotation.z=d*(.118+.422*Math.sin(u+.32));
 tail.rotation.x=.64*Math.sin(u-.626);
 v.glow.dot(x,y,z,6.236,0xff9814,.643*open*end);
 const from=root.rotation.y;
 for(let j=0;j<23;j++){
    const a=(j/23+t*.714)%1,b=u*.878+j*2.399;
    const behind=a*4.41+1.24,side=Math.sin(b)*(.319+.731*a);
    const h=y+.613*Math.cos(b)+.524*Math.sin(a*5.613-u);
    const xx=x+Math.cos(from)*side-Math.sin(from)*behind;
    const zz=z-Math.sin(from)*side-Math.cos(from)*behind;
    const f=Math.sin(a*Math.PI)*open*end;
    v.ink.star(xx,h,zz,.074*f,.216*f,j%3?0xffbd21:0xfff2cf,f,b);
    if(j%2)v.glow.dot(xx,h,zz,1.236,0xff8724,.637*f);
 }
}
