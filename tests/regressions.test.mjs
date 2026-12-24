import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp,writeFile,rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { DEFAULT_STATE,validateImport } from '../src/dashboard.mjs';
import { reportHtml,sanitizeImportedQuickLink } from '../src/report.mjs';
import vm from 'node:vm';
const clone=()=>JSON.parse(JSON.stringify(DEFAULT_STATE));
test('rendering escapes quotes in all interpolated browser attributes',()=>{
  const html=reportHtml(), script=html.split('</script><script>')[1].split('</script>')[0];
  const match=script.match(/(?:function escaped\(text\)\{.*?\}|const escaped=\([^;]*?\);)/s);
  assert.ok(match,'browser escaping implementation must be embedded');
  const fakeDocument={createElement:()=>({set textContent(x){this.innerHTML=String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}})};
  const escape=vm.runInNewContext(match[0]+';escaped',{document:fakeDocument});
  assert.equal(escape('A" B\' C&<>'),'A&quot; B&#39; C&amp;&lt;&gt;');
});
test('URLs containing embedded authentication cannot be imported or added',()=>{
  const state=clone(); state.quickLinks=[{label:'Sample',url:'https://example:placeholder@example.com/'}];
  assert.throws(()=>validateImport(state),/credential|authentication/i);
  assert.equal(sanitizeImportedQuickLink(state.quickLinks[0]),null);
});
test('duplicate task IDs cannot cause edits to affect more than one task',()=>{
  const state=clone();state.tasks=[{id:'same',label:'First',done:false},{id:'same',label:'Second',done:false}];
  assert.throws(()=>validateImport(state),/duplicate/i);
});
test('local CLI report does not serve unrelated files from its report folder',async()=>{
  const root=await mkdtemp(join(tmpdir(),'cc-audit-'));let child;
  try{
    await writeFile(join(root,'command-center.html'),'<html>Test dashboard</html>');
    await writeFile(join(root,'synthetic-private.txt'),'synthetic-only-test');
    child=spawn(process.execPath,['src/cli.mjs','serve',root,'--port','0'],{stdio:['ignore','pipe','pipe']});
    const output=await new Promise((resolve,reject)=>{let text='';const timeout=setTimeout(()=>reject(Error('server did not start')),5000);child.stdout.on('data',chunk=>{text+=chunk;try{let o=JSON.parse(text);clearTimeout(timeout);resolve(o)}catch{}});child.once('error',reject);});
    assert.match(output.url,/127\.0\.0\.1:[1-9][0-9]*/);
    const ok=await fetch(output.url+'/');assert.equal(ok.status,200);assert.equal(await ok.text(),'<html>Test dashboard</html>');
    assert.equal((await fetch(output.url+'/synthetic-private.txt')).status,404);
    assert.equal((await fetch(output.url+'/',{method:'POST'})).status,405);
  }finally{child?.kill();await rm(root,{recursive:true,force:true})}
});

test('hosted demo serves only the generated dashboard and is read-only',async()=>{
 const {createDemoServer}=await import('../src/render.mjs');const server=createDemoServer();
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{const url='http://127.0.0.1:'+server.address().port;const res=await fetch(url+'/');
 assert.equal(res.status,200);assert.match(await res.text(),/Personal Command Center/);assert.equal(res.headers.get('x-content-type-options'),'nosniff');
 assert.equal((await fetch(url+'/synthetic-private.txt')).status,404);
 assert.equal((await fetch(url+'/',{method:'POST'})).status,405);
 }finally{await new Promise(resolve=>server.close(resolve))}
});

function browserValidator() {
 const html=reportHtml(),script=html.split('</script><script>')[1].split('</script>')[0];
 const data=JSON.parse(html.split('<script id="data" type="application/json">')[1].split('</script>')[0]);
 const start=script.indexOf('function cleanState(candidate)'),end=script.indexOf('let storageBlocked=',start);
 const context={data,clone:v=>JSON.parse(JSON.stringify(v)),isObj:v=>v&&typeof v==='object'&&!Array.isArray(v),sensitive:/token|secret|password|api.?key|authorization|cookie|credential/i,URL};
 return vm.runInNewContext(script.slice(start,end)+';cleanState',context);
}
test('browser validator rejects malformed state and preserves legitimate note whitespace',()=>{
 const validate=browserValidator(),good=clone();good.notes='  an ordinary note\n';
 assert.equal(validate(good).notes,good.notes);
 const bad=clone();bad.enabled.weather='false';assert.throws(()=>validate(bad),/boolean/);
 const links=clone();links.quickLinks=[{label:'Invalid',url:'https://example:placeholder@example.com'}];assert.throws(()=>validate(links),/credential/);
 const tasks=clone();tasks.tasks=[{id:'x',label:'First'},{id:'x',label:'Second'}];assert.throws(()=>validate(tasks),/Duplicate/);
});
test('invalid local storage is preserved; import writes only after validation',()=>{
 const html=reportHtml(),script=html.split('</script><script>')[1].split('</script>')[0];
 const start=script.indexOf('let storageBlocked='),end=script.indexOf('function escaped(text)',start);
 let writes=0;const current={textContent:''};
 const context={data:{state:clone()},clone:v=>JSON.parse(JSON.stringify(v)),cleanState:()=>{throw Error('bad config')},localStorage:{getItem:()=>'{invalid',setItem:()=>{writes++}},KEY:'test',document:{getElementById:()=>current}};
 const result=vm.runInNewContext(script.slice(start,end)+';({saved:save(),blocked:storageBlocked})',context);
 assert.equal(result.saved,false);assert.equal(result.blocked,true);assert.equal(writes,0);assert.match(current.textContent,/preserved/);
});
