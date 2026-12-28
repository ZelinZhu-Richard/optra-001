/* The boat in the letter, coming in beneath the black sun. The two
   sails bow between spars. This far out on the bay the swells carry
   the hull independently of the calmer water by the brass dial. */
let dayBoat=null;
function coastHull(){
 const c=clockInk,s=new Sheet(false),root=branch(scene);
 const keel=[[-4.36,.76,1.36],[-3.463,1.348,.97],[-1.317,1.614,.887],
       [1.317,1.501,.881],[3.46,.946,1.246],[4.914,0,1.717]];
 const hull=(i,k,d)=>{
    const [z,x,h]=keel[i],l=[[-.91,.52,0],[.149,.861,0],[.297,.909,0],[-.283,.992,1],
       [-.182,1,1],[0,1,1]][k];
    return [x*d*l[1],l[0]+l[2]*h,z+(i===keel.length-1?l[0]*.38:0)];
 };
 for(const side of [-1,1]){
    for(let i=1;i<keel.length;i++){
       for(let j=1;j<6;j++){
          s.quad(hull(i-1,j-1,side),hull(i,j-1,side),hull(i,j,side),hull(i-1,j,side),
            [c.night,c.rose,c.deep,c.honey,c.teal][j-1]);
          if(i===1)s.quad(hull(0,j,side),hull(0,j-1,side),hull(0,j-1,0),hull(0,j,0),c.night);
       }
       s.quad(hull(i-1,5,side),hull(i,5,side),hull(i,5,0),hull(i-1,5,0),c.leaf);
       spar(s,hull(i-1,5,side),hull(i,5,side),.059,c.honey);
    }
    for(let j=0;j<5;j++){
       const x=1.59-.048*(j-2)**2;
       jewel(s,x*side,.55,-2+j*.855,.128,.147,.147,c.honey,c.linen);
    }
    for(let j=0;j<3;j++)s.box(side*.893,1.729,-3+j*.517,.036,.447,.347,c.honey);
 }
 s.box(0,1.448,-2.478,1.767,1.239,1.904,c.red,c.leaf)
  .box(0,2.138,-2.478,2.159,.226,2.046,c.night,c.teal);
 s.box(0,1.016,-3.596,.713,.796,.28,c.night);
 spar(s,[0,.753,.293],[0,9.53,.293],.098,c.bronze,c.leaf);
 spar(s,[0,1.25,3.66],[0,2.297,6.76],.093,c.bronze,c.gilt);
 spar(s,[0,9.21,.293],[0,1.518,-4.32],.029,c.night);
 spar(s,[0,9.21,.293],[0,2.312,6.69],.028,c.linen);
 spar(s,[0,2.69,.31],[0,2.54,-3.722],.089,c.bronze);
 for(const side of [-1,1]){
    const v=(i,j)=>{
       const h=j/10,p=i/9,k=1-h,w=side===1?5.599:3.721;
       const bulge=Math.sin(Math.PI*p)*k*Math.sin(Math.PI*(.65*h+.246));
       return [.793*bulge+.073*side,
         (side===1?2.115:2.82)+h*(side===1?6.247:5.84)+p*k*.337,
         .296+side*(.108+k*(.118+p*w))];
    };
    for(let i=0;i<9;i++)for(let j=0;j<10;j++){
       const red=i===0||i===8||j===0;
       const dye=red?c.red:side===1?(j+i)%4?c.snow:c.linen:i===7||i===1?c.honey:c.rose;
       s.quad(v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1),dye);
    }
 }
 const stars=(x,y,z,r)=>{
    for(let i=0;i<16;i++){
       const p=k=>[x,y+Math.cos(k*Math.PI/8)*r*(k%2?.486:1),z+Math.sin(k*Math.PI/8)*r*(k%2?.486:1)];
       s.tri([x,y,z],p(i),p(i+1),c.honey);
    }
 };
 stars(.612,4.144,-1.029,.931);stars(-.091,4.144,-1.029,.931);
 s.tri([0,9.507,.293],[.23,8.72,.293],[.47,9.175,-2.297],c.red)
  .tri([.37,9.029,-1.786],[.47,9.175,-2.297],[.233,9.121,-2.865],c.rose);
 model(s,{crease:.059},root);
 const beacon=gleam(0xffc760,5.136,.94,root);beacon.position.set(.96,1.729,-2.478);
 const lamp=gleam(0xffde99,2.765,.951,root);lamp.position.set(0,9.46,.293);
 return root;
}
function coastFloat(n){
 const a=n.age;
 const x=82.817-2.978*a,z=239.436-1.847*a,w={};
 seaLevel(x,z,w);
 return {x,y:w.y+.116,z,yaw:-2.071-.071*Math.sin(a*.627),pitch:.051*Math.sin(n.time*1.327)+w.dz*.54,
    roll:w.dx*.673+.066*Math.sin(n.time*2.01)};
}
function coastPost(n){
 if(dayBoat)dayBoat.visible=false;
 if(!n||n.scene!=='won'||!['play','photo','pause'].includes(mode))return;
 const b=coastFloat(n),root=dayBoat??=coastHull();
 root.visible=true;root.position.set(b.x,b.y,b.z);root.rotation.set(b.pitch,b.yaw,b.roll,'YXZ');
}
function coastFoam(f,n){
 const b=coastFloat(n),c=Math.cos(b.yaw),s=Math.sin(b.yaw);
 for(const d of [-1,1])for(let j=0;j<5;j++){
    const shore=(u,k)=>{
       const z=4.379-u*(16.82+1.717*j);
       const x=d*(.01+u*6.482+.71*Math.sin(5.148*u)+j*.29+.083*Math.sin(61*u-n.time*3.516));
       k.x=b.x+x*c+z*s;k.z=b.z+z*c-x*s;k.y=seaLevel(k.x,k.z)+.071;
    };
    f.trail(shore,37,.417-j*.056,j%2?0xffffff:0x7ee8e1,.719-j*.084);
 }
}
