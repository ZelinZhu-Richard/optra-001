/* Same plates, moving joints, paper and projection as the live journal.
   Only WebGL presentation is replaced. */
import fs from 'node:fs';
import {rigBoot} from './crew-riglib.mjs';
import {boot} from './core.mjs';
const read=name=>fs.readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');
const source=[
 'const {MAIL}=terrain,renderer={render(sc,cam){sc.updateMatrixWorld();cam.updateMatrixWorld()}};',
 read('72_court').split('function flatModel')[0],
 ...['61_seals','74_folio_binding','74_folio_cutouts','74_folio_desk','74_wick_stage','74_storm_ink',
 '74_theatre_book','74_theatre_tuck','74_theatre_flame','74_theatre_water','74_theatre_heights',
 '74_theatre_stage','82_letter_prints'].map(read)
].join('\n');
export const toyRig=()=>rigBoot({source,terrain:boot(),exports:['toyStage','toyDress','toyWindow','toyOffstage','toyPrint']});
export function margins(THREE,v){
 const out=[Infinity,Infinity,-Infinity,-Infinity],proj=new THREE.Matrix4().multiplyMatrices(v.cam.projectionMatrix,v.cam.matrixWorldInverse);
 const mat=new THREE.Matrix4();
 v.board.traverseVisible(o=>{
    if(o.material!==v.stock&&o.material!==v.installation)return;
    const a=o.geometry.attributes.position.array;
    mat.multiplyMatrices(proj,o.matrixWorld);
    const m=mat.elements;
    for(let j=0;j<a.length;j+=3){
       const x=a[j],y=a[j+1],z=a[j+2];
       const k=m[3]*x+m[7]*y+m[11]*z+m[15];
       const u=(m[0]*x+m[4]*y+m[8]*z+m[12])/k;
       const w=(m[1]*x+m[5]*y+m[9]*z+m[13])/k;
       out[0]=Math.min(out[0],u);out[2]=Math.max(out[2],u);
       out[1]=Math.min(out[1],w);out[3]=Math.max(out[3],w);
    }
 });
 return out;
}
