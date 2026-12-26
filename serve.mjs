import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';

const port=Number(process.env.PORT||8788);
if(!Number.isInteger(port)||port<1||port>65535)throw Error('Choose a port from 1 to 65535.');
const server=createServer(async(req,res)=>{
 if(!['GET','HEAD'].includes(req.method)||!['/','/index.html'].includes(req.url.split('?')[0])){
   res.writeHead(404);res.end();return;
 }
 try{
   const html=await readFile(new URL('./dist/index.html',import.meta.url));
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Length':html.length});
   res.end(req.method==='HEAD'?undefined:html);
 }catch{
   res.writeHead(503,{'Content-Type':'text/plain; charset=utf-8'});res.end('Build Deckle with node build.mjs first.');
 }
});
server.listen(port,'127.0.0.1',()=>console.log('Play Deckle at http://127.0.0.1:'+port+'/'));
