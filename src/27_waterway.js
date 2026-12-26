/* Marble, the paper koi. The reference line runs parallel to the post
   between arches, rises over the crossings and dives through the back of
   the sheet. Divide into equal physical lengths AFTER bending the page.
   Otherwise the tail stretches on the outside of Quire. */
const finJoints=39,finSpacing=3;
function marbleHead(s){
 return s+108+24*Math.sin((s-1420)*.011)+13*Math.sin((s-1406)*.017);
}
function marblePoint(s,t,nose,o={}){
 const course=turnCourse(s);
 const turn=1-2*ss(1604,1790,s)+2*ss(2230,2460,s);
 const near=1-Math.abs(turn);
 const fade=ss(1341,1475,s)*(1-ss(2511,2670,s));
 const u=Math.min(1,(nose-s)/104);
 const wave=2.16*t+(nose-s)*.081;
 const x=course.x+turn*(55+9*Math.sin(s*.039))+(1.65+8.53*u*u)*Math.sin(wave);
 const base=.91*course.h+31+10*Math.cos(s*.022)+near*34;
 const y=lerp(-99,base,fade)+2.64*Math.cos(wave*.74);
 const f=curlFrame(s);
 o.s=s;o.xLocal=x;o.hLocal=y;
 intoCurl(f,x,y,o);
 const angle=.185*Math.sin(wave-.81)+.291*Math.cos(.022*s);
 o.sky=curlAxis(f,-Math.sin(angle),Math.cos(angle),0,o.sky);
 return o;
}
function marbleSpine(s,t,bones=[]){
 const nose=marbleHead(s),probe={};
 let z=nose,step=finSpacing;
 for(let j=0;j<finJoints;j++){
    const b=bones[j]||(bones[j]={});
    if(j){
       const a=bones[j-1];
       for(let i=0;i<4;i++){
          marblePoint(z-step,t,nose,probe);
          const len=Math.hypot(probe.x-a.x,probe.y-a.y,probe.z-a.z);
          step*=finSpacing/Math.max(.01,len);
          if(Math.abs(len-finSpacing)<.00018)break;
       }
       z-=step;
    }
    marblePoint(z,t,nose,b);
 }
 return bones;
}

// A breach through the seam for a complete reply. The last shot shares
// the live camera and skin. As the lens pulls away the fish swims out of
// the sheet and keeps circling the world on the cover. Integrating a
// velocity ramp gives matched first derivatives past the turn.
function replyPoint(a,nose,out={}){
 const lift=(t,d)=>t<0?0:t>d?t-.5*d:t*t/(2*d);
 const phase=.41+.137*(a-1.25)+.903*lift(a-1.91,1.85)-.73*lift(a-4.6,2.03);
 const start=ss(.43,3.29,a);
 const ripple=Math.sin(.873*a+1.17);
 const spread=ss(1.87,4.09,a);
 const orbit=152+77*start+29*ripple*spread+14*Math.cos(a*1.85)*spread;
 const yaw=2.95*nose+(nose-a)*3.28;
 const sway=3+12*ss(0,.965,nose-a);
 const depth=-112+107*(a-lift(a-2.57,1.481))+(28*ripple+12*Math.sin(1.972*a))*spread;
 out.x=depth+sway*Math.sin(yaw);
 out.y=orbit*Math.cos(phase);
 out.z=orbit*Math.sin(phase);
 const roll=.27*Math.sin(.83*yaw);
 out.sky=out.sky||{};
 out.sky.x=Math.sin(roll);
 out.sky.y=Math.cos(phase)*Math.cos(roll);
 out.sky.z=Math.sin(phase)*Math.cos(roll);
 return out;
}
function replySize(age){return 1.07+.59*ss(1.94,4.82,age);}
function replySpine(age,bones=[]){
 const len=finSpacing*replySize(age);
 const p={};
 let t=age,step=.031;
 for(let j=0;j<finJoints;j++){
    if(j){
       const a=bones[j-1];
       for(let k=0;k<6;k++){
          replyPoint(t-step,age,p);
          const d=Math.hypot(p.x-a.x,p.y-a.y,p.z-a.z);
          if(Math.abs(d-len)<.0001)break;
          step*=len/Math.max(.01,d);
       }
       t-=step;
    }
    replyPoint(t,age,bones[j]||(bones[j]={}));
 }
 return bones;
}
