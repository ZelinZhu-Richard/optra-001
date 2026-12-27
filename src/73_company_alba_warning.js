/* The danger ink is part of the crane's skin. Distances in this
   shader use the same pair of material coordinates as the strikes.
   A red border means leave. Double gold means jump. The one inward
   wave has a turquoise eye where you can stand, even at the edge. */
const crewRainSigns=`
 uniform vec4 uSquall[13];
 float stampLine(vec2 p,vec2 axis,float from,float to){
    return length(p-clamp(dot(p,axis),from,to)*axis);
 }
 vec3 rainMark(vec3 ink,vec2 at,float pixel){
    vec4 bar=uSquall[0],place=uSquall[1],arm=uSquall[2],tide=uSquall[3];
    float kind=bar.x;
    if(kind<.5)return ink;
    vec2 q=at-place.xy;
    float r=length(q);
    float distanceToInk=1000.,score=1000.,dash=1000.;
    float reach=arm.z,width=arm.w,delta=tide.x;
    float progress=bar.y,lock=bar.z,impact=bar.w;
    float towards=dot(q,arm.xy);
    float across=q.x*arm.y-q.y*arm.x;
    float shelter=0.,low=0.,exposure=1.;
    if(kind<1.5){
       distanceToInk=max(r-reach,r*width-towards);
       score=abs(r-reach*progress);
       if(impact>.01)dash=stampLine(q,tide.yz,0.,reach);
    }else if(kind<2.5){
       distanceToInk=stampLine(q,arm.xy,0.,reach)-width;
       score=abs(towards-reach*progress);
       dash=abs(towards-delta);
       exposure=1.-smoothstep(.981,1.,progress)*impact*
          (1.-smoothstep(delta-3.,delta-.4,towards));
    }else if(kind<3.5){
       low=1.;
       float lit=step(-.1,delta);
       distanceToInk=abs(r-mix(3.,delta,lit))-width;
       score=abs(r-mix(1.+2.*progress,delta,lit));
       dash=score;
       exposure=mix(.94,1.-smoothstep(.91,1.,tide.y),lit);
    }else if(kind<4.5){
       for(int i=4;i<8;i++){
          vec4 u=uSquall[i];
          if(u.z<=0.)continue;
          float d=length(at-u.xy);
          if(d-reach<distanceToInk){
             distanceToInk=d-reach;
             score=abs(d-reach*(1.-u.z));
             lock=step(.5,u.w);
             exposure=smoothstep(0.,.159,u.z);
             progress=u.z;
             impact=step(1.5,u.w);
             dash=abs(d-.36);
          }
       }
    }else if(kind<5.5){
       for(int i=4;i<13;i++){
          if(uSquall[i].z<.5)continue;
          float line=stampLine(q,uSquall[i].xy,.376,reach);
          distanceToInk=min(distanceToInk,line-width);
       }
       score=abs(r-reach*progress);
       dash=abs(r-delta);
    }else if(kind<6.5){
       for(int i=4;i<10;i++){
          float line=stampLine(q,uSquall[i].xy,1.846,reach);
          distanceToInk=min(distanceToInk,line-width);
       }
       score=abs(r-mix(1.846,reach,progress));
       dash=abs(distanceToInk+width);
    }else if(kind<7.5){
       float side=abs(at.y-tide.z);
       distanceToInk=side-width;
       float along=at.x*tide.y;
       score=abs(mod(along-side+4.*(1.-progress)*3.,4.)-2.);
       dash=abs(at.x-delta);
       exposure=1.-impact*(1.-smoothstep(-6.,-3.,along-delta*tide.y));
    }else if(kind<8.5){
       float d=length(at-place.zw);
       distanceToInk=d-reach;
       score=abs(d-reach*(1.-progress));
       dash=abs(d-reach*clamp(tide.x*.067,0.,1.));
    }else{
       distanceToInk=reach-r;
       score=abs(r-(reach+16.*(1.-progress)));
       dash=abs(r-reach);
       shelter=1.-smoothstep(reach-.16,reach,r);
    }
    if(distanceToInk>.55&&shelter<.01)return ink;
    float aa=clamp(pixel,.004,.18);
    float edge=abs(distanceToInk);
    float wet=1.-smoothstep(-aa,aa,distanceToInk);
    float dark=1.-smoothstep(.112,.174+aa,edge);
    float rim=1.-smoothstep(.032,.061+aa,edge);
    float bright=1.-smoothstep(.028,.077+aa,score);
    float glint=(1.-smoothstep(.012,.236+aa,dash))*impact;
    float foil=low*exp(-abs(edge-.189)*24.);
    float wash=smoothstep(.74,1.,progress);
    float stripe=.5+.5*cos((at.x+.56*at.y)*5.96);
    vec3 danger=mix(vec3(.566,.006,.041),vec3(.78,.168,.012),low);
    vec3 warm=mix(vec3(.964,.023,.018),vec3(1.361,.494,.061),low);
    vec3 light=mix(vec3(1.617,.336,.162),vec3(1.895,1.209,.534),max(lock,low));
    vec3 a=mix(ink,vec3(.021,.353,.358),shelter*.49);
    a+=vec3(.061,.741,.524)*shelter*exp(-abs(reach-r-.41)*16.);
    float opacity=.379+.13*lock+.116*wash+.091*progress+.048*stripe;
    a=mix(a,ink*.154+danger*.727,wet*opacity);
    a=mix(a,vec3(.048,.006,.037),dark*.754);
    a+=warm*(wet*(.192*wash+.083*progress+.612*glint)+.232*exp(-edge*3.));
    a+=light*(.988*rim+.59*foil+wet*(.716*bright+(.73-.437*low)*glint+.052*wash));
    return mix(ink,a,exposure);
 }`;
function crewAlbaWarning(r,q){
 const a=r.squall,w=q.alba,p=w.keeper?.plan;
 a[0].set(0,0,0,0);
 if(!p||w.mode!=='duel')return;
 const n=p.age-p.wind;
 const key=p.form;
 let type={sweep:1,cleave:1,dash:2,ring:3,pools:4,ribs:5,wheel:6,pass:7,dive:8,shelter:9}[key];
 if(!type)return;
 let progress=sat(p.age/p.wind),high=n>=0?1:0;
 const t=a[3];
 const start=p.origin;
 a[1].set(start.x,start.z,p.end.x,p.end.z);
 a[2].set(p.dx,p.dz,p.reach,p.width||0);
 t.set(n,0,0,0);
 switch(type){
 case 1:{
    if(key==='cleave'&&n>17&&n<53){high=0;progress=ss(17,53,n);}
    const rad=crewIroSweep(p,n);
    t.set(n,Math.sin(rad),Math.cos(rad),0);a[2].w=Math.cos(p.half);
    break;
 }
 case 2:
    t.x=crewIroDash(p,n);a[2].z=p.length+1.643;break;
 case 3:
    t.set(n>=0?crewIroRing(p,n):-1,n/p.hit,0,0);break;
 case 4:
    for(let i=0;i<4;i++){
       const b=p.strokes[i],h=a[i+4];
       if(!b||p.age-b.t>17){h.z=0;continue;}
       h.set(b.x,b.z,sat(1+(p.age-b.t)/p.wind),b.fired?2:b.locked?1:0);
    }
    break;
 case 5:
    for(let i=-4;i<=4;i++){
       const angle=p.angle0+i*(p.angle/(1+.137*p.captured));
       const show=Math.abs(i)<=2+Math.ceil(p.captured*.5);
       a[i+8].set(Math.sin(angle),Math.cos(angle),+show,0);
    }
    t.x=n*.154;break;
 case 6:
    for(let i=0;i<6;i++){
       const angle=crewIroSpoke(p,i,n);
       a[i+4].set(Math.sin(angle),Math.cos(angle),0,0);
    }
    break;
 case 7:t.set(crewIroStream(p,n),p.sign,p.lane,0);break;
 case 8:
    if(n>=17){
       type=3;progress=sat((n-17)/9);high=+(n>=26);
       a[1].set(p.end.x,p.end.z,0,0);
       t.set(n>=26?crewIroRing(p,n):-1,n/p.hit,0,0);
    }
    break;
 }
 a[0].set(type,progress,+p.locked,high);
}
