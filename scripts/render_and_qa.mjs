import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import {tsImport} from 'tsx/esm/api';
import {bundle} from '@remotion/bundler';
import {selectComposition,renderMedia} from '@remotion/renderer';
import ffmpeg from '@ffmpeg-installer/ffmpeg';
import ffprobe from '@ffprobe-installer/ffprobe';
import {root,jobDir,exec,python,json,write,sha} from './common.mjs';

const {StorySchema}=await tsImport('../src/schema.ts',import.meta.url);
const {cues}=await tsImport('../src/archetypes/events.ts',import.meta.url);
const {ZONES}=await tsImport('../src/design-system/themes.ts',import.meta.url);
const [mode,...ids]=process.argv.slice(2);
if(!ids.length||!['render','qa'].includes(mode))throw Error('Use npm run render -- job_id [job_id ...]');
const FF=process.env.FFMPEG||ffmpeg.path, FP=process.env.FFPROBE||ffprobe.path;
const ff=args=>exec(FF,['-hide_banner','-nostdin','-y',...args]);
const probe=p=>JSON.parse(exec(FP,['-v','error','-of','json','-show_format','-show_streams',p]).stdout);
const browserExecutable=process.env.CHROME_PATH||[
  'C:/Program Files/Google/Chrome/Application/chrome.exe','/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
].find(x=>fs.existsSync(x))||null;
const fps=30;
const concurrency=Math.max(1,Math.min(24,Number(process.env.LAB_WORKERS)||Math.min(8,Math.ceil(os.availableParallelism()/2))));
const work=path.join(root,'.work');
fs.mkdirSync(work,{recursive:true});
const tmp=fs.mkdtempSync(path.join(work,'run-'));
let url;
function loadJob(id){
  const dir=jobDir(id), file=n=>path.join(dir,n);
  const timing=json(file('02_timestamps.json')),story=StorySchema.parse(json(file('01_story.json')));
  const audio=file('02_audio.mp3'), frames=Math.ceil(Number(probe(audio).format.duration)*fps);
  if(timing.scriptSha256!==sha(file('02_script.md'))||timing.audioSha256!==sha(audio))
    throw Error('Script or speech changed. Run npm run tts -- '+id);
  if(timing.fps!==30||timing.beats.length!==story.beats.length||timing.beats[0]!==0||
      timing.chars.at(-1).endFrame>frames+2||timing.beats.some((x,i)=>(timing.beats[i+1]??frames)-x<36))
    throw Error('Invalid timing or beat shorter than 36 frames');
  exec(python,['scripts/font_check.py',id]);
  const inputs=['01_story.json','02_script.md','02_audio.mp3','02_timestamps.json'].map(n=>sha(file(n)));
  return {id,story,timing,audio,frames,file,inputs};
}
function mix({story,timing,frames,audio,file}){
  const list=[];
  story.beats.forEach((b,i)=>{
    const from=timing.beats[i], d=(timing.beats[i+1]??frames)-from;
    if(i)list.push({at:from-3,sound:'whoosh',gain:.20});
    for(const q of cues(b,d))list.push({...q,at:q.at+from});
  });
  write(file('03_cues.json'),list);
  const args=['-i',audio,'-stream_loop','-1','-i','public/sfx/ambient_bed.wav'];
  const duration=frames/fps;
  const filter=['[0:a]aresample=48000,volume=1.0,apad,atrim=duration='+duration+'[v]',
    '[1:a]atrim=duration='+duration+',volume=0.33,afade=t=in:d=0.4,afade=t=out:st='+(duration-.75)+':d=0.75[bed]'];
  const tracks=['[v]','[bed]'];
  for(const [i,{at,sound,gain}] of list.entries()){
    args.push('-i','public/sfx/'+sound+'.wav');
    filter.push('['+(i+2)+':a]adelay='+Math.round(at*1000/fps)+',volume='+gain+'[s'+i+']');
    tracks.push('[s'+i+']');
  }
  filter.push(tracks.join('')+'amix=inputs='+tracks.length+':duration=first:dropout_transition=0,volume='+tracks.length+
    ',loudnorm=I=-16:TP=-1.8:LRA=7,aformat=sample_rates=48000:channel_layouts=mono[m]');
  const wav=path.join(tmp,'mix.wav');
  ff([...args,'-filter_complex',filter.join(';'),'-map','[m]','-t',String(duration),'-c:a','pcm_s16le',wav]);
  return wav;
}
async function render(job){
  const {file,id,story,timing,frames,inputs}=job;
  const wav=mix(job),silent=path.join(tmp,'silent.mp4');
  console.log(id,frames+' frames',concurrency+' workers',browserExecutable??'Remotion Chrome');
  url??=await bundle({entryPoint:path.join(root,'src/index.tsx'),outDir:path.join(tmp,'bundle'),rootDir:root,publicDir:path.join(root,'public')});
  const inputProps={story,timing,frames,audit:true,voice:''};
  const seen=new Map();
  const onBrowserLog=({text,type})=>{
    if(text.startsWith('LAB_QA ')){const r=JSON.parse(text.slice(7));seen.set(r.f,r)}
    else if(type==='error')console.error(text.slice(0,420));
  };
  const options={serveUrl:url,inputProps,browserExecutable,onBrowserLog,timeoutInMilliseconds:120000};
  const composition=await selectComposition({...options,id:'Lab'});
  let last=-1;
  await renderMedia({...options,composition,concurrency,codec:'h264',imageFormat:'jpeg',jpegQuality:95,
    crf:17,muted:true,outputLocation:silent,overwrite:true,x264Preset:'veryfast',
    onProgress:({progress,renderedFrames})=>{
      const step=Math.floor(progress*10);
      if(step!==last){last=step;console.log(id,Math.floor(progress*100)+'%',renderedFrames,'frames',seen.size,'audited')}
    }});
  const out=path.join(tmp,'draft.mp4');
  ff(['-i',silent,'-i',wav,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',out]);
  const failures=[];
  for(let f=0;f<frames;f++){
    const r=seen.get(f);
    if(!r?.count||r.errors.length)failures.push(r??{f,errors:['missing DOM measurement']});
  }
  fs.copyFileSync(out,file('04_draft.mp4'));
  write(file('04_bounds.json'),{inputs,video:sha(out),frames,audited:seen.size,
    textRects:[...seen.values()].reduce((a,r)=>a+r.count,0),failures});
}
function qa(job){
  const {id,file,frames,inputs}=job,video=file('04_draft.mp4');
  const checks=json(file('04_bounds.json'));
  if(checks.video!==sha(video)||checks.inputs.join()!==inputs.join())throw Error('Stale frame audit. Render again.');
  const media=probe(video), v=media.streams.find(s=>s.codec_type==='video'), a=media.streams.find(s=>s.codec_type==='audio');
  const samples=Array.from({length:20},(_,i)=>Math.floor((i+.5)*frames/20));
  const boxes=[...ZONES.bans,ZONES.stage,ZONES.caption].map(([x,y,w,h],i)=>
    'drawbox=x='+x+':y='+y+':w='+w+':h='+h+':color='+(i===4?'0x20D69F':'red@0.78')+':t=6');
  const vf=["select='"+samples.map(n=>'eq(n,'+n+')').join('+')+"'",...boxes,
    "drawtext=fontfile=public/fonts/JetBrainsMono.ttf:text='%{pts\\:hms}':fontsize=54:fontcolor=white:box=1:boxcolor=black@0.8:x=44:y=1780",
    'scale=324:576:flags=lanczos','tile=5x4:padding=4:margin=4:color=0x21252A'];
  ff(['-v','error','-i',video,'-vf',vf.join(','),'-frames:v','1',file('05_qa_sheet.png')]);
  if(!fs.existsSync(file('05_qa_sheet.png')))throw Error('Missing sheet');
  const meter=ff(['-i',video,'-af','loudnorm=I=-16:TP=-1.8:LRA=7:print_format=json','-f','null','-']).stderr;
  const levels=JSON.parse(meter.slice(meter.lastIndexOf('{'),meter.lastIndexOf('}')+1));
  const errors=[];
  if(v.width!==1080||v.height!==1920||v.r_frame_rate!=='30/1'||Number(v.nb_frames)!==frames)errors.push('Video format');
  if(!a||Math.abs(Number(a.duration)-frames/fps)>.1||Number(levels.input_tp)>-.5||Math.abs(Number(levels.input_i)+16)>2)errors.push('Audio level or sync');
  if(checks.failures.length||checks.audited!==frames)errors.push('Bounds or coverage');
  const result={id,frames,seconds:frames/fps,samples,audited:checks.audited,failedFrames:checks.failures.length,
    lufs:Number(levels.input_i),truePeakDb:Number(levels.input_tp),errors,pass:!errors.length};
  write(file('05_qa.json'),result);
  console.log(result,checks.failures.slice(0,2));
  if(errors.length)process.exitCode=1;
}
try{
  for(const id of ids){
    const job=loadJob(id);
    if(mode==='render')await render(job);
    qa(job);
  }
}finally{
  if(path.dirname(tmp)===work&&path.basename(tmp).startsWith('run-'))fs.rmSync(tmp,{recursive:true,force:true,maxRetries:4,retryDelay:500});
}
