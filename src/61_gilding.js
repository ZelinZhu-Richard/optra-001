/* Hand binding on the Dog-Ear. The front and back share the climbable
   outline, including the concave lintel. Each margin is a parallel offset
   of that edge so it stays crisp at both the top and inside corners. */
function bindDogEar(s){
 const {x,y,z,yaw,outline:page}=DOGEAR;
 const n=page.length,sepia=0x632332,leaf=0xffc154,honey=0xc37b33,bone=0xffefbf,blue=0x163f57;
 const prev=s.solid,base=s.m;
 s.solid=false;s.at(x,y,z,yaw);
 const normals=page.map(([u,v],i)=>{
    const [a,b]=page[(i+1)%n],length=Math.hypot(a-u,b-v);
    return [(b-v)/length,(u-a)/length];
 });
 const inset=page.map((pt,i)=>{
    const [a,b]=normals[(n+i-1)%n],[c,d]=normals[i];
    const k=1/(1+a*c+b*d);
    return [(a+c)*k,(b+d)*k];
 });
 function border(i,w,depth){
    return [page[i][0]+inset[i][0]*w,page[i][1]+inset[i][1]*w,depth];
 }
 // Parchment, spine bands and folded shadows along the cut.
 for(let i=0;i<n;i++){
    const j=(i+1)%n;
    if(i===5||i===10)continue;
    for(let l=0;l<15;l++){
       const a=(l-7.5)*.26,b=a+.26;
       const col=[0x9c5038,0xd89d58,0xeec484,0xfbe1a3,0xe7ae6d][l%5];
       s.quad(border(i,-.064,a),border(j,-.064,a),border(j,-.072,b),border(i,-.072,b),col);
    }
    for(const side of [-1,1]){
       for(const [w,h,c]of [[-.132,.263,sepia],[.26,.357,leaf],[.347,.48,honey],[.477,.62,0x8b272e],[.86,.919,0xf79041]]){
          s.quad(border(i,w,side*2.342),border(j,w,side*2.342),border(j,h,side*2.342),border(i,h,side*2.342),c);
       }
       for(const [d,e,c] of [[1.85,2.043,leaf],[2.042,2.344,sepia]]){
          s.quad(border(i,-.13,side*d),border(j,-.13,side*d),border(j,-.13,side*e),border(i,-.13,side*e),c);
       }
    }
 }
 for(const face of [1,-1]){
    const wall=(u,h,k=.08)=>[u,h,face*(2.3+k)];
    const triangle=(a,b,c,tone,d=.088)=>s.tri(wall(...a,d),wall(...b,d),wall(...c,d),tone);
    function stroke(a,b,w,col,d=.081){
       const [u,h]=a,[v,k]=b,length=Math.hypot(u-v,h-k);
       const i=(h-k)*w*.5/length,j=(v-u)*w*.5/length;
       s.quad(wall(u+i,h+j,d),wall(v+i,k+j,d),wall(v-i,k-j,d),wall(u-i,h-j,d),col);
    }
    function leafMark(a,b,w,dark,bright){
       const [u,h]=a,[v,k]=b,length=Math.hypot(u-v,h-k);
       const i=(h-k)*w/length,j=(v-u)*w/length;
       triangle(a,b,[(u+v)*.5+i,(h+k)*.5+j],dark,.133);
       triangle(a,b,[(u+v)*.5-i,(h+k)*.5-j],bright,.133);
    }
    // Gold and vermilion wheat in the margins. The two existing
    // footholds interrupt the binding on the uphill side.
    for(const sign of [-1,1]){
       const stem=t=>[sign*(8.8-t*.11+.29*Math.sin(t*.33)),t];
       for(let i=0;i<14;i++){
          const t=2+i*1.12,a=stem(t),b=stem(t+1.12);
          stroke(a,b,.099,0xffab44);
          const u=i%2?1:-1,h=i>10?.91:1;
          leafMark(a,[b[0]+u*h*1.37,b[1]+h*.77],.32,i%3?0xec8b3a:0xd26929,i%3?leaf:0xffdc74);
       }
       leafMark(stem(17.68),[sign*5.39,19.83],.44,honey,leaf);
       for(const v of [2.75,3.03]){
          stroke([6.31*sign,v],[10.64*sign,v],.153,0x632432,.163);
       }
       const x=sign*8.08;
       for(const v of [18.34,18.72])triangle([x-.29,v],[x+.29,v],[x,v-(v<18.6?.56:-.56)],bone);
       for(let i=0;i<3;i++){
          const h=4.11+4.36*i;
          leafMark([sign*9.88,h-.31],[sign*9.88,h+.31],.176,leaf,bone);
       }
    }
    // A brass wind dial stamped into marbled blue paper.
    const cx=-1.08,cy=21.89;
    const polar=(i,r,offset=0)=>[cx+r*Math.sin(i*TAU/48+offset),cy+r*Math.cos(i*TAU/48+offset)];
    const p=(i,r,k)=>wall(...polar(i,r),k);
    for(let i=0;i<48;i++){
       const j=i+1;
       for(const [lo,hi,za,zb,col] of [
          [0,2.65,.161,.157,i%4===0?0x224c6a:blue],[2.65,2.83,.153,.219,0xf0ad4e],
          [2.83,3.21,.219,.221,0x5a1924],[3.21,3.46,.221,.262,i%3?leaf:bone],
          [3.46,3.69,.262,.073,i%2?0x753533:0x95382a]
       ]){
          if(!lo)s.tri(p(i,hi,zb),p(j,hi,zb),wall(cx,cy,za),col);
          else s.quad(p(i,hi,zb),p(j,hi,zb),p(j,lo,za),p(i,lo,za),col);
       }
       if(i%2===0)stroke(polar(i,3.17),polar(i,i%6?3.01:2.87),i%6?.061:.128,bone,.249);
       if(i%6===0){
          const peak=polar(i,i%12===0?2.47:1.79);
          triangle([cx,cy],polar(i-3,.92),peak,honey,.193);
          triangle([cx,cy],polar(i+3,.92),peak,bone,.193);
       }
    }
    for(const side of [-1,1]){
       const a=[cx+.76*side,25.44],b=[cx+side*2.47,25.37];
       stroke(a,b,.097,honey,.176);
       leafMark([cx+side*1.57,25.89],[cx+side*3.5,25.57],.16,honey,leaf);
    }
 }
 // A thin gold rule is printed on the turned corner itself.
 const fold=(u,v)=>[4+u*6.8-v*1.4,28-u*11-v*10.6,2.523+v*1.75];
 for(const [k,col] of [[.068,0xbc6129],[.131,0xedac43]]){
    s.quad(fold(k,k),fold(1-k*2,k),fold(1-k*2,k+.023),fold(k,k+.023),col);
    s.quad(fold(k,k),fold(k,1-k*2),fold(k+.02,1-k*2),fold(k+.02,k),col);
    s.quad(fold(1-k*2,k),fold(k,1-k*2),fold(k,1-k*2-.021),fold(1-k*2-.021,k),col);
 }
 s.solid=prev;s.m=base;
}
