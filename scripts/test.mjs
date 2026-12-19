import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {tsImport} from 'tsx/esm/api';
import {jobDir,root,json,sha,exec,python} from './common.mjs';
const {StorySchema,BeatSchema}=await tsImport('../src/schema.ts',import.meta.url);
const {cues,crossing,raceProgress}=await tsImport('../src/archetypes/events.ts',import.meta.url);
const {ZONES}=await tsImport('../src/design-system/themes.ts',import.meta.url);
const archetypes=new Set();
assert.throws(()=>jobDir('../escape'));
assert.throws(()=>jobDir(' '));
for(const id of ['demo_trackA_paper','demo_trackB_dark']){
  const file=n=>path.join(jobDir(id),n);
  const story=StorySchema.parse(json(file('01_story.json')));
  const t=json(file('02_timestamps.json'));
  assert.equal(t.beats.length,story.beats.length);
  assert.equal(t.audioSha256,sha(file('02_audio.mp3')));
  assert.equal(t.scriptSha256,sha(file('02_script.md')));
  assert.equal(t.chars.length,t.captions.reduce((n,c)=>n+c.count,0));
  assert(t.captions.every(c=>c.count<=13&&c.endFrame>c.startFrame));
  assert(t.chars.every((ch,i)=>ch.endMs>ch.startMs&&(!i||ch.startMs>=t.chars[i-1].startMs)));
  exec(python,['scripts/font_check.py',id]);
  for(const [i,b] of story.beats.entries()){
    archetypes.add(b.type);
    const duration=(t.beats[i+1]??t.chars.at(-1).endFrame)-t.beats[i];
    assert(cues(b,duration).every(q=>q.at>=0&&q.at<duration&&Number.isInteger(q.at)));
    assert(!BeatSchema.safeParse({...b,style:{fontSize:999}}).success);
    if(b.type==='MetricRace'){
      const hit=crossing(b,duration);
      assert(hit>=0&&cues(b,duration).some(q=>q.at===hit&&q.sound==='chime'));
      assert(b.rows.some((r,k)=>raceProgress(hit,duration,k)*r.value>=b.threshold));
      assert(!BeatSchema.safeParse({...b,max:0}).success);
    }
    if(b.type==='KineticHook')assert(!BeatSchema.safeParse({...b,lead:'1234567',keyword:'1234567'}).success);
    if(b.type==='NodeFlow')assert(!BeatSchema.safeParse({...b,nodes:['1','2']}).success);
    if(b.type==='CodeDiffSurgery')assert(!BeatSchema.safeParse({...b,lines:Array(7).fill(b.lines[0])}).success);
  }
}
assert.equal(archetypes.size,6);
for(const [name,len] of Object.entries({whoosh:.22,click:.03,pop:.08,chime:.35,sub_boom:.45,ambient_bed:30})){
  const wav=fs.readFileSync(path.join(root,'public','sfx',name+'.wav'));
  assert.equal(wav.readUInt32LE(24),48000);
  assert.equal(wav.readUInt32LE(40),Math.round(len*48000)*2);
}
for(const [l,t,w,h] of [ZONES.stage,ZONES.caption]){
  for(const [x,y,a,b] of ZONES.bans)assert(l+w<=x||t+h<=y||l>=x+a||t>=y+b);
}
console.log('Passed: 6 archetypes, both timelines, locked props, glyphs, 6 SFX, cue bounds, zones.');
