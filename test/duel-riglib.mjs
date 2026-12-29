import fs from 'node:fs';
import {rigBoot} from './crew-riglib.mjs';

const read=unit=>fs.readFileSync(new URL('../src/'+unit+'.js',import.meta.url),'utf8');
export function duelKit(extra='',out=[]){
 const names=['newDuel','orderDuel','duelStep','SWORD_MOVES','testCoat','journal','scene','camera',
      'fightingTuck','TK','court','ready','poseFencer','courtCourier','courtPrintRig','courtTailoredRig',
      'courtSecondGrip','cutPose','makeCourtTrace','courtTraceWindow','plumeBand',...out];
 const kit=rigBoot({
   source:[
     'function courtTest(CALM){',
     read('12_solids').split('const SX =')[0],read('42_bestiary'),read('44_duel'),
     `const camera=new THREE.PerspectiveCamera(48,.73,.15,1311),court={root:new THREE.Group()};
       const scene=new THREE.Scene(),paper=()=>new THREE.MeshLambertMaterial({vertexColors:true});
       scene.add(court.root);
       const ribbonMat=paper,beamTex=null,spotTex=null,journal={duels:{}};
       let hillClassic=false;`,
     read('61_horizon').match(/function model\([\s\S]*?\n\}/)[0],
     read('61_horizon').match(/function gleam\([\s\S]*?function contact\([\s\S]*?\n\}/)[0],
     read('66_courier').split('/* A narrow silk')[0],
     read('72_court').split('function flatModel')[0],
     read('61_seals'),read('74_duel_enamel'),read('74_duel_thanks'),read('72_quill'),read('73_first_plume'),read('74_first_plume'),read('74_duel_tracing'),read('74_duel_coat'),read('74_duel_steps'),read('74_duel_swing'),read('74_duel_nib'),read('74_duel_oath'),read('74_duel_patch'),
     `function testCoat(classic=false){hillClassic=classic;}
      function ready(d){
         poseFencer(d,d.time);
         scene.updateMatrixWorld(true);
         return fightingTuck;
      }`,extra,'return {'+names.join(',')+'};}',
   ].join('\n'),
   exports:['courtTest']
 });
 return Object.assign(kit,kit.courtTest(false));
}
