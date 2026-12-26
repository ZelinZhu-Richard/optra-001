/* At the trailhead, two wind vanes answer the same spring of heated air
   that catches the letter. Every pleat is cut along the grain of the flag. */
const drawFlyleaf=(()=>{
 const {x,y,z}=GRATE,brass=0xf1a326,milk=0xffebad,red=0xc32817,deep=0x712b27;
 const trim=new Sheet(false).at(x,y,z);
 trim.ring(20,1.493,.162,1.57,.22,deep,0x81241e);
 trim.ring(20,1.57,.22,1.53,.37,brass,0xa74519).ring(20,1.53,.37,1.29,.374,0xffc23b,0xf28a13);
 trim.ring(20,1.29,.37,1.22,.17,deep,red);
 for(let k=0;k<12;k++){
   const a=k*TAU/12,c=Math.cos(a),s=Math.sin(a);
   trim.at(x+s*1.44,y,z+c*1.44,a);
   trim.box(0,.028,0,.171,.462,.172,deep,brass);
   trim.box(0,.166,.061,.21,.097,.16,0xffae28,milk);
   trim.tri([-.141,.388,.057],[.14,.388,.057],[0,.392,-.148],milk);
 }
 const vane=new Sheet(false).at(0,0,0);
 for(let j=0;j<6;j++){
   const a=j*TAU/6,pt=(r,b,d)=>[Math.cos(a+b)*r,Math.sin(a+b)*r,d];
   vane.tri([0,0,0],pt(.478,.04,.022),pt(.326,.845,.158),j%2?milk:0xff5c10);
   vane.tri([0,0,0],pt(.326,.845,.158),pt(.151,1.13,.135),j%2?brass:red);
 }
 vane.at(0,0,.063,0,Math.PI*.5).ring(9,.115,0,.071,.116,brass).disc(9,.071,.116,red);
 const wheels=flock(vane,2,{crease:.164});
 const flags=new Sheet(false);
 for(const d of [-1,1]){
   const tx=x+d*2.15;
   trim.at(tx,y,z);
   trim.ring(7,.29,-.36,.198,.439,deep,0x96321b,.07).disc(7,.2,.44,brass);
   trim.box(0,1.65,0,.138,2.7,.136,0xbd3017).box(0,1.21,0,.152,.95,.146,deep);
   for(const level of [.36,.55,1.43,1.7,2.658,2.802]){
      trim.ring(7,.136,level,.141,level+.086,brass,0xffd681);
   }
   trim.ring(6,.147,2.878,.032,3.63,0xfb8c1f,0xc84b1d);
   trim.ring(8,.081,3.55,.02,3.76,brass,milk);
   const tab=(u,h,f=0)=>[d*u,h,Math.sin(u*4.3)*.126+f];
   flags.at(0,0,0);
   for(let j=0;j<11;j++){
     const l=j*.141+.042,r=l+.141;
     const top=u=>2.56+.033*Math.sin(u*5)-u*.031;
     const bottom=u=>1.58+.052*Math.sin(u*5)+u*.073;
     const flag=j<1?brass:j===1?milk:j<9?red:0xf04f11;
     if(j<9){
       flags.quad(tab(l,bottom(l)),tab(r,bottom(r)),tab(r,top(r)),tab(l,top(l)),flag);
     }else{
       const rise=u=>(u-1.311)/.282;
       flags.quad(tab(l,bottom(l)),tab(r,bottom(r)),tab(r,2.12-.303*rise(r)),tab(l,2.12-.303*rise(l)),flag);
       flags.quad(tab(l,2.12+.255*rise(l)),tab(r,2.12+.255*rise(r)),tab(r,top(r)),tab(l,top(l)),flag);
     }
   }
   for(const face of [1,-1]){
     const p=(u,h)=>tab(u,h,face*.069);
     flags.tri(p(.392,2.201),p(1.181,2.384),p(.631,2.083),0xfff2ce);
     flags.tri(p(.631,2.083),p(1.181,2.384),p(.674,1.884),brass);
     flags.tri(p(.711,2.042),p(1.181,2.384),p(.926,1.802),milk);
   }
   flags.at(0,0,0);
 }
 model(trim,{crease:.106});
 // Move each banner's local origin to its post before applying gusts.
 for(let j=0;j<flags.p.length;j+=3)flags.p[j]+=Math.sign(flags.p[j])*2.15;
 const m=model(flags,{crease:.078,wave:`
    float lengthwise=max(0.,abs(position.x)-2.15);
    transformed.y+=lengthwise*(.046*sin(lengthwise*6.-uTime*3.11));
    transformed.z+=lengthwise*(.079*sin(lengthwise*4.-uTime*4.04+position.y*.41));
 `});m.position.set(x,y,z);
 const paths=3,divisions=30;
 const geometry=new THREE.BufferGeometry(),verts=new THREE.BufferAttribute(new Float32Array(paths*(divisions+1)*6),3);
 geometry.setAttribute('position',verts);
 const indices=[];
 for(let i=0;i<paths;i++)for(let j=0;j<divisions;j++){
   const a=(i*(divisions+1)+j)*2;indices.push(a,a+1,a+2,a+2,a+1,a+3);
 }
 geometry.setIndex(indices);
 const streak=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color:0xffcd6b,side:THREE.DoubleSide,transparent:true,opacity:.574,blending:THREE.AdditiveBlending,depthWrite:false}));
 scene.add(streak);streak.visible=false;streak.frustumCulled=false;
 let phase=.6,last=0;
 return t=>{
   const k=currentStrength(currents[0]);
   const near=mode!=='title'&&horiz(P,GRATE)<122;
   wheels.visible=near;
   if(!near){streak.visible=false;return;}
   const speed=CALM?0:1.06+Math.min(4,SKY.u*.38);
   const age=36-currents[0].heat;
   phase+=clamp(t-last,0,.1)*(speed+(!CALM?k*7.13:0));last=t;
   for(const i of [0,1]){
     const d=2*i-1;
     setInst(wheels,i,x+d*2.15,y+3.16,z+.171,Q4.setFromEuler(E3.set(0,.17*d,.64+d*phase)),1);
   }
   wheels.instanceMatrix.needsUpdate=true;
   streak.visible=!CALM&&k>.01;
   if(!streak.visible)return;
   for(let i=0;i<paths;i++){
     const a=i*TAU/paths;
     for(let j=0;j<=divisions;j++){
       const s=j/divisions,u=s*.44+(age*.436+i*.34)%1.47-.44,h=sat(u);
       const r=1.016+h*2.4,angle=a+t*.94-h*7.01;
       const X=x+Math.cos(angle)*r,Y=y+.287+24*h,Z=z+Math.sin(angle)*r;
       const width=Math.sin(s*Math.PI)*(.085+h*.148)*ss(0,.061,h)*(1-ss(.67,1,h));
       const n=2*(i*(divisions+1)+j);
       verts.setXYZ(n,X-width*Math.cos(angle),Y-width*.43,Z-width*Math.sin(angle));
       verts.setXYZ(n+1,X+width*Math.cos(angle),Y+width*.43,Z+width*Math.sin(angle));
     }
   }
   streak.material.opacity=.591*k*ss(0,.41,age);
   verts.needsUpdate=true;
 };
})();
