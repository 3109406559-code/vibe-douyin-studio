import {jobDir,write,bridge} from './common.mjs';
import fs from 'node:fs';
import path from 'node:path';
const [id,theme='editorialPaper']=process.argv.slice(2);
const dir=jobDir(id);
if(!['editorialPaper','linearDark'].includes(theme))throw Error('Unknown theme');
fs.mkdirSync(path.dirname(dir),{recursive:true});
fs.mkdirSync(dir);
write(path.join(dir,'01_story.json'),{theme,brand:'Anthropic',issue:'01',series:'前沿解读',
  source:'替换为一手来源',links:['https://example.com/'],beats:[
  {type:'KineticHook',label:'问题',lead:'一个问题',keyword:'怎么验证？',note:'把问题变成可以检验的预测'},
  {type:'NodeFlow',label:'方法',title:'重复同一个实验',nodes:['输入','运行','对照'],mode:'trace',readout:'A / B',note:'只改变一个变量，再比较输出'}]});
fs.writeFileSync(path.join(dir,'02_script.md'),'一个问题，怎么才能验证？先把它变成可以检验的预测。\n准备好输入，只改变一个变量，重复实验，再比较两次的输出。\n');
fs.writeFileSync(path.join(dir,'03_video.tsx'),bridge);
console.log(dir);
