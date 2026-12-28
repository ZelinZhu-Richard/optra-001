/* A peach in the aperture of a paper orrery. The bright blade follows
   the actual boundary in dawnOrbit. The buds around the rim open in
   the order they are hit. */
function dawnPeach(){
 const c=highInk,s=new Sheet(false);
 for(const d of [-1,1]){
    const ink=d===1?0xfa664d:0xff905a;
    jewel(s,d*.274,0,0,.568,.782,.695,ink,0xff9865,10,.077);
    s.tri([0,-1.014,0],[0,-.331,.667],[.642*d,-.265,.41],0xed4941);
    s.tri([0,-1.014,0],[.642*d,-.265,.41],[0,-.331,-.667],c.cherry);
    const p=[-.044,.653,.027],a=[1.215*d,1.029-.273*d,.157];
    vane(s,p,a,.331,.376,c.sea,c.mint,c.straw);
    spar(s,[0,.657,.171],[d*.965,.947-.193*d,.198],.039,c.seaDark);
 }
 spar(s,[0,.338,0],[-.161,1.143,0],.071,c.nut,c.wine);
 for(let j=0;j<3;j++)jewel(s,-.411+.086*j,.212+.068*j,.627,.067,.124,.044,c.straw,c.snow,4);
 return s;
}
function dawnModel(g){
 const root=branch(g),a=dawnTree(),c=highInk;
 root.position.set(a.x,a.y,a.z);root.rotation.y=a.yaw;
 const frame=new Sheet(false);
 const p=(r,h,d)=>[3.764*r*Math.sin(h),2.893*r*Math.cos(h),d];
 for(let i=0;i<48;i++){
    const a=TAU*i/48,b=TAU*(i+1)/48;
    frame.quad(p(1.038,a,-.219),p(1.038,b,-.219),p(1.229,b,-.234),p(1.229,a,-.234),i%2?c.nut:c.velvet);
    frame.quad(p(1.021,a,-.163),p(1.021,b,-.163),p(1.056,b,-.229),p(1.056,a,-.229),c.straw);
    frame.quad(p(1.23,a,-.164),p(1.23,b,-.164),p(1.287,b,-.16),p(1.287,a,-.16),i%2?c.gilt:c.sun);
    frame.tri(p(1.077,a,-.134),p(1.195,a-.029,-.122),p(1.195,a+.029,-.122),c.sun);
    if(!(i%4))frame.tri(p(1.231,a-.071,-.178),p(1.231,a+.071,-.178),p(1.436,a,-.234),c.straw);
 }
 for(const d of [-1,1]){
    const a=p(1.218,Math.PI+.62*d,-.167);
    spar(frame,a,[d*2.92,-4.824,-.169],.147,c.nut,c.gilt);
    spar(frame,a,[d*2.05,-4.824,-.957],.086,c.nut,c.gilt);
    jewel(frame,a[0],a[1],a[2],.32,.441,.39,c.gilt,c.straw);
 }
 model(frame,{crease:.146},root);
 const fruit=model(dawnPeach(),{crease:.074},root);
 const wings=[-1,1].map(d=>{
    const s=new Sheet(false);
    for(let i=0;i<4;i++){
       const j=i-1.5,y=j*.442;
       vane(s,[d*.8,-.681,.137],[d*(.943-.213*j),.41+y,.91],.285,.247,c.sea,c.seaDark,c.sun);
    }
    return model(s,{crease:.079},root);
 });
 const buds=Array.from({length:6},(_,j)=>{
    const h=(j/5-.5)*1.791+Math.PI;
    const m=new Sheet(false);
    for(let n=0;n<6;n++){
       const u=n*TAU/6;
       const tip=[.585*Math.cos(u),.585*Math.sin(u),.079];
       vane(m,[0,0,.034],tip,.142,.115,c.snow,c.melon,c.coral);
    }
    jewel(m,0,0,.081,.183,.182,.167,c.sun,c.gilt,7);
    const bud=model(m,{crease:.146},root);bud.position.set(...p(1.19,h,.096));
    return bud;
 });
 return {root,fruit,buds,wings};
}
function drawDawn(a,sky,g){
 const on=g?.kind===1;
 if(sky.orchard)sky.orchard.root.visible=on;
 if(!on)return;
 const {fruit,buds,wings}=sky.orchard??=dawnModel(sky.root),{lines,shine}=a;
 const c=orielInk,q=g.pick||dawnPlace(g),arc=dawnOrbit(g);
 const t=CALM?0:g.tick/120,a0=dawnTree(),s=Math.sin(a0.yaw),k=Math.cos(a0.yaw);
 const u=g.delay?1-g.delay/91:0;
 const f=ss(.5,0,u);
 fruit.position.set(3.764*Math.sin(q.angle),2.893*Math.cos(q.angle),.964*Math.cos(q.angle*2)-.157);
 fruit.rotation.set(-.211,.224*Math.sin(t*2.347),-.195*Math.sin(q.angle));
 fruit.scale.setScalar(f*(q.lit?1:.781));
 for(const [i,mesh] of wings.entries()){
    mesh.position.copy(fruit.position);mesh.rotation.y=(i?1:-1)*(q.lit?1.413:.318);
    mesh.scale.setScalar(q.lit?f*.784:f);mesh.visible=!g.delay;
 }
 for(const [j,m] of buds.entries())m.visible=j<g.hit;
 const point=(u,r,z)=>[a0.x+3.764*r*k*Math.sin(u)+s*z,a0.y+2.893*r*Math.cos(u),a0.z-3.764*r*s*Math.sin(u)+k*z];
 for(let i=0;i<26;i++){
    const t=arc.gate*(i/13-1),v=t+arc.gate/13;
    lines.line(...point(t,1.297,.179),...point(v,1.297,.179),.128,.128,c.gold,.93);
    lines.line(...point(t,1.196,.151),...point(v,1.196,.151),.172,.169,c.light,.864);
    if(!(i%2))lines.line(...point(t,1.213,.361),...point(t,1.481,.19),.116,0,c.gold,.836);
 }
 for(const d of [-1,1]){
    lines.line(...point(arc.gate*d,.54,.445),...point(arc.gate*d,1.466,.445),.035,.053,c.white,.91);
    lines.star(...point(arc.gate*d,1.341,.639),.147,.421,c.light,1,t,4);
 }
 if(q.lit){
    shine.dot(q.x,q.y,q.z,5.733,c.honey,.571*f);
    shine.dot(q.x,q.y+.061,q.z,2.35,c.light,.482*f);
 }
 if(g.delay){
    if(!CALM)for(let j=0;j<24;j++){
       const a=j*2.396,r=(.31+u*3.262)*(1-(j%4)*.073);
       const x=q.x+r*Math.cos(a),y=q.y+r*Math.sin(a)-u*u*4.264,z=q.z+u*Math.sin(j*1.27)*2.461;
       lines.star(x,y,z,.095,.243,j%3?c.gold:c.pink,1-u,a+5.13*u,3);
    }
    shine.dot(q.x,q.y,q.z,7.26*(1+u),c.honey,.472*f);
 }
 if(g.bolt&&(!g.delay||g.delay>76))solarWake(g.bolt);
}
