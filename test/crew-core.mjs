/* Loads the same fixed-step party code as the standalone game. */
import fs from 'node:fs';
const root=new URL('../src/',import.meta.url);
const modules=['00_util.js',...fs.readdirSync(root).filter(n=>/^4[6-9]_company(?:_\w+)?\.js$/.test(n)).sort()];
const source=modules.map(n=>fs.readFileSync(new URL(n,root),'utf8')).join('\n');
const names=[...source.matchAll(/^(?:function|const|class|let)\s+((?:[Cc]rew|CREW_)\w+)/gm)].map(v=>v[1]);
export const crewBoot=()=>new Function('"use strict";\n'+source+'\nreturn {' + names.join(',')+'};')();
