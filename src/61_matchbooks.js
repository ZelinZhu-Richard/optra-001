/* A matchbook has a raised base. Its two triangles belong in the simulation
   even when there is no renderer. A few centimetres at the beach can change
   where a replay ends up on the north face, minutes later. */
function placeBook(sheet,i,x,z){
  return sheet.at(x,groundAt(x,z)-.05,z,i*1.3+.4);
}
{
  const pose=new Sheet(false);
  for(const [i,[x,z]] of MATCHBOOKS.entries()){
    const m=placeBook(pose,i,x,z);
    const a=m.T([-.7,.2,-.45]),b=m.T([.7,.2,.45]);
    addSolid(a,b,m.T([-.7,.2,.45]));
    addSolid(a,b,m.T([.7,.2,-.45]));
  }
}
