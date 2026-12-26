/* A striped match seller's awning hung from the lintel. The outer stripe
   starts before the swallow stops, so Tuck can light a match facing uphill
   even when the first shower arrives during the ascent. */
const matchAwning = {
  x: 82.3, z: -87.6, y: 62.06, yaw: .51, refill: [79.48, -91.13]
};
{
  const {x,y,z,yaw,refill} = matchAwning;
  MATCHBOOKS.push(refill);
  const S=STATIC.at(x,y,z,yaw);
  const front=-5.46,back=4.52;
  const roof=(px,pz)=>[px,.152*pz-.14*Math.abs(px),pz];
  const row=(i,d)=>roof((i-5)*.872,d);
  const red=0xb93823,rust=0x982d22,cream=0xfde6b0,beam=0x57302b,brass=0xd99839;
  for(let i=0;i<10;i++){
    const a=row(i,front),b=row(i+1,front),c=row(i+1,back),d=row(i,back);
    S.quad(a,d,c,b,i%2?red:cream);
    S.solid=false;
    const u=[a[0],a[1]-.19,a[2]],v=[b[0],b[1]-.19,b[2]];
    S.quad(b,v,u,a,i%2?rust:0xe7b36d);
    S.tri(u,[lerp(a[0],b[0],.5),lerp(u[1],v[1],.5)-.3,front+.06],v,i%2?red:cream);
    S.solid=true;
  }
  S.solid=false;
  for(const side of [-1,1]){
    const px=side*4.08;
    const bottom=groundAt(...[0,2].map(i=>S.T([px,0,-4.95])[i]))-y-.3,top=roof(px,-4.95)[1];
    S.box(px,(top+bottom)/2,-4.95,.19,top-bottom,.19,beam);
    for(let n=0;n<3;n++)S.box(px,top-.18-n*.124,-4.95,.228,.069,.228,brass);
    S.box(px,top+.07,-4.95,.25,.34,.25,red,brass);
    S.box(px-.7*side,top-.156,-4.95,.056,1.37,.056,beam);
    const fx=px-.7*side;
    S.box(fx,top-.94,-4.95,.45,.61,.42,brass);
    S.box(fx,top-.94,-4.95,.469,.45,.442,0xffd25c);
    S.box(fx,top-1.302,-4.95,.07,.293,.07,rust);
  }
  S.solid=true;
  shelter(x,z,5.2,y-.12);
}
const nearAwning=()=>Math.hypot(P.x-matchAwning.x,P.z-matchAwning.z)<6&&Math.abs(P.y-matchAwning.y+6)<3;
