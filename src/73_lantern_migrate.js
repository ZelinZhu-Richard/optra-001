/* A lantern is a landmark. Successive batches of moths catch up with
   the lit section of the train, then the whole brood overtakes it. */
function vermMothling(s){
 const {shadow,blue,sky,ice,moon,milk,brass,pink}=mothGlass;
 for(const sign of [-1,1]){
    const p=(u,v,h)=>[u,h,v*sign];
    const light=p(.37,1.1,.39),root=p(.102,.02,0);
    const left=p(.15,.849,.16),k=p(-.321,.729,.19),j=p(-.19,.438,.076);
    s.tri(root,light,left,ice);
    s.tri(left,light,p(-.039,1.041,.231),sky);
    s.tri(root,left,p(.37,.68,.31),moon);
    s.tri(left,root,j,blue);
    s.tri(j,root,k,ice);
    s.tri(k,root,p(-.58,.317,.122),brass);
    s.tri(p(.168,.66,.283),p(.317,.917,.374),p(.205,.816,.327),milk);
    s.tri(p(-.58,.315,.124),k,p(-.787,.87,.263),pink);
 }
 s.tri([-.66,0,0],[.26,.13,.113],[.26,.13,-.113],shadow);
 s.tri([-.62,.01,0],[.29,.017,.076],[.29,.017,-.076],milk);
}
function vermMigration(root){
 const s=new Sheet(false);vermMothling(s);
 const n=186;
 const m=paper({inst:true,crease:.11,wave:`
    float flap=sin(aFx.w*6.283+vL.x*.74);
    float a=flap*.694;
    float b=abs(position.z);
    transformed.y=position.y*cos(a)+b*sin(a);
    transformed.z=sign(position.z)*(b*cos(a)-position.y*sin(a));
    transformed.x+=.083*flap*b;
 `,extra:`glow+=c*.49;`});
 const little=vermBatch(root,m,s,n);
 const glow=chaseGlows(root,19,n*2),q={},p={},rot=new THREE.Euler(),facing=new THREE.Quaternion();
 const brood=Array.from({length:n},(_,i)=>({
    w:hash2(598,i),a:hash2(i,746),b:hash2(29,i),turn:hash2(i,914),height:hash2(i,697)
 }));
 function draw(bed,d,t){
    const last=d?.phase==='finish',seen=d?.phase==='rise'||last;
    const free=!d&&!!journal.line.wins&&caravan.awake;
    glow.clear();little.visible=seen||free;
    if(!little.visible){glow.finish();return;}
    const end=last?(linePrizeTicks-d.cue)*STEP:0;
    const time=d?d.tick*STEP:t;
    const fan=last?ss(1.09,3.21,end)*ss(8.4,7.31,end):0;
    const gate=free?caravan.rider?.u??8:lineGates[d.stage].at;
    const stage=seen&&!last?1-d.cue/d.start:0;
    let size=0;
    const count=free?19:last?CALM?73:n:CALM?22:48;
    for(let i=0;i<count;i++){
       const e=brood[i],sign=i%2?1:-1;
       let x,v,h,r;
       if(last&&i<11){
          // A few settle around Orra's hands. Keep them just
          // outside the silhouette of her two star flowers.
          const a=end*(2+e.a)+e.w*TAU;
          x=letterSeat+.256+Math.sin(a)*(.229+e.b*.48);
          v=letterEdge+sign*(.263+e.w*.876)+.164*Math.cos(a);
          h=.558+1.38*e.height+.247*Math.sin(2*a);
          r=(.059+.052*e.b)*ss(.23+e.w,1.59+e.w,end);
       }else if(last){
          const k=end-3.801,a=e.w*TAU+k*(1.53+e.turn*.466);
          x=137.36+k*5.813-103*e.b;
          v=sign*(5.762+e.turn*13.16+3.316*Math.cos(a));
          h=2.06+e.height*8.183+4.26*Math.sin(a+e.b*8)+2.26*k;
          r=(.377+e.a*.64)*fan;
       }else if(free){
          const a=time*(.773+.261*e.a)+e.w*TAU;
          x=gate+6.21+17*e.b+4.717*Math.sin(a);
          v=sign*(6.974+2.246*Math.sin(a)+1.061*Math.cos(1.237*a));
          h=.668+3.194*e.height+.961*Math.cos(4*a);
          r=.107+.179*e.a;
       }else{
          const u=ss(e.turn*.254,1,stage);
          x=gate-1.96+u*(8.81-16*e.b);
          v=sign*(1.54+e.height*8.71)*u+e.w;
          h=2.89+u*e.b*14.67+2.73*Math.sin(4.3*u+e.w);
          r=(.147+e.height*.349)*ss(.039,.26,u)*ss(1,.65,u);
       }
       if(r<.001)continue;
       lineSpot(bed,x,0,0,q);
       lineOffset(q,x-q.u,v,h,p);
       const phase=time*(CALM?1.188:2.467+e.turn*.718)+i*.618;
       const spin=Math.sin(time*2.81+i*1.382);
       const a=Math.atan2(-q.az,q.ax)+spin*.511;
       facing.setFromEuler(rot.set(.39*Math.sin(phase*1.6),a,Math.asin(q.ay)+.282*spin,'YXZ'));
       p.y+=r*.252*Math.sin(phase*TAU);
       setInst(little,size,p.x,p.y,p.z,facing,r);
       little.fx.setXYZW(size++,0,0,.23+.25*e.height,phase%1);
       glow.dot(p.x,p.y,p.z,r*3.36,e.height>.58?0x62dcff:0xffb443,.749);
    }
    little.count=size;
    little.instanceMatrix.needsUpdate=little.fx.needsUpdate=true;
    glow.finish();
 }
 return draw;
}
