/* Each little carp is one piece of folded, lacquered paper, two
   black dots of ink and a split fan. +X is the snout. The central
   ridge continues through both leaves of the tail. */
function saffronPaper(){
 const s=new Sheet(false);
 const gold=0xffc741,rice=0xfff3bc,red=0xf53a11,sun=0xff8c16,ox=0x8e1c29;
 const shadow=0x501432,black=0x26132b,light=0xffffe6;
 const ribs=[[-.65,.057,.047,.04],[-.39,.215,.146,.013],[-.039,.331,.24,.032],
    [.273,.317,.244,.029],[.51,.212,.162,.003],[.672,.106,.097,-.038]];
 const pt=(i,j,r=1)=>{
    const a=j*TAU/8,[x,h,b,y]=ribs[i];
    return [x,y+h*r*Math.cos(a),b*r*Math.sin(a)];
 };
 for(let i=0;i<8;i++){
    const k=Math.min(i,7-i);
    for(let j=0;j<5;j++){
       const a=pt(j,i),b=pt(j,i+1),c=pt(j+1,i+1),d=pt(j+1,i);
       const col=k===3?rice:k===2?[gold,rice,sun,rice,light][j]:
          k===1?[red,gold,red,sun,gold][j]:[ox,red,rice,red,red][j];
       s.tri(a,b,c,col).tri(a,c,d,k===1&&j<3?sun:col);
       if(j>=3||k>2)continue;
       const tip=pt(j,i+.5,1.16);
       s.tri(tip,c,pt(j+1,i+.6,1.063),k?rice:gold);
    }
    s.tri(pt(5,i),pt(5,i+1),[.729,-.047,0],k>1?rice:ox);
 }
 s.tri([-.47,.225,0],[.19,.301,0],[-.344,.482,0],red)
   .tri([-.47,.225,0],[-.344,.482,0],[-.63,.327,0],gold);
 for(const d of [-1,1]){
    // The two faces of the gill have different angles so the
    // gilt rim catches a highlight as the fish leans into a turn.
    const a=[.114,.038,d*.247],b=[.016,-.082,d*.206];
    const wing=[-.316,-.064,d*.539],tip=[-.588,-.252,d*.627];
    s.tri(a,b,wing,rice).tri(b,tip,wing,gold)
       .tri(a,wing,[-.241,.016,d*.496],red)
       .tri(b,[-.391,-.197,d*.329],tip,sun);
    const tail=[-1.35,.57*d,.091*d],hinge=[-.56,.039,.012*d],edge=[-1.076,-.02,.03];
    const rib=[-.98,.174*d,.128*d];
    s.tri(hinge,[-.68,.16*d,0],tail,gold).tri(hinge,tail,rib,red)
       .tri(hinge,rib,edge,sun).tri(rib,tail,edge,rice)
       .tri([-.858,.243*d,.03],[-1.231,.493*d,.049],tail,light);
    function eye(x,y,z,l,col,n=10){
       const p=i=>[x+l*Math.cos(i*TAU/n),y+l*Math.sin(i*TAU/n),d*(z-l*Math.cos(i*TAU/n)*.32)];
       for(let i=0;i<n;i++)s.tri([x,y,(z+.003)*d],p(i),p(i+1),col);
    }
    eye(.398,.065,.214,.136,shadow);
    eye(.398,.065,.223,.107,light);
    eye(.417,.067,.222,.081,black);
    eye(.449,.095,.222,.028,light,6);
    const whisk=[.773,-.117,d*.229];
    s.tri([.639,-.039,d*.094],[.612,-.079,d*.118],whisk,gold)
       .tri(whisk,[.708,-.119,d*.231],[.599,-.25,d*.301],rice);
 }
 return s;
}

function saffronSchool(){
 const root=branch(scene),ink=chaseInk(root,4,1300),glow=chaseGlows(root,5,104);
 const fish=flock(saffronPaper(),82,{
   shadow:false,crease:.134,
   wave:`
     float tail=smoothstep(.22,1.57,.26-position.x);
     float wing=smoothstep(.25,.6,abs(position.z));
     float beat=uTime*9.37+vFx.w*21.8+position.x*3.1;
     transformed.z+=tail*.482*sin(beat);
     transformed.y+=wing*.29*cos(beat*.776)+tail*.061*sin(beat*1.34);
   `,
   extra:`
     float back=smoothstep(.13,.51,c.r);
     float sun=smoothstep(.35,.87,c.g)*back;
     float glint=pow(.5+.5*cos(vL.x*9.2+uTime*7.+vFx.w*11.),6.);
     glow+=vec3(1.04,.423,.062)*(sun*(.239+.397*glint)+back*(.087+vFx.z));
   `
 });
 root.add(fish);root.visible=false;
 const note=saffronSeal(root);
 const p={},a={},next={},tail={},tip={};
 const rotation=new THREE.Euler(0,0,0,'YZX'),tilt=new THREE.Quaternion();
 let n=0;
 function swim(point,t,size,bias,heat=.12,wake=0){
    if(size<=.016||n>=82)return;
    point(t,p);point(t+.001,next);
    const {x,y,z}=p,dx=next.x-x,dy=next.y-y,dz=next.z-z;
    const shade=ss(1.45,3.47,Math.hypot(camera.position.x-x,camera.position.y-y,camera.position.z-z));
    const s=shade*size;
    if(s<.016)return;
    rotation.set(.431*Math.cos(t*9.3+bias*31),-Math.atan2(dz,dx),Math.atan2(dy,Math.hypot(dx,dz)),'YZX');
    tilt.setFromEuler(rotation);
    setInst(fish,n,x,y,z,tilt,s);
    fish.fx.setXYZW(n++,0,0,heat,bias);
    glow.dot(x,y,z,3.41*s,0xffb436,.23+heat*.41);
    if(!wake)return;
    point(t,tip);
    for(let i=1;i<=14;i++){
       const v=i/14;
       point(t-v*wake,tail);
       ink.line(tip.x,tip.y,tip.z,tail.x,tail.y,tail.z,
          .058*s*(1.07-v),.058*s*(1-v),i<4?0xfffbac:0xffc137,.94*(1-v*v),.94*(1-v*v));
       Object.assign(tip,tail);
    }
 }
 function draw(target,age,guide){
    root.visible=note.visible=false;
    if(CALM||mode!=='play'||!isAdventure()||!canUseSilk()||P.fade||!TK.root.visible)return;
    const q=lineRide,t=clock,first=saffronView.glance;
    const pulled=q.group===0&&q.id>=0&&P.state==='air';
    const flying=q.group===0&&q.last===2&&q.mask===7&&P.state==='glide'&&q.carry>0;
    const hook=!target&&saffronHook(CAM.yaw);
    if(!pulled&&!flying&&first<=.005&&!hook&&age<0&&!guide)return;
    root.visible=true;ink.clear();glow.clear();n=0;
    if(pulled)saffronLeap(P,q,swim,t);
    else if(flying)saffronBloom(P,q,swim);
    else if(first>.005)saffronCall(eyeAt(skyfish[0],t,a),swim,t,first);
    if(guide)saffronGuide(guide.target,P,swim,t);
    if(hook)saffronWink(hook,ink,glow);
    if(age>=0)saffronCord(note,age,swim,ink,glow);
    ink.finish();glow.finish();
    fish.count=n;fish.visible=!!n;
    if(n)fish.instanceMatrix.needsUpdate=fish.fx.needsUpdate=true;
 }
 return {draw,root};
}
let saffronKites;
function saffronDraw(target){
 const age=saffronReelTime();
 const guide=!CALM&&P.state==='ground'&&saffronAddress();
 if(saffronView.glance>.005||lineRide.group===0||age>=0||guide){
    if(!saffronKites)saffronKites=saffronSchool();
    saffronKites.draw(target,age,guide);
 }else if(saffronKites)saffronKites.root.visible=false;
}

/* Flying paths are sampled in metres. A backward sample draws
   the last stroke of each ribbon. A forward sample steers the nose. */
function saffronCall(eye,swim,t,look){
 const [x,z]=silkRuns[0].start,y=groundAt(x,z)+.31;
 for(let i=0;i<6;i++){
    const sign=i%2?1:-1;
    const h=lineWrap(t+2.085-i*.317,2.984)/2.984;
    const size=look*ss(0,.096,h)*ss(1,.873,h)*(.591+1.42*h);
    swim((u,o)=>{
       const m=Math.max(0,u),a=m*8.68+i*.714;
       const width=Math.sin(Math.PI*m)*2.32;
       o.x=lerp(x,eye.x,m)+sign*width*Math.cos(a)+sign*1.174*(1-m);
       o.z=lerp(z,eye.z,m)+sign*width*Math.sin(a);
       o.y=lerp(y,eye.y,m*(.831+.169*m));
    },h,size,i*.41,.36,.129);
 }
}

function saffronLeap(p,q,swim,t){
 const target=eyeAt(skyfish[q.id]);
 const e=skyfish[q.id].heading,c=Math.cos(e),s=Math.sin(e);
 const count=(q.mask&1)+(q.mask>>1&1)+(q.mask>>2&1);
 // Send one dart up the live line. Its two fins split as they
 // meet the eye. Each chime leaves one more carp flying escort.
 for(const sign of [-1,1]){
    const v=q.age/.568;
    if(v>=1)break;
    swim((u,o)=>{
       const k=Math.max(0,u),a=k*TAU;
       const wave=sign*Math.sin(Math.PI*k);
       o.x=lerp(p.x,target.x,k)+c*wave*(1.918+.548*Math.cos(a));
       o.z=lerp(p.z,target.z,k)-s*wave*(1.918+.548*Math.cos(a));
       o.y=lerp(p.y+1.41,target.y,k)+wave*1.56*Math.sin(a);
    },v,(.576+.73*v)*ss(0,.141,v)*ss(1,.82,v),sign,.43,.126);
 }
 for(let i=0;i<count;i++){
    const sign=i%2?1:-1;
    const joining=q.lit&&q.flash&&i===count-1;
    const size=joining?ss(.61,.386,q.flash):1;
    const rise=count===3&&sweetArc()?1:0;
    swim((u,o)=>{
       const a=3.119*u-i*1.28;
       const side=sign*(1.94+i*.618+Math.sin(a)*.535);
       const front=1.19+1.14*Math.sin(a*1.314);
       o.x=p.x+side*c-front*s;
       o.y=p.y+.45+.797*Math.cos(a)+i*.272;
       o.z=p.z-side*s-front*c;
    },t,.641*size,i,.17+.41*rise,.149);
 }
}

function saffronBloom(p,q,swim){
 const gold=q.carry+p.airT>1.85;
 const e=skyfish[2].heading,c=Math.cos(e),s=Math.sin(e);
 const t=p.airT;
 function relative(o,side,rise,front){
    o.x=p.x+side*c-front*s;o.y=p.y+rise;o.z=p.z-side*s-front*c;
 }
 for(let i=0;i<(gold?66:18);i++){
    const d=i%2?1:-1,k=i>>1;
    const phase=hash2(k,161),gap=hash2(k,875);
    const a=(t-k*.017)/(1.026+.51*gap);
    const shape=ss(.0,.137,a)*ss(1,.718,a);
    if(!shape)continue;
    const scale=shape*(.291+.722*phase);
    swim((u,o)=>{
       const r=2.86+phase*3.74;
       const turn=(.43+1.53*u+.314*gap)*Math.PI;
       const side=d*(2.96+u*6.21+r*.681*Math.cos(turn));
       const h=2.51+u*2.12-r*Math.sin(turn)-gap*2.1;
       relative(o,side,h,-2.65+u*21.19+gap*3.14);
    },a,scale,i*.62,.193,k%3===0?.131:0);
 }
 // On a gold release a single great carp clears the letter in
 // one leap, its tail still below the wing when the nose crests.
 if(gold){
    const v=(t-.117)/1.787;
    const shape=ss(0,.219,v)*ss(1,.743,v);
    swim((u,o)=>{
       const a=Math.PI*u;
       relative(o,-15.7*Math.cos(a),9.94*Math.sin(a)-3.64,4.08+7.37*u);
    },v,shape*4.11,1.78,.054,.164);
 }
}
