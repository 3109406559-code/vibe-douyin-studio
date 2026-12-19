import React from 'react';
import {at,fit,mono,Title,useBeat} from '../components/context';
import {ease,enter,shake,SPRING_HEAVY} from '../design-system/physics';
import type {Props} from '../schema';
export type SplitVersusProps=Props<'SplitVersus'>;
export function SplitVersus({title,old,next,oldLabel,newLabel}:SplitVersusProps){
  const {f,t,d}=useBeat();
  return <><Title>{title}</Title>
    {[old,next].map((text,i)=>{
      const good=i===1,u=f-(i?Math.floor(d*.28):7), k=enter(u,0,SPRING_HEAVY), color=good?'#75E8BD':'#FF9077';
      const focus=ease(f,d*.52,11);
      const progress=good?ease(u,0,21):Math.min(.66,Math.floor((f<d*.52?f:f-d*.52)/6)*.112);
      const load=good?1-focus:focus;
      return <div key={i} style={{...at(195+i*326),height:316,background:good?'#10342f':'#241c1c',padding:'33px 39px',
        color:'#fdfcf7',transform:'translateX('+((1-k)*(good?68:-68)+(good?0:shake(f,Math.floor(d*.6))))+'px)',opacity:ease(u,0,6)*(.76+.24*load)}}>
        <div style={{...mono,display:'flex',alignItems:'baseline',justifyContent:'space-between',color,fontSize:34}}>
          <span>{good?'02 / PASS':'01 / FAIL'}</span><span style={{fontFamily:'LabSans',fontWeight:700}}>{good?newLabel:oldLabel}</span>
        </div>
        <div style={{...mono,fontSize:fit(text,64,670),marginTop:24}}><span style={{display:'inline-block',transform:'scale('+(1+load*.12)+')',transformOrigin:'left center',color:load>.6?color:'#fdfcf7'}}>{text}</span></div>
        <svg width="680" height="76" style={{position:'absolute',bottom:24}}>
          {Array.from({length:25},(_,n)=><rect key={n} x={n*25+2} y={30} width={16} height={17} fill={n/25<progress?color:'#ffffff25'}/>)}
          <path d={good?'M632 37l13 12 25 -29':'M638 25l25 25m-25 0l25 -25'} stroke={color} strokeWidth="7" fill="none" strokeLinecap="round"/>
          {!good&&f>d*.58&&[0,1,2].map(j=><circle key={j} cx={416+j*11} cy={45+((u+j*11)%30)} r="3.5" fill={color} opacity={1-((u+j*11)%30)/30}/>)}
        </svg>
        <div style={{position:'absolute',left:0,top:0,bottom:0,width:6+load*9,background:good?color:t.accent}}/>
      </div>
    })}
  </>
}
