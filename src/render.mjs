import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { reportHtml } from './report.mjs';
import { createReportServer,parsePort } from './server.mjs';

const fullViewportCss='<style id="render-full-viewport">html,body{width:100%;min-height:100%;margin:0}body{min-height:100vh}main,.wrap,.app,.container{max-width:none;box-sizing:border-box}@media(max-width:640px){body{min-width:0;overflow-x:hidden}}</style>';
export function createDemoServer() {
  // Never read a report or other file from the host filesystem.
  return createReportServer(reportHtml().replace('</head>',fullViewportCss+'</head>'));
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const port=parsePort(process.env.PORT??4080);
  const host=process.env.RENDER==='true'?'0.0.0.0':'127.0.0.1';
  const server=createDemoServer();
  server.on('error',error=>{console.error('Unable to open report server: '+error.message);process.exitCode=1});
  server.listen(port,host,()=>console.log(JSON.stringify({port:server.address().port,host,mode:'browser-local-dashboard-host'})));
}
