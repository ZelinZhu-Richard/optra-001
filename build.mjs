import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('.',import.meta.url));
const read=(p,enc='utf8')=>fs.readFileSync(path.join(root,p),enc);
const files=fs.readdirSync(path.join(root,'src')).filter(f=>/^\d\d_.*\.js$/.test(f)).sort();
const src=files.map(f=>read('src/'+f).trimEnd()).join('\n\n');
// Check inside a strict block so that duplicate function declarations
// are syntax errors, even though a classic script would accept them.
new Function("'use strict';\n{\n"+src+"\n}");
const fonts=[['Body','dm-sans',500],['Body','dm-sans',700],['Book','cormorant-garamond',600],['Book','cormorant-garamond',600,'italic'],['Deck','fraunces',600]];
const faces=fonts.map(([name,f,w,style='normal'])=>'@font-face{font-family:'+name+';font-style:'+style+';font-weight:'+w+';font-display:swap;src:url(data:font/woff2;base64,'+read('vendor/'+f+'/'+f+'-latin-'+w+'-'+style+'.woff2','base64')+') format("woff2")}').join('\n');
const license=[...new Set(['three-0.160.0',...fonts.map(q=>q[1])])].map(s=>read('vendor/'+s+'/LICENSE')).join('\n\n');
const plate=aspect=>'url("data:image/jpeg;base64,'+read('src/art/beach-'+aspect+'.jpg','base64')+'")';
// The cover, fonts and full cascade arrive together. Keep the byte-heavy
// images for closed panels after the title markup, before either script.
const prints=[];
const styles=read('src/styles.css').replace('/*WIDE*/',()=>plate('wide')).replace('/*TALL*/',()=>plate('tall'))
.replace(/\/\*PRINT:(lantern|minute|ravel|crew|iro)\*\//g,(_,id)=>{
 const selector=id==='crew'||id==='iro'?'.crFace':'#programme';
 const key='--print-'+id;
 prints.push(selector+'{'+key+':url("data:image/webp;base64,'+read('src/art/'+id+'.webp','base64')+'")}');
 return 'var('+key+')';
});
const html=read('src/index.src.html').replace('/*STYLES*/',()=>faces+'\n'+styles)
.replace('/*PRINTS*/',()=>prints.join('\n'))
.replace('/*THREE*/',()=> '/*\n'+license+'\n*/\n'+read('vendor/three-0.160.0/build/three.min.js').replace(/<\/script/ig,'<\\/script'))
.replace('/*SOURCE*/',()=>src);
fs.mkdirSync(path.join(root,'dist'),{recursive:true});
fs.writeFileSync(path.join(root,'dist/index.html'),html);
console.log('Built Deckle with',files.length,'modules and embedded assets.',Math.round(Buffer.byteLength(html)/1024),'KiB');
