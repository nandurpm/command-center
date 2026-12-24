import { createServer } from 'node:http';

export function parsePort(value) {
  const port=Number(value);
  if(String(value).trim()===''||!Number.isInteger(port)||port<0||port>65535)throw new Error('Port must be an integer from 0 to 65535.');
  return port;
}

// Only the requested dashboard document is ever served. The server never opens
// any file based on a client-supplied path, and no request modifies local data.
export function createReportServer(html) {
  const headers={'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Length':Buffer.byteLength(html)};
  return createServer((request,response)=>{
    if(!['GET','HEAD'].includes(request.method)){response.writeHead(405,{'Allow':'GET, HEAD'});response.end();return}
    let path;
    try{path=new URL(request.url||'/','http://localhost').pathname}catch{response.writeHead(400);response.end('Invalid request URL');return}
    if(!['/','/command-center.html'].includes(path)){response.writeHead(404,{'Cache-Control':'no-store','Content-Type':'text/plain; charset=utf-8'});response.end(request.method==='HEAD'?undefined:'Report not found');return}
    response.writeHead(200,headers);response.end(request.method==='HEAD'?undefined:html);
  });
}
