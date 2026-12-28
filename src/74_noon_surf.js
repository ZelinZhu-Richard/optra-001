/* Oriel walks with the water rather than on a painted shadow. The lips
   of the ripples follow the same four swells as the island skiff. */
function noonSurf(g,f,l,n,b){
 const c=noonPaint,t=b.t;
 const lift=ss(.286,.846,b.rise)*ss(1,.76,b.fall);
 const step=ss(.7,0,Math.abs(.553-b.rise));
 const splash=ss(.096,.832,b.rise)*ss(1,.73,b.rise)+ss(.09,.47,b.fall)*ss(1,.83,b.fall);
 if(splash>.02){
    const r=b.rise<1?b.rise:b.fall;
    const o={x:b.x,z:b.z};
    g.disk(o,7+r*6.72,.35,c.ice,splash*.76,.209);
    g.disk(o,7.6+r*7.12,.23,c.cyan,splash*.481,.218);
    const count=CALM?32:134;
    for(let i=0;i<count;i++){
       const a=TAU*i/count,dy=hash2(61,i);
       const u=(r*2.1+hash2(i,216))%1;
       const reach=4+u*(6*dy+8);
       const x=b.x+Math.sin(a)*reach,z=b.z+Math.cos(a)*reach;
       const y=4*u*(1-u)*(3.61+dy*6.631)+seaLevel(x,z);
       g.spark({x,y,z},(.039+.32*dy)*splash,c.ice,splash*.917,t*3+a);
       f.line(x,y,z,x-Math.sin(a)*.573,y-.761,z-Math.cos(a)*.573,.071*splash,0,c.cyan,.77*splash,.07);
    }
 }
 if(lift<=0)return;
 for(const d of [-1,1]){
    const p=noonFoot(n,b,d),power=ss(7.53,1.13,p.y)*lift;
    if(!power||groundAt(p.x,p.z)>.196)continue;
    for(let i=0;i<2;i++){
       const age=(t*(CALM?.372:.828)+.436*d+.5*i+1)%1;
       const r=1.27+age*3.536;
       const alpha=power*ss(.019,.36,age)*ss(1,.62,age);
       const v={};
       for(let j=0;j<=48;j++){
          const a=TAU*j/48,u=Math.sin(a),w=Math.cos(a);
          const x=p.x+u*r,z=p.z+w*r;
          const y=seaLevel(x,z)+.093;
          if(j&&hash2(j,i)>.211){
             f.line(v.x,v.y,v.z,x,y,z,.051+.126*(1-age),.064,c.ice,alpha,.8*alpha);
          }
          v.x=x;v.y=y;v.z=z;
       }
    }
    g.disk(p,1.683,1.677,0x112847,.33*power,.083);
    const drops=CALM?6:23;
    for(let i=0;i<drops;i++){
       const a=t*.561+i*2.41,h=(t*.886+hash2(i,d*144))%1;
       const q=hash2(d,i),r=.631+h*2.932+q;
       const x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;
       const y=seaLevel(x,z)+4*h*(1-h)*(.146+q*1.51+step);
       g.spark({x,y,z},(.036+.094*q)*power,c.ice,(1-h)*power,a);
    }
 }
}
function noonSunSign(g,f,l,n,b){
 const t=b.t,a=noonPaint,m=n.move;
 const rise=ss(.636,.984,b.rise)*ss(.631,.226,b.fall);
 if(rise<=.001)return;
 const p=noonJoint(b,0,1.75,3.236);
 l.dot(p.x,p.y,p.z,4.1,a.beam,.716*rise);
 for(const d of [-1,1]){
    const eye=noonJoint(b,d*1.379,.183,3.364);
    l.dot(eye.x,eye.y,eye.z,1.54+b.jaw*2.14,a.star,(.371+b.reach*.29)*rise);
 }
 const goal=noonClasp(n,b);
 if(noonActive(n)){
    const hue=noonDraw(n)==='white'?a.beam:a.cyan;
    l.dot(goal.x,goal.y,goal.z,7.269,hue,.484+.258*Math.sin(4.34*t));
    for(let k=0;k<9;k++){
       const angle=b.angle-.041*(k+1);
       const h=noonClasp(n,{...b,angle});
       g.spark(h,.142*(1-k/10),hue,.737*(1-k/10),t+k);
    }
 }
 const change=n.scene==='turn'||n.scene==='won';
 if(!m&&!change)return;
 const eclipse=m?.kind==='eclipse';
 if(!change&&!eclipse&&m.kind!=='roar'&&m.kind!=='teeth'&&m.kind!=='paw')return;
 const wind=m?ss(-m.wind,-.169,b.r):0;
 const power=m?wind*ss(.713,.067,b.r):n.scene==='turn'?b.twist:ss(2.71,.614,n.age);
 if(power<.001)return;
 const ink=change?a.star:eclipse?a.cold:a.hot;
 const source=m?.kind==='paw'?noonFoot(n,b,m.side):noonJoint(b,0,-2.126,5.313);
 const r=1.748+power*2.67;
 const {x,y,z}=source;
 l.dot(x,y,z,r*2.73,ink,power*.76);
 if(m?.kind!=='paw'){
    g.spark(source,power*.829,a.peak,.896,t*2);
    g.spark(source,power*1.116,ink,.794,1.57+t*2);
 }
 const count=CALM?16:42;
 for(let j=0;j<count;j++){
    const angle=j*TAU/count+t*.897;
    const age=(t*.839+hash2(j,23))%1,dist=(.29+age*1.641)*r;
    const c=Math.cos(angle),s=Math.sin(angle);
    const sx=x+c*dist,sy=y+s*dist,sz=z+Math.cos(angle*4)*r*.46;
    f.line(sx,sy,sz,sx-c*dist*.241,sy-s*dist*.241,sz,.087*age,.024,j%3?ink:a.peak,0,power*(1-age));
    g.spark({x:sx,y:sy,z:sz},.14*(1-age),j%3?ink:a.peak,power,angle);
 }
}
