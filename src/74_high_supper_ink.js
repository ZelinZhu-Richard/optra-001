/* Bounce from the porch lanterns is painted onto the paper. The
   lamps stay lit in a photograph, even on a wet day at sea. */
const supperBounce=`
 vec2 porch=vec2(vL.z+133.,134.-vL.x);
 float nearPost=abs(porch.x)-2.59;
 float along=clamp(floor((porch.y+5.068)/3.866+.5),0.,2.)*3.866-5.068;
 float farPost=porch.y-along;
 float pool=exp(-.52*(nearPost*nearPost+farPost*farPost));
 float edgeX=abs(porch.x)-4.86;
 float sill=exp(-.09*edgeX*edgeX-.56*abs(porch.y+7.66));
 float doorstep=exp(-.21*dot(porch-vec2(0.,-7.327),porch-vec2(0.,-7.327)));
 glow+=vec3(.926,.426,.112)*(.173*pool+.149*sill+.093*doorstep);
`;
function supperLights(a,h){
 const {lines,shine}=a,c=supperInk,log=supperBook();
 const dx=distanceTo(P,supper);
 if(dx>125)return;
 const fade=ss(125,62,dx),t=CALM?0:clock;
 const mote=(x,y,z,k,col,u)=>{
    const p=supperPoint(x,z,y);
    shine.dot(p.x,p.y,p.z,k,col,u*fade);
 };
 if(!inSupper()||supperExterior())for(const d of [-1,1]){
    mote(d*4.81,2.757,-7.261,9.6,c.orange,.376);
    for(let i=0;i<3;i++){
       const x=d*(2.617+.271*Math.sin(1.71*i)),z=-5.068+i*3.866;
       mote(x,1.417,z,3.462,c.honey,.562+.032*Math.sin(i+t*1.343));
       mote(x,.19,z,3.278,c.orange,.28);
    }
    if(log.open)mote(d*.9,1.516,-7.615,3.863,c.toast,.312);
 }
 if(log.open){
    mote(-2.574,1.196,-17.647,6.413,c.orange,.451+.058*Math.sin(t*8.16));
    mote(-2.574,1.184,-17.627,2.976,c.honey,.492+.071*Math.sin(t*9.622));
    for(const d of [-1,1])mote(d*.648,2.255,-14.731,1.657,c.honey,.647+.057*Math.sin(t*d*3.861));
    for(let j=-3;j<=2;j++){
       const x=2.46*j,y=4.494+.1278*j*j,z=-17.338+.531*Math.cos(j*.642);
       mote(x,y,z,2.317,c.honey,.437);
    }
 }
 if(inSupper()&&!supperExterior())return;
 if(CALM)return;
 for(let j=0;j<32;j++){
    const v=(t*.138+j*.618034)%1,theta=t*.413+j*2.397;
    const x=(j%2?-9:11)+Math.sin(theta)*(2.616+j%5)+v*2;
    const z=Math.cos(theta)*(4.313+j%4)-5.093;
    const p=supperPoint(x,z,10.66*(1-v)+.15);
    const u=moraFlourish(v)*fade;
    lines.star(p.x,p.y,p.z,.039,.176,j%3?c.peach:c.cream,u,theta,2);
 }
 for(let j=0;j<15;j++){
    const v=(.123*t+j/15)%1,r=.557+v*.976;
    const p=supperPoint(5.31+v*4.633+.794*Math.sin(v*6.121),-16.71-v*.581,11.519+v*8.43);
    const opacity=moraFlourish(v)*fade;
    lines.line(p.x,p.y,p.z,p.x+.344,p.y+.356,p.z,r*.861,r,c.ice,.116*opacity,.046*opacity);
 }
}
