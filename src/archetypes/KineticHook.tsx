import React from 'react';
import {at,fit,useBeat} from '../components/context';
import {NeuralField,ProofStack} from '../components/Illustrations';
import {fonts} from '../design-system/themes';
import {arrive,ease,enter,SPRING_HEAVY} from '../design-system/physics';
import type {Props} from '../schema';
export type KineticHookProps=Props<'KineticHook'>;
export function KineticHook({lead,keyword,note}:KineticHookProps){
  const {t,f}=useBeat(), size=fit(keyword,146,696), slam=enter(f,7,SPRING_HEAVY);
  return <>
    <div style={{...at(28,-10,780),height:385,transform:'scale('+(.87+.13*enter(f,0,SPRING_HEAVY))+')'}}>
      {t.dark?<NeuralField mode="trace"/>:<ProofStack resolve={keyword.endsWith('呢？')}/>}
    </div>
    <div style={{...at(405),fontWeight:850,fontFamily:t.dark?fonts.sans:fonts.serif,textAlign:'center',fontSize:fit(lead,108,726),lineHeight:1.24,letterSpacing:-3}}>
      {Array.from(lead).map((x,i)=><span key={i} style={{display:'inline-block',...arrive(f+11,i*1.2,30)}}>{x}</span>)}
    </div>
    <div style={{...at(559),textAlign:'center',opacity:ease(f,6,4),
      transform:'rotate('+(t.dark?0:-2.5)+'deg) scale('+(1.14-.14*slam)+')'}}>
      <span style={{display:'inline-block',background:t.dark?t.accent:t.ink,color:t.dark?t.base:t.marker,
        padding:'4px 23px 14px',fontSize:size,letterSpacing:-3,lineHeight:1.18,fontWeight:900}}>{keyword}</span>
    </div>
    <div style={{...at(795),...arrive(f,17,14),textAlign:'center',fontSize:fit(note,36),fontWeight:550,color:t.muted}}>{note}</div>
  </>
}
