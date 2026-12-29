/* A charged cut opens into two paper wings. The wake starts where
   the strike was thrown, even if the target has crossed the court. */
function courtReturn(a,e,from,age){
 const {lines,shine}=a,fade=ss(.546,.118,age);
 const plane=edgePlane(lines,e.x,1.353,e.z,from.key==='gale'?1.17:1);
 const fly=ss(0,.167,age),turn=ss(.047,.427,age);
 const power=(.626+fly*.547)*fade;
 const span=.834+1.817*fly+.747*turn;
 const s=e.id%2?1:-1;
 for(const hand of [-1,1]){
    const point=(x,y,z)=>plane(x*hand+.14*s*y,y-x*hand*s*.174,z);
    for(let i=0;i<5;i++){
       const k=i/4,w=span*(1-.436*k),h=.774+fly*.23-1.851*k+turn*(.819-.63*k);
       const stem=point(.101+.11*i,.112-.066*i,.17);
       const joint=point(w*.515,h*.657-.264+.061*i,.15+.297*fly);
       const tip=point(w,h,.33-.131*i);
       for(const [weight,hue] of [[.178,edgePearl[0]],[.139,i%2?0xffcb5a:0x5dfffb],[.056,0xfffbd1]]){
          lines.line(...stem,...joint,0,weight*power,hue,fade);
          lines.line(...joint,...tip,weight*power,0,hue,fade);
       }
    }
    const swept=(v,p)=>{
       const x=lerp(e.x,from.x,v),z=lerp(e.z,from.z,v);
       const r=Math.sin(Math.PI*v)*(.256+.634*fly);
       p.x=x+Math.cos(e.yaw)*r*hand;
       p.y=lerp(1.312,.887,v)+r*.513;
       p.z=z-Math.sin(e.yaw)*r*hand;
    };
    lines.trail(swept,16,.068*power,edgePearl[2],fade);
    lines.trail(swept,16,.026*power,edgePearl[3],fade);
 }
 shine.dot(e.x,1.353,e.z,3.168,0xffdf7a,fade*.64);
}
