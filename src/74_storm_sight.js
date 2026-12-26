/* The seal is Tuck's physical radius. The pale marks outside the seal
   belong to the forecast, which has no effect on the live controls. */
function stormGuide(parent){
 const s=chaseInk(parent,18,704,true);
 function waypoint(x,y,angle,len,color,alpha){
    const dx=Math.cos(angle),dy=Math.sin(angle);
    const r=.292*len;
    for(const k of [-1,1]){
       const x1=x-r*dx+k*r*dy,y1=y-r*dy-k*r*dx;
       s.line(x,y,0,x1,y1,0,.092*len,.094*len,0x05303b,.87*alpha);
       s.line(x,y,0,x1,y1,0,.062*len,.037*len,color,alpha);
    }
 }
 function onCourse(p,t,plan,weight){
    const sea=0x64ffdb,rise=0xefffe9;
    const destination=plan.route.at(-1);
    if(!destination||!plan.safe)return;
    let u=p.x,v=p.y;
    let covered=0,first=true;
    for(const j of plan.route){
       if(j.t<t)continue;
       const x=j.x,y=j.y;
       const d=Math.hypot(x-u,y-v);
       if(d<.173)continue;
       const w=weight*(1-ss(.43,2.98,j.t-t)*.52);
       s.line(u,v,0,x,y,0,.101,.101,0x08293b,.636);
       s.line(u,v,0,x,y,0,.051,.051,sea,.95);
       const dir=Math.atan2(y-v,x-u);
       const step=1.396;
       for(let i=0;i<=2;i++){
          const from=Math.max(0,Math.floor(covered/step))+i;
          const at=(from+.774)*step-covered;
          if(at<=.001||at>d)continue;
          waypoint(lerp(u,x,at/d),lerp(v,y,at/d),dir,w*(first?1.32:.74),rise,.98);
          first=false;
       }
       u=x;v=y;covered+=d;
    }
    if(covered>.41){
       s.circle(u,v,0,.477*weight,.081*weight,0x0b4349,.79);
       s.circle(u,v,0,.477*weight,.044*weight,sea,.96);
       s.star(u,v,0,.105*weight,.254*weight,rise,1,Math.PI*.5);
    }
 }
 function edgeLine(x,y,ax,ay,how){
    if(how<=.01)return;
    for(let i=-5;i<=5;i++){
       const alpha=how*(1-Math.abs(i)*.17);
       const r=i===0?.193:.079;
       s.star(x+ax*i*.645,y+ay*i*.645,0,.032,r,0xb3f4fb,.857*alpha);
    }
 }
 return (q,t,lens)=>{
    s.clear();
    if((!lens.eye||lens.plane)&&lens.combat!==false&&!q.between&&!q.outcome){
       const p=q.p,x=p.x,y=p.y;
       const k=lerp(1.54,1,ss(320,786,Math.min(innerWidth,innerHeight)));
       const fore=lens.sight;
       if(lens.ghost){
          let a=p;
          for(const b of lens.ghost){
             if(b.tick<=q.tick)continue;
             const hue=b.hit?0xff8974:b.turn?0xfffbef:0xffba51;
             s.line(a.x,a.y,0,b.x,b.y,0,.069,.066,0x5f2916,.69);
             s.line(a.x,a.y,0,b.x,b.y,0,.037,.037,hue,.92);
             s.star(b.x,b.y,0,.036*k,.136*k,hue,.92);
             a=b;
          }
       }
       if(fore)onCourse(p,t,fore,k);
       edgeLine(Math.sign(x)*(STORM_X+.376),y,0,1,ss(STORM_X-3,STORM_X,Math.abs(x)));
       edgeLine(x,Math.sign(y)*(STORM_Y+.376),1,0,ss(STORM_Y-2.1,STORM_Y,Math.abs(y)));
       let arrival=Infinity,danger=false;
       for(const a of q.incoming){
          if(a.clear||a.touched||a.at<t-.046)continue;
          if(a.at-t<arrival&&frontDistance(a,x,y,t)<STORM_RADIUS)arrival=a.at-t;
          if(t>=a.begin)danger=true;
       }
       const pulse=arrival<.52&&p.guard<=0&&p.hit<=0;
       if(danger||p.delay>0||p.hit>0){
          const shade=p.guard||p.hit?0x4fffe8:pulse?0xff4b20:0xffedac;
          const rate=p.delay?1-sat(p.delay/(q.level===0?.79:1.07)):1;
          const gap=p.delay?.171:.07;
          const r=STORM_RADIUS;
          s.circle(x,y,0,r,.068*k,0x122035,.839);
          s.circle(x,y,0,r,.033*k,shade,.965,-Math.PI*.5+gap,-Math.PI*.5+TAU*rate-gap);
          if(pulse||p.guard){
             s.star(x,y,0,.216,.352,0x422030,.981,Math.PI*.5);
             s.star(x,y,0,.136,.275,shade,1,Math.PI*.5);
          }
       }
    }
    s.finish();
 };
}
