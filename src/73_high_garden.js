/* A soft little orchard at the edge of the sky. Fixed paper petals
   use a local sequence. Nothing here advances island weather or fire. */
function supperLeaves(s,k,lean,phase){
 const c=supperInk;
 const fruit=lean>1;
 const root=[0,2.36,0],bend=[lean*.421,4.94*k,.053];
 spar(s,root,bend,.41*k,c.pine,c.wine);
 for(let j=0;j<9;j++){
    const a=j*2.398+phase,dx=Math.sin(a),dz=Math.cos(a);
    const b=[bend[0]+lean*.38+1.715*dx*k,bend[1]+k*(.67+j*.173),dz*k*1.845];
    const p=[lean+dx*(1.533+(j%4)*.796)*k,b[1]+1.271*k,3.604*dz*k];
    spar(s,bend,b,k*.176,c.wine,c.oak);spar(s,b,p,k*.124,c.pine,c.oak);
    const [x,y,z]=p;
    const col=fruit?[c.cherry,c.pink,c.poppy,c.peach]:[c.green,c.lime,c.yew,c.pear];
    jewel(s,x,y+.31*k,z,k*2.17,k*1.316,k*1.965,col[j%4],fruit?c.wine:c.yew,7);
    for(let h=0;h<15;h++){
       const t=h*2.392+j*.7,u=Math.sin(t),v=Math.cos(t),f=.87+(h%4)*.381;
       const q=[x+u*k*f,y+k*((h%3)*.569-.564),z+v*k*f];
       const tip=[q[0]+u*1.114*k,q[1]-.456*k+(h%2)*.936*k,q[2]+v*1.126*k];
       vane(s,q,tip,.627*k,k*.428,col[(h+j)%4],col[(h+3)%4],h%3?c.toast:c.cream);
       if(h%4!==1)continue;
       const [a1,b1,c1]=q;
       spar(s,q,[a1,b1-.791*k,c1],.016,c.wine);
       jewel(s,a1,b1-.987*k,c1,.266*k,.322*k,.263*k,c.peach,fruit?c.poppy:c.honey,6);
    }
 }
 for(let j=0;j<7;j++){
    const a=j*TAU/7,x=1.67*Math.sin(a),z=1.53*Math.cos(a);
    vane(s,[0,.094,0],[x,.81+(j%3)*.247,z],.447,.17,c.pear,c.green,c.lime);
 }
}
function supperGarden(parent){
 const c=supperInk;
 const s=new Sheet(false),lit=new Sheet(false);
 const ground=(x,y,z,r=0)=>s.at(x,y,z,r);
 // Flagstones run from an inlaid compass to the doorstep.
 for(let i=0;i<13;i++){
    for(let j=-1;j<=1;j++){
       const x=j*1.199+.203*Math.sin(i*1.246),z=-8.491+.893*i;
       if(Math.hypot(x,z)<3.62)continue;
       ground(x,.007+.004*((i+4*j+13)%3),z,.12*Math.sin(j+2*i));
       s.box(0,0,0,1.112,.039,.748,i%2?c.pine:c.toast,
          [0xd39168,0xe2ae7a,0xe4b981,0xf1cb94][(i+j+3)%4]);
    }
 }
 ground(0,.008,0);
 s.disc(36,3.413,0,c.pine);s.disc(36,3.27,.016,c.wood);
 s.disc(36,3.04,.031,c.iron);highInlay(s,36,2.842,.054,.087,c.toast);
 for(let j=0;j<16;j++){
    const t=j*TAU/16,r=.711+.273*(j%2);
    const pt=(a,k,h)=>[Math.sin(a)*k,h,Math.cos(a)*k];
    const tip=pt(t,j%2?1.634:2.474,.069);
    s.tri(pt(t-.542,r,.063),tip,pt(t,r,.078),j%2?c.straw:c.honey);
    s.tri(pt(t,r,.078),tip,pt(t+.541,r,.062),j%2?c.wood:c.orange);
 }
 s.disc(22,1.086,.081,c.lapis);s.disc(22,.942,.094,c.straw);
 s.at(.319,0,.232).disc(22,.852,.117,c.lapis);
 for(const [x,z,k,l] of [[-10.15,-4.76,1.306,3.119],[11.643,-5.43,1.069,-2.88],
    [-15,6,.869,.871],[13.916,7.434,1.146,-1.561],[-6.301,14.628,1.18,.277]])
    supperLeaves(ground(x,0,z),k,l,x+z);
 ground(0,0,0);
 // The garden rail follows the folded hem. Leave breaks in it so a
 // courier can still take the direct route over the edge.
 for(let i=0;i<78;i++){
    const t=TAU*i/78;
    const edge=j=>[Math.sin(j)*21.647,0,Math.cos(j)*21.647],a=edge(t),b=edge(t+TAU/78);
    if(i%13<2||i>33&&i<46)continue;
    spar(s,a,[a[0],1.421,a[2]],.14,c.pine,c.wood);
    for(const h of [.361,.963])spar(s,[a[0],h,a[2]],[b[0],h,b[2]],.084,c.cream,c.toast);
    if(i%3===2)jewel(lit,a[0],1.447,a[2],.187,.294,.187,c.straw,c.white,5);
 }
 for(const d of [-1,1]){
    for(let j=0;j<6;j++){
       const x=d*(2.341+j*1.121),z=-6.52;
       s.box(x,.624,z,.648,1.23,.181,c.cream,c.white);
       s.tri([x-.324,1.237,z+.09],[x,1.56,z+.09],[x+.324,1.237,z+.09],c.cream);
    }
    for(const h of [.423,.851])s.box(d*5.181,h,-6.611,6.511,.186,.171,c.oak);
    for(let i=0;i<3;i++){
       const x=d*(2.617+.271*Math.sin(1.71*i)),z=-5.068+i*3.866;
       s.box(x,.451,z,.181,.919,.181,c.pine,c.toast);
       s.box(x,.903,z,.523,.178,.529,c.wine,c.honey);
       jewel(lit,x,1.371,z,.279,.427,.279,c.honey,c.straw,7);
       jewel(s,x,1.731,z,.398,.21,.391,c.red,c.wine,6);
    }
 }
 model(s,{crease:.104},parent);supperLamp(lit,parent,.336);
 supperBeds(parent);
}
function supperBeds(parent){
 const s=new Sheet(false),c=supperInk;
 for(let i=0;i<1274;i++){
    const a=i*2.3999632,l=Math.sqrt((i+.5)/1274)*22.696;
    const x=Math.sin(a)*l,z=Math.cos(a)*l;
    if(l<3.713||Math.abs(x)<2.192&&z<4||Math.abs(x)<8.692&&z< -6.63)continue;
    const r=.119+.068*(i%4),q=.291*Math.cos(3.479*i);
    const h=.153+(i%5)*.167,b=[x,.029,z],tip=[x+q,h,z+.136];
    s.tri(b,[x+r,.029,z-.064],tip,i%5?c.green:c.yew)
       .tri([x+r,.029,z-.064],[x+.083,.037,z+.104],tip,i%3?c.pear:c.lime);
    if(i%3&&l>7.421)continue;
    const y=h+.125,tone=[c.cherry,c.cream,c.peach,c.straw,c.poppy,c.pink][Math.floor(i*.713)%6];
    for(let j=0;j<5;j++){
       const petal=k=>[x+q+Math.sin(k*TAU/5)*.235,y+.044*(j%2),z+.131+Math.cos(k*TAU/5)*.235];
       s.tri(tip,petal(j),petal(j+.853),tone);
    }
    s.tri([x+q-r*.3,y,z+.13],[x+q+.098,y,z+.18],[x+q,y+.096,z+.223],c.honey);
 }
 model(s,{crease:.078,extra:'glow+=c*.092;'},parent);
}
