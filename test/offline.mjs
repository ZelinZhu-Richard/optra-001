import fs from 'node:fs';
import assert from 'node:assert/strict';
const html=fs.readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)].map(match=>match[1]);
assert.equal(scripts.length,2,'Three.js and Deckle must be inline');
for(const s of scripts)new Function(s);
const markup=html.split('<script>')[0],game=scripts.at(-1);
assert.ok(!/\/\*(SOURCE|STYLES|THREE|WIDE|TALL)\*\//.test(html));
assert.equal((markup.match(/data:image\/jpeg;base64,/g)||[]).length,2);
const prints=['lantern','minute','ravel','crew','iro','cup-vesper','cup-carmine','cup-palimpsest'];
assert.equal((markup.match(/data:image\/webp;base64,/g)||[]).length,prints.length);
for(const id of prints){
 const data=fs.readFileSync(new URL('../src/art/'+id+'.webp',import.meta.url),'base64');
 assert.ok(markup.includes('data:image/webp;base64,'+data),'Missing print '+id);
}
assert.ok(!markup.includes('/*PRINT:'));
assert.ok(!/<(?:script|img|iframe|source|link)\b[^>]*(?:src|href)=["'](?!data:|#)/i.test(markup));
assert.ok(!/url\(\s*['"]?(?!['"]|data:|#)/i.test(markup));
assert.ok(!/(fetch\s*\(|XMLHttpRequest|WebSocket|import\s*\(|captureDesk|window\.DECKLE|RECORDWALK|\.dev\/|Meet tarn)/.test(game));
assert.ok(html.includes('The MIT License')&&html.includes('SIL OPEN FONT LICENSE'));
assert.equal((markup.match(/data:font\/woff2;base64/g)||[]).length,5);
const ids=[...markup.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
assert.equal(new Set(ids).size,ids.length,'Duplicate HTML id');
for(const [,id] of game.matchAll(/\$\('(\w+)'\)/g)){
 assert.ok(ids.includes(id)||game.includes('id="'+id+'"'),'Missing element '+id);
}
console.log('Standalone HTML, '+ids.length+' unique IDs, embedded Three.js, five font faces and license notices verified.');
