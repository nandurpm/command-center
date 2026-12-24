import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';
import { reportHtml } from '../src/report.mjs';
for(const dir of ['src','tests','scripts'])for(const file of readdirSync(new URL('../'+dir+'/',import.meta.url))) {
  if(!file.endsWith('.mjs'))continue;
  const result=spawnSync(process.execPath,['--check',dir+'/'+file],{stdio:'inherit'});
  if(result.error||result.status!==0)process.exit(1);
}
const script=reportHtml().split('</script><script>')[1].split('</script>')[0];
new vm.Script(script);
console.log('All module and embedded browser script syntax checks passed.');
