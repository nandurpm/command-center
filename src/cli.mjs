#!/usr/bin/env node
import { lstat,readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { exportState,validateImport } from './dashboard.mjs';
import { writeReport } from './report.mjs';
import { createReportServer,parsePort } from './server.mjs';

const usage='Personal Command Center — local-first modular dashboard\n\nUsage:\n  command-center demo [--out reports/demo]\n  command-center validate-config <config.json>\n  command-center serve <report-directory> [--port 4081]';
function args(items,allowed) {
  const values=new Map(),position=[];
  for(let i=0;i<items.length;i++){
    const arg=items[i];
    if(!arg.startsWith('--')){position.push(arg);continue}
    const split=arg.indexOf('='),key=split===-1?arg:arg.slice(0,split);
    if(!allowed.includes(key)||values.has(key))throw new Error('Unexpected or duplicate option: '+key);
    const value=split===-1?items[++i]:arg.slice(split+1);
    if(value===undefined||!value||value.startsWith('--'))throw new Error('Missing value for '+key);
    values.set(key,value);
  }
  return {values,position};
}
const print=value=>process.stdout.write(JSON.stringify(value,null,2)+'\n');
async function serve(directory,port) {
  const file=resolve(directory,'command-center.html');
  const info=await lstat(file).catch(()=>null);
  if(!info?.isFile())throw new Error('Generate the local report before serving it.');
  const server=createReportServer(await readFile(file,'utf8'));
  server.on('error',error=>{console.error('Unable to open report server: '+error.message);process.exitCode=1});
  server.listen(port,'127.0.0.1',()=>print({url:'http://127.0.0.1:'+server.address().port,scope:'localhost only'}));
}
async function main(){
  const [command,...rest]=process.argv.slice(2);
  if(!command||command==='help'||command==='--help')return process.stdout.write(usage+'\n');
  if(command==='demo'){
    const input=args(rest,['--out']);
    if(input.position.length)throw new Error('Unexpected positional argument.');
    return print({outputs:await writeReport(input.values.get('--out')??'reports/demo'),mode:'browser-local-dashboard'});
  }
  if(command==='validate-config'){
    const input=args(rest,[]);
    if(input.position.length!==1)throw new Error('Provide one configuration file.');
    const state=validateImport(JSON.parse(await readFile(input.position[0],'utf8')));
    return print({valid:true,export:JSON.parse(exportState(state))});
  }
  if(command==='serve'){
    const input=args(rest,['--port']);
    if(input.position.length>1)throw new Error('Provide one report directory.');
    return serve(input.position[0]??'reports/demo',parsePort(input.values.get('--port')??process.env.PORT??4081));
  }
  throw new Error('Unknown command: '+command);
}
main().catch(error=>{process.stderr.write('Error: '+error.message+'\n');process.exitCode=1});
