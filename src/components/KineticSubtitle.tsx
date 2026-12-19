import React from 'react';
import {useCurrentFrame} from 'remotion';
import type {Timing} from '../schema';
import {ease} from '../design-system/physics';
import {useTheme} from './context';
export function KineticSubtitle({timing}:{timing:Timing}){
  const f=useCurrentFrame(), t=useTheme();
  const i=timing.captions.findLastIndex(c=>f>=c.startFrame-2);
  const c=timing.captions[i];
  if(!c||f>=c.endFrame+11)return null;
  const chars=timing.chars.slice(c.start,c.start+c.count);
  return <div data-zone="caption" style={{position:'absolute',left:64,top:1340,height:100,width:856,overflow:'hidden',
    display:'flex',justifyContent:'center',alignItems:'center',fontSize:51,fontWeight:750,lineHeight:1.15,
    opacity:(1-ease(f,c.endFrame+8,3)),whiteSpace:'pre'}}>
    {chars.map((ch,n)=>{
      const word=timing.words[ch.word];
      const active=ease(f,word.startFrame-2,3)*(1-ease(f,word.endFrame-1,4));
      const p=ease(f,ch.startFrame-2,3)*(1-ease(f,ch.endFrame,4));
      return <span key={n} style={{background:t.dark?'transparent':'rgba(253,224,71,'+active+')',
        color:t.dark&&active>.3?t.accent:t.ink,transform:'translateY('+(-3*p)+'px) scale('+(1+.062*p)+')'}}>{ch.text}</span>
    })}{c.suffix}</div>
}
