/* A single die for each home, pressed into both paper meshes and the journal.
   Shapes use the same 24-unit coordinate system as the little ink drawings. */
const dies={
 Reed:[
   [[11,6],[12,4],[14,5],[13,19],[11,21]],
   [[5,3],[9,5],[10,10],[6,8]],[[17,3],[20,2],[18,8],[14,11]],
   [[2,10],[8,12],[12,18],[7,16]],[[21,10],[18,16],[13,19],[15,14]]
 ],
 Star:[[[12,1],[15,8],[23,9],[17,14],[19,22],[12,17],[5,22],[7,14],[1,9],[9,8]]],
 Drop:[[[12,1],[18,10],[20,14],[19,18],[16,21],[12,22],[8,21],[5,18],[4,14],[6,10]]],
 Wing:[[[1,4],[23,2],[16,10],[6,11]],[[6,13],[16,12],[12,16],[4,17]],[[4,19],[11,18],[2,23]]],
 Sun:[Array.from({length:16},(_,i)=>[12+Math.cos(i*Math.PI/8)*(i%2?6:11),12+Math.sin(i*Math.PI/8)*(i%2?6:11)])],
 Moon:[[[14,2],[9,7],[9,12],[11,15],[16,17],[22,15],[19,20],[14,22],[9,21],[4,17],[2,11],[4,6],[9,3]],[[17,3],[18.5,7],[22,8],[18.5,9],[17,13],[15.5,9],[12,8],[15.5,7]]]
};
function stampWax(sheet,seal,size,height,color=0xffe28a,back=false){
 const toPoint=([x,y])=>[(x-12)*size/12*(back?-1:1),height,(y-12)*size/12*(back?-1:1)];
 for(const poly of dies[seal]){
   const p=poly.map(toPoint);
   for(const [a,b,c] of earClip(poly))sheet.tri(p[a],p[c],p[b],color,7);
 }
}
function sealDrawing(m){
 const strokes=dies[m.seal].map(path=>'<polygon points="'+path.map(p=>p.join(',')).join(' ')+'"/>').join('');
 return '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">'+strokes+'</svg>';
}
