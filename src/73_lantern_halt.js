/* The bell is held clear of the sand. A ring of brass set flush into
   each cut of the beach echoes the stamped circle on the last car. */
function vermHalt(parent,mat){
 const {navy,pine,red,scarlet,ox,gold,light,honey,jade,black,milk}=vermInk;
 const root=new THREE.Group();
 root.position.copy(lanternStop);parent.add(root);
 const ground=(a,r,h=.043)=>{
   const x=r*Math.cos(a),z=r*Math.sin(a);
   return [x,h+groundAt(x+lanternStop.x,z+lanternStop.z)-lanternStop.y,z];
 };
 vermCut(root,mat,s=>{
    for(let i=0;i<80;i++){
       const a=TAU*i/80,b=TAU*(i+1)/80;
       for(const [l,r,hue] of [[1.53,1.727,ox],[1.727,1.855,gold],[1.857,2.114,red],[2.103,2.189,honey]]){
          s.quad(ground(a,l),ground(b,l),ground(b,r),ground(a,r),hue);
       }
       if(i%5===1)s.tri(ground(a,2.113,.062),ground(b,2.113,.062),ground((a+b)*.5,2.473,.052),light);
    }
    // A lacquered post, curved into the tail of a carp.
    s.at(2.324,0,-.218);
    s.ring(6,.651,-.68,.472,.397,navy,pine);
    s.ring(6,.46,.339,.46,.51,gold,honey);
    s.ring(6,.275,.381,.177,4.58,red,ox);
    for(const y of [.64,1.29,3.12,3.36,4.27])s.ring(6,.329,y,.323,y+.106,honey,gold);
    vermRod(s,[[.64,4.62,0,.143],[.24,4.18,0,.205],[-1.61,4.18,0,.18],[-2.161,4.34,0,.145],
       [-2.89,4.89,0,0]],[gold,red,ox,scarlet],6);
    s.at(0,0,0);
    vermPlume(s,[2.784,3.52,0],[3.212,4.847,0],[3.378,6.29,0],.569,.46,[red,ox,gold,scarlet],[1,0,0]);
    vermPlume(s,[2.46,4.07,.016],[2.326,5.216,.041],[1.748,6.448,0],.45,.58,[jade,pine,light,gold],[1,0,0]);
    vermPlume(s,[2.348,4.46,0],[1.542,4.89,.1],[.144,4.79,.1],.345,.29,[gold,honey,light,red]);
    s.at(.832,3.75,-.218);
    s.ring(7,.052,-.07,.043,.421,black,pine);
 },0,0,0,false);
 const bell=vermCut(root,mat,s=>{
    s.ring(7,.101,-.186,.128,.037,navy,jade);
    s.ring(7,.386,-.378,.084,-.165,gold,light);
    s.ring(7,.43,-.83,.392,-.371,honey,gold,.042);
    s.ring(7,.724,-1.166,.421,-.796,honey,light,.042);
    s.ring(7,.748,-1.212,.718,-1.117,jade,pine);
    s.ring(7,.751,-1.279,.771,-1.217,gold,light);
    s.disc(14,.766,-1.28,navy,-1);
    jewel(s,0,-1.33,0,.18,.224,.18,gold,honey,7);
    s.ring(5,.042,-1.79,.033,-1.37,red,scarlet);
    jewel(s,0,-1.821,0,.12,.171,.12,light,milk,7);
    s.ring(5,.141,-2.376,.051,-1.942,scarlet,red,.25);
 },.832,3.76,-.218,false);
 const lamp=vermCut(root,mat,vermLantern,2.481,3.444,.087,false);
 lamp.scale.setScalar(.476);
 const shine=chaseGlows(root,9,32),mist=chaseInk(root,8,81);
 return (t,a)=>{
    root.visible=camera.position.distanceToSquared(root.position)<169*169;
    if(!root.visible)return;
    const struck=a&&a.tick<274?Math.exp(-a.tick*.0167):0;
    bell.rotation.z=(CALM?.014:.064)*Math.sin(t*1.92)+struck*Math.sin(t*13.24)*.729;
    lamp.rotation.z=.053*Math.cos(t*2.09);
    shine.clear();mist.clear();
    shine.dot(.823,2.289,.146,4.97,0xffaf34,.537+.26*Math.sin(t*2.49));
    for(let i=0;i<15;i++){
       const angle=i*TAU/15+t*.42,r=1.983,h=(i*.621+t*.39)%1;
       const x=r*Math.sin(angle),z=r*Math.cos(angle),w=.047+.022*Math.cos(i);
       mist.star(x,h*1.12+.156,z,w,w*3,0xffe369,.8*(1-h),1.39+t*.299);
       shine.dot(x,h*1.12+.156,z,1.38,0xffbe29,.42*(1-h));
    }
    shine.finish();mist.finish();
 };
}
