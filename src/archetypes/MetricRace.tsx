import React from 'react';
import {at,fit,mono,Title,Note,useBeat} from '../components/context';
import {arrive,clamp,ease,enter,SPRING_BOUNCY} from '../design-system/physics';
import type {Props} from '../schema';
import {crossing,raceProgress} from './events';
export type MetricRaceProps=Props<'MetricRace'>;
export function MetricRace(b:MetricRaceProps){
  const {f,t,d}=useBeat(),{title,unit,rows,threshold,max,note}=b;
  const hit=crossing(b,d),reached=hit>=0&&f>=hit,peak=Math.max(...rows.map((r,i)=>r.value*raceProgress(f,d,i)));
  const color=t.dark?t.accent:t.ink,track=t.dark?'#ffffff13':'#19151018';
  const n=rows.length;
  const showMeter=n===1 && String(max).length<=2 && unit.length<=2 || n===1 && max===100 && unit==='%';
  const frac=peak/max;
  return <><Title>{title}</Title>
    <div style={{...at(152),...mono,fontWeight:800,fontSize:Math.min(211,850/(String(max).length+.8)),lineHeight:1.19,
      letterSpacing:-9,color,transform:'scale('+(reached?1+.04*Math.sin((f-hit)*.5)*Math.exp(-(f-hit)/6):1)+')',transformOrigin:'20% 60%'}}>
      {Math.round(peak)}<span style={{fontFamily:'LabSans',fontSize:fit(unit,78,194),letterSpacing:-2,marginLeft:15}}>{unit}</span>
    </div>
    {showMeter&&<svg width="252" height="234" style={{position:'absolute',top:152,right:2,opacity:ease(f,3,12)}}>
      <g transform="translate(126 118)">
        {Array.from({length:41},(_,i)=><path key={i} d={'M0 -109v'+(i%5?9:20)}
          stroke={i/40<=frac?t.accent:t.muted} strokeWidth={i%5?2.6:4} opacity={i/40<=frac?1:.42}
          transform={'rotate('+(-130+i*6.5)+')'}/>)}
        <path d="M-57 48A75 75 0 1 1 57 48" stroke={t.line} strokeWidth="3" fill="none"/>
        <path d="M-57 48A75 75 0 1 1 57 48" stroke={t.accent} strokeWidth="8" strokeLinecap="round" fill="none"
          pathLength={1} strokeDasharray="1 1" strokeDashoffset={1-frac}/>
        <g transform={'rotate('+(-130+frac*260)+')'}><path d="M-6 0L0 -63L6 0Z" fill={color}/></g>
        <circle r={10} fill={color}/><circle r={4} fill={t.base}/>
        <path d="M-22 69H22" stroke={reached?t.accent:t.muted} strokeWidth="5"/>
      </g>
    </svg>}
    {rows.map((r,i)=>{
      const p=raceProgress(f,d,i),v=Math.round(r.value*p), w=clamp((r.value/max)*p*(1+.065*(enter(f,12+i*4,SPRING_BOUNCY)-1)));
      return <div key={i} style={{...at(419+i*(322/n)),...arrive(f,4+4*i,26)}}>
        <div style={{...mono,display:'flex',justifyContent:'space-between',alignItems:'baseline',fontSize:n===1?39:31}}>
          <span>{r.name}</span>{n>1&&<span>{v} {unit}</span>}
        </div>
        <div style={{position:'relative',marginTop:8,background:track,height:n===1?132:Math.floor(147/n),overflow:'hidden'}}>
          <div style={{width:w*100+'%',height:'100%',background:t.accent}}/>
          <div style={{position:'absolute',inset:0,background:'repeating-linear-gradient(90deg,transparent 0 '+(756/Math.min(max,40)-3)+'px,'+t.base+' '+(756/Math.min(max,40)-3)+'px '+756/Math.min(max,40)+'px)'}}/>
          <span style={{position:'absolute',left:'min(calc(100% - 5px), '+(threshold/max*100)+'%)',width:5,top:0,bottom:0,background:reached?color:t.muted}}/>
        </div>
      </div>
    })}
    <div style={{...at(n===1?643:743),...mono,fontSize:29,color:t.muted,display:'flex',justifyContent:'space-between',opacity:ease(f,9,9)}}>
      <span>0</span><span style={{color:reached?color:t.muted}}>{reached?'✓  ':'  '}参考线 {threshold} {unit}</span><span>{max}</span>
    </div>
    <Note top={n===1?772:805} delay={Math.round(d*.58)}>{note}</Note>
  </>
}
