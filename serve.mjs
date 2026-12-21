// Local preview. Serve only the standalone game on this computer.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';

const host='127.0.0.1';
const port=Number(process.env.PORT||8787);
const game=new URL('./index.html',import.meta.url);
const server=createServer(async (request,response)=>{
  const path=request.url.split('?')[0];
  if(!['GET','HEAD'].includes(request.method)||!['/','/index.html'].includes(path)){
    response.writeHead(404).end();
    return;
  }
  try{
    const html=await readFile(game);
    response.writeHead(200,{
      'Content-Type':'text/html; charset=utf-8',
      'Cache-Control':'no-store',
      'X-Content-Type-Options':'nosniff',
      'Permissions-Policy':'camera=(self), microphone=(), geolocation=()'
    });
    response.end(request.method==='HEAD'?undefined:html);
  }catch{
    response.writeHead(500,{'Content-Type':'text/plain'}).end('Run node build.mjs to prepare Color Garden.');
  }
});
server.listen(port,host,()=>console.log('Color Garden is ready at http://'+host+':'+server.address().port+'/'));
