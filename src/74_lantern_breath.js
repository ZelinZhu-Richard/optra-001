/* Short curls of hot air rising from the two folded gills. Anchor them
   to the actual neck joint. The curves are a pure function of rail time
   so a scrubbing passenger sees the same threads in either direction. */
function vermBreath(root){
 const ink=chaseInk(root,5,260),last={},p={};
 return (head,clock)=>{
    ink.clear();
    const d=Math.hypot(head.x-P.x,head.y-P.y,head.z-P.z);
    if(d>56||caravan.duty){ink.finish();return;}
    const bright=windSight.on||P.state==='glide';
    const amount=(1-ss(35,56,d))*(CALM?.38:bright?.97:.78);
    for(const side of [-1,1])for(let k=0;k<(CALM?1:3);k++){
       const phase=(CALM?.41:clock*.89+k*.333+side*.043+1)%1;
       const tone=k===0?0xfff7c4:k===1?0x8dfaff:0xffcc54;
       let a=0,b=0;
       for(let j=0;j<=18;j++){
          const u=clamp(phase+j/54-.212,0,1);
          const psi=u*4.51+k*1.836;
          const pin=3.13*(1-u)-.49+Math.cos(psi)*(1.57+u*2.86);
          const width=side*(4.11-u*1.312+1.916*Math.sin(psi)*u);
          lineOffset(head,pin,width,.037+14.22*u,p);
          const fade=Math.sin(Math.PI*j/18)*ss(.015,.237,u)*(1-ss(.681,.998,u))*amount;
          const span=(k===1?.078:.055)*(.273+fade);
          if(j&&a+fade>.015){
             ink.line(last.x,last.y,last.z,p.x,p.y,p.z,b*4.36,span*4.36,tone,a*.114,fade*.114);
             ink.line(last.x,last.y,last.z,p.x,p.y,p.z,b,span,tone,a*.852,fade*.852);
          }
          Object.assign(last,p);a=fade;b=span;
       }
    }
    ink.finish();
 };
}
