/* Edda, the book whale. The planes of the rostrum meet in a smile.
   Throat pleats, flukes and the chart in gold on her back use the same
   sections, so the whole spine can undulate with no cracks in the ink. */
function bindEdda(root,draw=model){
 const lapis=0x254889,abyss=0x131d46,ink=0x192953,light=0x398aaa;
 const sea=0x3fc2cb,gold=0xffc741,cream=0xffedbe,leaf=0x68eae7;
 const body=new Sheet(false),etch=new Sheet(false);
 // z, half-width, keel, smile, crown
 const rings=[
   [39,.17,-1.34,.876,1.118],[37,4.912,-3.336,1.341,3.497],
   [33.26,8.062,-5.767,1.224,5.434],[28.7,10.116,-7.82,.151,7.158],
   [22.7,11.82,-9.134,-1.743,8.873],[15.4,12.74,-10.02,-2.364,10.035],
   [7.3,12.74,-10.29,-2.587,10.59],[-1,11.913,-9.669,-2.622,10.338],
   [-9.423,10.7,-7.822,-2.113,9.264],[-16.81,8.724,-6.317,-1.169,7.664],
   [-23.4,6.41,-4.391,-.812,6.429],[-30.1,4.191,-2.418,-.018,4.423],
   [-36.6,2.72,-1.153,.48,2.913],[-41.17,2.254,-.513,.556,2.06],
   [-46.23,1.132,.282,.947,1.77],[-49.45,.061,.684,.944,1.03]
 ];
 // The ridge above the water folds around an ivory belly like a dust jacket.
 function point(k,i,d=1){
    const [z,w,keel,lip,crown]=rings[k];
    const a=[0,.37,.699,.901,1,1.012,.999,.912,.758,.49,.25,0][i];
    const v=[1,.953,.771,.49,.216,.068,0,.344,.688,.892,.972,1][i];
    return [d*w*a,lerp(lip,i<6?crown:keel,v),z];
 }
 const mixPt=(a,b,k)=>a.map((v,j)=>lerp(v,b[j],k));
 function seam(k,i,d,u=0,v=0,offset=.078){
    const a=mixPt(point(k,i,d),point(k,i+1,d),v);
    const b=mixPt(point(k+1,i,d),point(k+1,i+1,d),v);
    const p=mixPt(a,b,u);p[0]+=d*offset;p[1]+=offset*(i<3?1:i<6?.21:-.7);return p;
 }
 const eyes=[];
 for(const d of [-1,1]){
    for(let k=0;k<rings.length-1;k++)for(let i=0;i<11;i++){
       const r=hash2(k,167+i);
       const palette=[
         [0x2a5793,0x355691],[0x253f82,0x294d89],[0x24447d,0x2e5885],
         [0x173361,0x233f70],[0x1d315d,0x16244d],[0x0f193b,0x162441],
         [0xf5deb7,0xcacada],[0xe1dccf,0xd0dcdf],[0xb3cedd,0xe9e1bf],
         [0xcdcfc2,0xc6d4dd],[0x97bdce,0xd6d4ce]
       ];
       const col=palette[i];
       const c=k>=10&&i>5?[0x7fb1c6,0x517ba7]:col;
       const a=point(k,i,d),b=point(k+1,i,d),m=point(k+1,i+1,d),n=point(k,i+1,d);
       body.tri(a,b,m,c[+(r<.46)]).tri(a,m,n,c[+(r<.64)]);
       if(i>=6&&i<11&&k>0&&k<10){
          for(const v of [.08,.561]){
             const q=(u,f)=>seam(k,i,d,u,v+f,.069);
             body.quad(q(0,0),q(1,0),q(1,.057),q(0,.057),0x6e92b6);
          }
       }
       if(i===5&&k<11){
          etch.quad(seam(k,i,d,0,.741),seam(k,i,d,1,.741),seam(k,i,d,1,.928),seam(k,i,d,0,.928),k<6?cream:gold);
          if(k<5)body.quad(seam(k,i,d,0,.054),seam(k,i,d,1,.054),seam(k,i,d,1,.631),seam(k,i,d,0,.631),0x0a1325);
       }
       // Gilt feathers in the side plates with mint-coloured leading edges.
       if(i===2&&k>=4&&k<13){
          const q=(u,v)=>seam(k,i,d,u,v,.117);
          etch.tri(q(.19,.34),q(.78,.659),q(.94,.56),k%3?leaf:cream);
          etch.tri(q(.43,.239),q(.81,.413),q(.93,.338),k%3?light:gold);
       }
    }
    // The luminous arch of an eye is large enough to read from shore.
    const socket=branch(root,d*11.98,.65,21.11);
    socket.rotation.y=d*1.39;
    const eye=new Sheet(false);
    const oval=(a,r,h,z)=>[Math.cos(a)*r,Math.sin(a)*h,z];
    for(let i=0;i<18;i++){
       const a=TAU*i/18,b=a+TAU/18;
       for(const [r,h,z,w,m,p,c] of [[1.95,1.38,-.23,1.621,1.207,.219,abyss],[1.621,1.207,.219,1.48,1.083,.28,gold],[1.48,1.083,.28,1.18,.949,.344,ink],[1.18,.949,.344,.79,.79,.462,0xeff4da],[.79,.79,.462,.59,.59,.55,0xff9d1c]]){
          eye.quad(oval(a,r,h,z),oval(b,r,h,z),oval(b,w,m,p),oval(a,w,m,p),c);
       }
       eye.tri(oval(a,.591,.591,.548),oval(b,.591,.591,.548),[0,0,.619],0x050b20);
    }
    eye.box(-d*.308,.302,.622,.264,.263,.1,0xfffefb);
    draw(eye,{crease:.038,extra:'glow+=c*.717;'},socket);
    eyes.push(socket);
    for(let k=0;k<7;k++){
       const j=Math.floor(k/4)+4,l=(k%4)/4;
       const at=seam(j,3,d,l,.357+.211*Math.sin(k*1.7),.116);
       const size=.337+.194*Math.sin(k*2.7);
       const u=(m,n)=>[at[0],at[1]+n*size,at[2]+m*size];
       etch.quad(u(1,0),u(0,.67),u(-1,0),u(0,-.67),k===3?gold:leaf);
    }
    // A polar chart extends from the jaw to the tail.
    let prev=null;
    for(let k=6;k<=13;k++){
       for(let j=0;j<3;j++){
          const f=j/3,h=(k+f)*2.77,v=.45+.229*Math.sin(h);
          const q=(x,y)=>seam(k,3,d,f+x,v+y,.176);
          const node=q(0,0);
          if(prev)spar(etch,prev,node,.039,0x7dd8de);
          prev=node;
          const w=j===1?.093:.053;
          etch.quad(q(-w,0),q(0,-w*2.01),q(w,0),q(0,w*2.01),k%3?leaf:gold);
       }
    }
    // Two sculpted flukes on a flexible peduncle.
    const c=[0,.88,-43.4],b=[d*2.124,.72,-40.1],tip=[d*18.36,3.46,-51.482];
    const lip=[d*10.74,1.68,-43.31],heel=[d*8.31,1.38,-50.42],notch=[0,.93,-47.35],ridge=[d*6.42,3.1,-45.02];
    const rim=[b,lip,tip,heel,notch,c];
    for(let j=0;j<rim.length-1;j++){
       const u=rim[j],v=rim[j+1];
       body.tri(u,v,ridge,[lapis,light,0x305994,ink,lapis][j]);
       body.tri(u,v,[d*6.69,.46,-45.732],0x93d4dc);
       if(j<3){
          const edge=(a,t)=>mixPt(ridge,a,t).map((x,l)=>x+(l===1?.058:0));
          etch.quad(edge(u,.846),edge(u,.941),edge(v,.941),edge(v,.846),j===2?gold:leaf);
       }
    }
    for(let j=0;j<5;j++){
       const v=j/5;
       const a=mixPt(heel,tip,v),b=mixPt(heel,tip,v+.12);
       etch.tri(a,b,mixPt(a,ridge,.69).map((x,i)=>i===1?x+.19:x),j%2?cream:leaf);
    }
 }
 const wave=`float tail=smoothstep(17.,51.,-position.z);
    transformed.y+=tail*(7.22*sin(1.43*uTime+.067*position.z)+2.62*sin(.81*uTime+.087*position.x));
    transformed.x+=tail*1.45*sin(uTime*1.29+.045*position.z);`;
 draw(body,{crease:.236,wave,extra:'glow+=c*.142;'},root);
 draw(etch,{crease:.047,wave,extra:'glow+=c*1.315;'},root);
 const fins=[];
 for(const d of [-1,1]){
    const fin=branch(root,d*10.63,-1.52,10.392);
    const f=new Sheet(false);
    const p=(x,y,z)=>[d*x,y,z];
    const base=p(-.512,0,0),tip=p(22.36,1.131,-22.37),middle=p(9.62,1.66,-6.87);
    const rim=[p(0,1.78,3.41),p(5.82,.91,1.027),p(13.64,1.09,-3.176),p(19.57,1.11,-12.74),tip,
      p(16.1,-.13,-17.2),p(7.33,-1.24,-9.88),p(-.3,-1.43,-6.28),base];
    for(let j=0;j<rim.length;j++){
       const a=rim[j],b=rim[(j+1)%rim.length];
       f.tri(middle,a,b,[lapis,light,sea,0x92ded0,light,ink,lapis,ink,lapis][j]);
       f.tri(p(7.41,-1.41,-5.744),a,b,j%2?0x84b2c9:0xcae4dd);
       const g=(v,k)=>mixPt(v,middle,k).map((u,i)=>i===1?u+.074:u);
       f.quad(g(a,.04),g(a,.123),g(b,.123),g(b,.04),j===3?leaf:gold);
       if(j>=1&&j<=5)f.tri(g(mixPt(a,b,.17),.226),g(mixPt(a,b,.47),.678),g(mixPt(a,b,.722),.226),0x9ee5e2);
    }
    draw(f,{crease:.159,extra:'glow+=c*.285;'},fin);
    fins.push({fin,d});
 }
 return (t,lift=0)=>{
    for(const {fin,d} of fins){
       fin.rotation.z=d*(-.133+(CALM?.067:.298)*Math.cos(1.032*t));
       if(lift)fin.rotation.z+=lift*(d>0?1:.48);
       fin.rotation.x=.144*Math.sin(1.032*t+.811);
    }
    const blink=1-ss(.186,.004,Math.abs(((t+1.763)%6.789)-2.16))*.917;
    for(const eye of eyes)eye.scale.y=blink;
 };
}
