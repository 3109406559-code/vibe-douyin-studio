import type {Beat} from '../schema';
import {ease} from '../design-system/physics';
export type Sfx='whoosh'|'click'|'sub_boom'|'pop'|'chime';
export type Cue={at:number;sound:Sfx;gain:number};
export const raceProgress=(f:number,d:number,i:number)=>ease(f,7+i*4,Math.max(12,Math.floor(d*.55)-i*4));
export function crossing(b:Extract<Beat,{type:'MetricRace'}>,d:number){
  for(let f=8;f<d;f++)if(b.rows.some((r,i)=>r.value*raceProgress(f,d,i)>=b.threshold))return f;
  return -1;
}
export const nodeAt=(i:number,n:number,d:number)=>Math.round(5+i*.68*d/n);
export function cues(b:Beat,d:number):Cue[]{
  const out:Cue[]=[];
  const add=(at:number,sound:Sfx,gain=.55)=>{if(at>=0&&at<d-2)out.push({at,sound,gain})};
  switch(b.type){
    case 'KineticHook':add(7,'sub_boom',.49);add(16,'click');break;
    case 'ClippingZoom':add(5,'pop');add(Math.round(d*.18),'click');add(Math.round(d*.59)-3,'whoosh',.29);break;
    case 'SplitVersus':add(7,'pop');add(Math.floor(d*.28),'whoosh',.26);add(Math.floor(d*.60),'click');break;
    case 'MetricRace':
      const hit=crossing(b,d);
      for(let i=8;i<Math.min(d*.54,hit>0?hit-4:d);i+=Math.max(6,Math.floor(d/15)))add(i,'click',.21);
      add(hit,'chime',.39);break;
    case 'NodeFlow': b.nodes.forEach((_,i)=>add(nodeAt(i,b.nodes.length,d),'pop',.32));break;
    case 'CodeDiffSurgery':b.lines.forEach((_,i)=>add(8+i*6,'click'));add(Math.round(d*.55),'pop');break;
  }
  return out;
}
