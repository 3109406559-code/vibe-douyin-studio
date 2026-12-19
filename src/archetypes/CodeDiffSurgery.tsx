import React from 'react';
import {at,fit,mono,Note,Title,useBeat} from '../components/context';
import {arrive,ease,enter,SPRING_HEAVY} from '../design-system/physics';
import type {Props} from '../schema';
export type CodeDiffSurgeryProps=Props<'CodeDiffSurgery'>;
export function CodeDiffSurgery({title,file,lines,focus,note}:CodeDiffSurgeryProps){
  const {f,d}=useBeat(), p=enter(f,Math.round(d*.55),SPRING_HEAVY);
  const close=lines.length<=3;
  const h=Math.min(116,Math.floor(452/lines.length));
  const after=lines[focus].code,before=lines.find(l=>l.op==='-')?.code??'';
  let left=0,right=0;
  while(left<before.length&&before[left]===after[left])left++;
  while(right<Math.min(before.length,after.length)-left&&before.at(-1-right)===after.at(-1-right))right++;
  const fragment=after.slice(left,after.length-right).trim()||after;
  return <><Title>{title}</Title>
    <div style={{...at(193),...arrive(f,1),background:'#15191e',borderRadius:16,boxShadow:'0 23px 46px #0003',height:556,color:'#EDF2F5',...mono}}>
      <div style={{height:88,display:'flex',alignItems:'center',padding:'0 29px',gap:12,borderBottom:'1px solid #ffffff23'}}>
        {['#f58e77','#efc666','#82caa3'].map(x=><i key={x} style={{width:15,height:15,borderRadius:12,background:x}}/>)}
        <span style={{marginLeft:12,fontSize:fit(file,28,540)}}>{file}</span>
      </div>
      {lines.map(({code,op},i)=>{
        const color=op==='+'?'#81F2BC':op==='-'?'#FF9989':'#D2DFE7',highlight=focus===i?p:0;
        const top=96+((close?330:452)-lines.length*h)/2+i*h;
        return <div key={i} style={{...at(top,15,730),padding:'0 16px',display:'flex',alignItems:'center',gap:16,
          background:op===' '?'transparent':color+'18',height:h-4,color,fontSize:fit(code,37,560),whiteSpace:'pre',
          transform:'scale('+(1+.029*highlight)+')',opacity:ease(f,8+i*6,6)*(focus===i?1:1-.38*p),
          boxShadow:'inset 0 0 0 '+3*highlight+'px '+color,overflow:'hidden'}}>
          <span style={{color:'#94A3B8',fontSize:25}}>{'0'+(i+1)}</span><span>{op}</span><span>{code}</span>
          <div style={{position:'absolute',width:165,top:0,bottom:0,background:'linear-gradient(95deg, transparent,#ffffff1c,transparent)',
            left:((f-i*7+120)%100)*12-200}}/>
        </div>
      })}
      {close&&<div style={{...at(407,26,708),opacity:ease(f,d*.52,8),display:'flex',alignItems:'center',gap:28,height:110,
        transform:'translateY('+(1-p)*18+'px)',color:'#81F2BC',borderTop:'1px solid #ffffff38'}}>
        <svg width="56" height="58"><circle cx="22" cy="22" r="17" stroke="currentColor" strokeWidth="5" fill="none"/><path d="M35 35L51 51" stroke="currentColor" strokeWidth="6"/></svg>
        <span style={{fontSize:fit(fragment,58,572),fontWeight:800}}>{fragment}</span>
      </div>}
    </div>
    <Note delay={Math.round(d*.55)}>{note}</Note>
  </>
}
