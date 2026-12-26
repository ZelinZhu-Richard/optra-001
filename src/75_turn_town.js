/* Cut miniature models from the real house, grove and station addresses.
   A stepped roof can meet the low side of the page. Give a fully banked
   plane and its trailing camera a margin above every ornamental finial. */
function clearanceOnPage(x,s,r,back){
 let h=233;
 for(let k=-r-6;k<r+6;k+=1.25){
    const d=turnCourse(s+k+(back?TURN_SPAN:0));
    if(Math.abs(d.x-x)>r+31)continue;
    h=Math.min(h,d.h-18.6);
 }
 return h;
}
function quireHouses(stage,paint,back=false){
 const page=new Sheet(false),r=rng(back?484:229);
 const set=back?pressTown().houses:HOMES;
 const light=pearlPaint(back?0x71ffdd:0xffd765,.986);
 for(const t of set){
    const s=rectoS(t.z),x=t.x*TURN_X;
    const y=turnGround(s+(back?TURN_SPAN:0),x);
    const base=back?t.u*.575:t.w*.853;
    const w=base*1.82,d=back?t.w*1.51:t.d*2.31;
    const cap=clearanceOnPage(x,s,Math.max(w,d),back)-y;
    const total=Math.min(cap,back?(t.h+t.roof)*.797:t.peak*1.289);
    if(total<2.8)continue;
    const h=total*(.57+r()*.12),ridge=.45*w+(.5-r())*w*.2;
    const wall=back?[0x2d595e,0x394476,0x595973,0x79565f][t.theme]:t.wall;
    const ink=back?[0x183845,0x43295b,0x902c56,0x1b6373][t.theme]:t.roof;
    const wood=back?0x182f42:0x6e3936;
    paint.roof(x,s,y+h*.98,w*.529,back);
    const yaw=-t.yaw;
    page.at(x,y,s,yaw);
    page.box(0,(h-2.12)*.5,0,w,h+2.12,d,wall);
    page.box(0,h,0,w+.33,.328,d+.49,wood);
    for(const e of [-1,1]){
       const px=e*(w*.5+.422),q=d*.5+.33;
       page.quad([px,h,-q],[px,h,q],[0,total,q],[0,total,-q],ink);
       page.tri([-.5*w,h,e*d*.5],[.5*w,h,e*d*.5],[0,total,e*d*.5],wall);
       if(total>5.6)page.box(0,h+1,e*(d*.5+.017),.563,.74,.178,light);
       for(let b=1;b<=2;b++){
          const a=(b-1.5)*.53;
          page.box(w*a,h*.61,e*(d*.5+.023),w*.171,h*.297,.113,r()<.83?light:wood);
          page.box(e*(w*.5+.041),h*.61,d*a,.112,h*.297,d*.16,r()<.64?light:wood);
       }
    }
    if(total>8&&r()>.53)page.box(-ridge*.545,h+(total-h)*.5,.22*d,.61,(total-h)*.86,.55,wood);
 }
 turnMesh(stage,page,back?stage.cool:stage.warm);
}
function quireGrove(stage,paint){
 const page=new Sheet(false);
 const all=[...COPSES,...seaTrees];
 for(const [id,t] of all.entries()){
    const [a,,b,tall,w]=t;
    if(Math.abs(a)>236||Math.abs(b)>500)continue;
    const k=t[5]??groveSpecies(t,id),x=a*TURN_X,s=rectoS(b);
    const y=turnGround(s,x);
    const h=Math.min(tall*.911,clearanceOnPage(x,s,5,false)-y);
    if(h<1.2)continue;
    const c=treePalette[k],radius=h*(k===0||k===4?.274:.39);
    page.at(x,y,s,w*5.831);
    paint.roof(x,s,y+h*.839,radius*.83);
    const ring=(a,z,u)=>[Math.sin(a)*z,u,Math.cos(a)*z];
    for(let n=0;n<5;n++){
       const a=n*TAU/5,b=(n+1)*TAU/5;
       const d=ring(a,radius,h*.387),e=ring(b,radius,h*.387);
       page.tri(d,e,[0,-.484,0],c[2]);
       page.tri(d,[0,h,0],e,c[n%3+4]);
       if(k!==0&&k!==4)continue;
       page.tri(ring(a,radius*.773,h*.624),ring(b,radius*.773,h*.624),[0,h+.28,0],c[7-n%3]);
    }
 }
 turnMesh(stage,page,stage.warm);
}
