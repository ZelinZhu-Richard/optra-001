/* CPU-only rig tests use the same Three math and character modules as
   the offline game. No GPU or DOM is needed for bones and collision. */
import fs from 'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=fs.readdirSync(new URL('../src/',import.meta.url)).filter(n=>/^(?:4[6-9]|73|74)_company(?:_\w+)?\.js$/.test(n)).sort().map(n=>read('src/'+n)).join('\n');
const solids=read('src/12_solids.js'),look=read('src/60_look.js');
const names=[...source.matchAll(/^(?:function|const|class|let)\s+((?:[Cc]rew|CREW_)\w+)/gm)].map(v=>v[1]);
const THREE={};
new Function('exports','module','console',read('vendor/three-0.160.0/build/three.min.js'))(THREE,{exports:THREE},{...console,warn(){}});
const piece=(file,a,b)=>{
 const src=read('src/'+file+'.js');
 const i=src.indexOf(a),j=src.indexOf(b,i+a.length);
 if(i<0||j<=i)throw Error('Missing figure from '+file);
 return src.slice(i,j);
};
const library=[
 'const {bindEdda,bindLibrary}=(()=>{',
 piece('15_stations','const seaBrass=','function postSite('),
 piece('15_stations','function spar(','function tileBellRoof('),
 piece('15_stations','function watchLantern(','function hushTower('),
 piece('72_court','function branch(','\n}').concat('\n}'),
 piece('54_hush','const libraryLamp=','function libraryPoint('),
 read('src/73_edda.js'),read('src/73_library.js'),
 'return {bindEdda,bindLibrary};})();'
].join('\n');
const loaders=[
 read('src/00_util.js'),solids.slice(solids.indexOf('class Sheet ')),
 'const noiseTex=null,CALM=false; const lin=h=>new THREE.Color(h).toArray(); const LAMB=opts=>new THREE.MeshLambertMaterial(opts); const inject=mat=>mat;',
 look.slice(look.indexOf('function sheetGeo('),look.indexOf('const PAPERF =')),library,source];
export const rigBoot=({source='',exports=[],terrain=null}={})=>new Function('THREE','terrain',
  '"use strict";\n{\n'+loaders.join('\n')+'\n'+source+'\nreturn {THREE,'+
  [...names,...exports].join(',')+'};\n}')(THREE,terrain);
