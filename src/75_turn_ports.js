/* Around the ports paper skiffs catch the evening wind. Pick their
   positions on the real bathymetry so no bow can ride into an island.
   The channels on the far face carry fans of ribbon kelp instead. */
function turnHarbours(stage,paint){
 const sails=new Sheet(false),vessels=[],seed=rng(39451);
 const open=(x,s,r)=>{
    for(let j=0;j<8;j++){
       const a=x+r*Math.cos(TAU*j/8);
       const z=(TURN_SPAN/2-s+r*Math.sin(TAU*j/8))/TURN_Z;
       if(groundAt(a/TURN_X,z)>-.27)return false;
    }
    return vessels.every(k=>Math.hypot(x-k.x,s-k.s)>r+k.r+2.63);
 };
 for(let j=0;j<210;j++){
    const x=lerp(-146,146,seed()),s=lerp(38,1301,seed());
    const h=turnGround(s,x);
    const k=.517+seed()**2*1.14;
    if(h>1.32||!open(x,s,k*10.2))continue;
    if((s>421&&s<921)&&seed()<.57)continue;
    vessels.push({x,s,r:10.2*k});
    const yaw=.46*seed()+.427+1.716*Math.cos(.021*s);
    sails.at(x,h+.443,s,yaw);
    paint.roof(x,s,h+5*k,2.18*k);
    const color=flyWax[j%6],stripe=j%2?dartRed:0x1b6a9a;
    const p=(a,b,c)=>[k*a,k*b,k*c];
    for(const e of [-1,1]){
       const f=p(0,1.51,6.86*e),l=p(-2.14,.12,0),r=p(2.14,.12,0);
       sails.tri(f,l,r,dartMilk).tri(f,p(0,-1,.25*e),l,color).tri(r,p(0,-1,.25*e),f,dartFold);
       sails.tri(p(0,1.26,6.91*e),p(0,.48,5.16*e),p(2.097,.06,0),stripe);
       sails.tri(p(.11*e,.202,-4.47),p(e*2.42,.178,-1.57),p(e*3.92,.15,-12.86),0xbef0de);
    }
    sails.box(0,6*k,0,.182*k,12*k,.182*k,dartNavy);
    const sail=(x,y,z,dx=0)=>p(x+dx,y,z);
    const mast=sail(0,11.42,0),fold=sail(1.53,4.57,-3.16),clew=sail(0,1.18,-6.08);
    sails.tri(mast,fold,clew,stripe).tri(mast,fold,sail(0,1.18,0),color);
    sails.tri(sail(0,1.18,0),fold,clew,dartMilk);
    sails.tri(sail(0,8.64,.53),sail(0,1.15,.53),sail(.21,1.46,5.32),dartMilk);
    sails.tri(sail(.112,12.82,0),sail(.112,11.67,0),sail(1.27,11.92,-3.31),dartRed);
 }
 const cloth=endlessMat(stage,{motion:`
    float k=sin(position.x*.161+position.z*.14+fNow*1.72);
    local.y+=.074*k;
    local.x+=.024*k*max(0.,position.y-2.);
 `});
 turnMesh(stage,sails,cloth);
 // The kelp stems and the amber lanterns at their ends share the very
 // same moving vertex. The roots stay fixed to the hills.
 const garden=new Sheet(false),fins=[];
 function blade(x,h,s,r,w,tip,deep,sign){
    const curve=seed()*6.23;
    const leaf=(t,side)=>{
       const a=curve+t*6.71;
       const dx=Math.sin(t*4.12+curve)*t*r*.239;
       const width=(.106+Math.sin(Math.PI*t)**.664)*w;
       return [x+dx+side*Math.cos(a)*width+sign*t*t*r*.161,h+r*t,
          s+Math.sin(a*1.132)*r*.141*t+side*width*Math.sin(a)];
    };
    for(let j=0;j<8;j++){
       const a=j/8,b=(j+1)/8;
       garden.quad(leaf(a,-1),leaf(a,0),leaf(b,0),leaf(b,-1),deep);
       garden.quad(leaf(a,0),leaf(a,1),leaf(b,1),leaf(b,0),tip);
    }
    if(r<15)return;
    const p=leaf(1,0),m=w*.553;
    const a=[p[0]+m,p[1]+m,p[2]],b=[p[0]-m,p[1]+m,p[2]],c=[p[0],p[1]+m*2.76,p[2]];
    const d=[p[0],p[1]+m,p[2]+m],e=[p[0],p[1]+m,p[2]-m];
    const bead=seed()<.255?dartFoil:pearlPaint(0xff7048,.96);
    for(const pt of [a,b]){
       garden.tri(pt,c,d,bead).tri(pt,c,e,bead);
       garden.tri(pt,p,d,bead).tri(pt,p,e,bead);
    }
    fins.push(p);
 }
 for(let j=0;j<192;j++){
    const x=lerp(-147,147,seed()),s=lerp(54,1284,seed());
    const u=turnCourse(s+TURN_SPAN);
    const gap=Math.abs(u.x-x);
    if(gap<40||s>625&&s<804&&gap<92)continue;
    const h=turnGround(s+TURN_SPAN,x);
    const k=Math.min(1,.14+(gap-40)*.031);
    const tall=9+k*(12+seed()*32);
    const tip=j%3===1?0x216b8d:0x1a9e8b,deep=j%2?0x193157:0x143e54;
    for(let f=0;f<4;f++){
       blade(x+seed()*4,h-.07,s+seed()*4,tall*(.33+seed()*.82),1.19+seed()*1.49,tip,deep,Math.sign(seed()-.5));
    }
 }
 turnMesh(stage,garden,endlessMat(stage,{back:true,motion:`
    float k=sin(position.z*.16+position.x*.181+position.y*.04+fNow*1.15);
    local.x+=.068*k*max(0.,position.y);
    local.z+=.029*cos(position.y*.121+fNow*.964)*max(0.,position.y);
 `}));
 return {boats:vessels.length,lights:fins.length};
}

/* A scatter of swifts and their silver counterparts. Each little flock
   passes from one side of a nearby arch to the other in staggered time.
   The first joint lifts the wing, the second folds the feather behind it. */
function airmailFlocks(stage,back=false){
 const r=rng(back?77123:741);
 const wings=new Sheet(false);
 const breast=back?0xffe892:0xfff1ce,cap=back?0x298995:0x122c50;
 const beak=[0,.08,1.62],nape=[0,.42,.625],tail=[0,.107,-1.51],chin=[0,-.284,.144];
 for(const sign of [-1,1]){
    const shoulder=[.277*sign,.096,.42],p=[1.54*sign,.285,.227],q=[1.57*sign,.253,-.53];
    const tip=[2.623*sign,-.225,-1.61];
    wings.tri(beak,nape,shoulder,cap).tri(beak,chin,shoulder,breast);
    wings.tri(nape,shoulder,tail,cap).tri(chin,shoulder,tail,breast);
    wings.quad(shoulder,p,q,[sign*.205,.11,-.756],breast);
    wings.tri(p,q,tip,cap);
    wings.tri(tail,[0,.147,-.736],[sign*.753,.086,-2.331],cap);
 }
 const rows=back?11:14,each=back?31:16,n=rows*each;
 const mat=endlessMat(stage,{back,detail:`attribute vec4 procession;`,
    motion:`
      float wing=fNow*procession.w+procession.z;
      float lift=sin(wing)*.521+.149;
      float span=abs(position.x);
      float outer=max(0.,span-1.49);
      local.y+=(span-outer)*sin(lift)+outer*sin(lift+.281*sin(wing-.928));
      local.x*=cos(lift*.782);
      local.y+=.289*cos(wing);
    `,drift:`
      float k=fNow*.274+procession.y*4.262;
      local.x+=32.*sin(k);
      local.z+=21.*cos(k*.68);
      local.y+=4.29*sin(k*2.42+procession.z*.244);
    `,colour:`
      vPaint.a+=.046;
      vPaint.rgb*=.89+.137*sin(procession.z);
    `});
 const mesh=new THREE.InstancedMesh(wetGeometry(wings),mat,n);
 const data=new Float32Array(n*4);
 mesh.geometry.setAttribute('procession',new THREE.InstancedBufferAttribute(data,4));
 const m=new THREE.Matrix4();
 let k=0;
 for(let i=0;i<rows;i++){
    const s=49+(i+r()*.712)*(TURN_SPAN-118)/rows;
    const c=turnCourse(s+(back?TURN_SPAN:0));
    const x=c.x+(i%2?1:-1)*(41+29*r());
    const rise=14+28*r(),yaw=r()*1.02-.531;
    for(let j=0;j<each;j++){
       const u=j%2?1:-1;
       const ds=back?(r()-.5)*18:-(j>>1)*3.9+1.19*r();
       const dx=back?(r()-.5)*24:u*((j>>1)*2.32+1.09*r());
       const h=c.h+rise+(r()-.5)*(back?12:7);
       const size=back?.297+r()*.273:.416+.601*r();
       m.makeRotationY(yaw+.13*r());
       for(let a=0;a<12;a++)m.elements[a]*=size;
       m.setPosition(x+dx,h,s+ds);
       mesh.setMatrixAt(k,m);
       data.set([0,i,i*.991+j*.831+r()*.79,6.14+r()*.97],k*4);
       k++;
    }
 }
 mesh.frustumCulled=false;stage.scene.add(mesh);
 return mesh;
}
