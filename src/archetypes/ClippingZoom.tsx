import React from 'react';
import {at,fit,mono,panel,useBeat} from '../components/context';
import {arrive,ease,enter,SPRING_HEAVY} from '../design-system/physics';
import type {Props} from '../schema';
export type ClippingZoomProps=Props<'ClippingZoom'>;
export function ClippingZoom({source,headline,quote,mark,verdict}:ClippingZoomProps){
  const {t,f,d}=useBeat(),cut=Math.round(d*.59), p=enter(f,cut,SPRING_HEAVY);
  const [before,...after]=quote.split(mark), words=mark.split(' ');
  return <>
    <div style={{...at(87-42*p,8,744),...panel(t.dark),padding:'42px 43px',minHeight:532,
      transform:'rotate('+(-2+2.1*ease(f,6,cut))+'deg) scale('+(.9+.1*enter(f,0,SPRING_HEAVY)+.034*ease(f,22,cut*.7)-.076*p)+')'}}>
      <div style={{...mono,fontSize:fit(source,26,645),color:t.muted,borderBottom:'2px solid '+t.line,paddingBottom:23,whiteSpace:'nowrap'}}>{source}</div>
      <div style={{...arrive(f,6),fontSize:fit(headline,68,650),fontWeight:850,letterSpacing:-1.6,lineHeight:1.16,margin:'36px 0 25px'}}>{headline}</div>
      <div data-fit style={{fontFamily:'LabSans',fontWeight:500,fontSize:quote.length>109?35:42,lineHeight:1.43,maxHeight:320,overflowWrap:'anywhere'}}>
        {before}{words.map((w,i)=>{
          const k=ease(f,Math.round(d*.18)+i*d*.235/words.length,12);
          return <React.Fragment key={i}><span style={{position:'relative',whiteSpace:'nowrap'}}>
            <span style={{position:'absolute',inset:'17% -3px 4%',background:t.marker,clipPath:'polygon(0 6%, '+k*100+'% 0, '+k*100+'% 96%, 0 100%)'}}/>
            <span style={{position:'relative',color:t.dark&&k>.45?t.base:t.ink}}>{w}</span></span>{i<words.length-1?' ':''}</React.Fragment>
        })}{after.join(mark)}
      </div>
      <svg width="172" height="78" style={{position:'absolute',right:16,bottom:-54,opacity:ease(f,d*.36,9)}}>
        <path d="M7 18Q63 0 108 53M80 47L112 58L106 30" fill="none" stroke={t.accent} strokeWidth="6"
          strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-ease(f,d*.42,d*.15)}/>
      </svg>
    </div>
    <div style={{...at(635+105*(1-p),12,736),opacity:ease(f,cut,8),transform:'rotate(-1.8deg)',background:t.dark?t.accent:t.ink,
      color:t.base,padding:'26px 30px 35px',boxShadow:'9px 10px 0 '+(t.dark?t.line:t.accent)}}>
      <div style={{...mono,fontSize:26,marginBottom:8,color:t.dark?t.base:t.marker}}>中文解读   /   TL;DR</div>
      <div style={{fontSize:fit(verdict,58,670),fontWeight:850,lineHeight:1.26}}>{verdict}</div>
    </div>
  </>
}
