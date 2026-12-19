import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import fs from 'node:fs';
export const root=fileURLToPath(new URL('../',import.meta.url));
export const python=process.env.PYTHON|| (process.platform==='win32'?'python':'python3');
export function jobDir(id){
  if(!/^[A-Za-z0-9_-]{1,60}$/.test(id??''))throw Error('job_id must match [A-Za-z0-9_-]{1,60}');
  const dir=path.join(root,'jobs',id);
  if(fs.existsSync(dir)&&fs.lstatSync(dir).isSymbolicLink())throw Error('Refusing linked job directory');
  return dir;
}
export const json=p=>JSON.parse(fs.readFileSync(p,'utf8').replace(/^\uFEFF/,''));
export const write=(p,data)=>fs.writeFileSync(p,JSON.stringify(data,null,2)+'\n');
export const sha=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
export function exec(exe,args){
  const result=spawnSync(exe,args,{cwd:root,windowsHide:true,encoding:'utf8',env:{...process.env,PYTHONUTF8:'1'},maxBuffer:1024*1024*12});
  if(result.error) throw result.error;
  if(result.status!==0)throw Error(exe+' failed\n'+result.stdout+'\n'+result.stderr);
  return result;
}
export const bridge="export {Film as default} from '../../src/Film';\nexport {StorySchema} from '../../src/schema';\n";
