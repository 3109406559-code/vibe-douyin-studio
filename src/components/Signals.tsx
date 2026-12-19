import React from 'react';
import {at,fit,mono,useBeat} from './context';
import {arrive,ease,enter,SPRING_HEAVY} from '../design-system/physics';
import {NeuralField} from './Illustrations';
import type {NodeFlowProps} from '../archetypes/NodeFlow';

function Slots({text}:{text:string}){
  const {t,f,d}=useBeat();
  const chars=Array.from(text.replaceAll(' ',''));
  const cell=Math.min(172,720/chars.length), step=Math.min(17,d*.38/chars.length);
  return <div style={{...at(200),height:362}}>
    <svg width="760" height="360" style={{position:'absolute',opacity:.55}}>
      {Array.from({length:73},(_,i)=>{
        const h=(24+89*(.5+.5*Math.cos(f*.053+i*.47)))*(.3+.7*ease(f,0,18));
        return <path key={i} d={'M'+(21+i*10)+' '+(172-h)+'v'+(h*2)} stroke={t.accent} strokeWidth="2"/>
      })}
      {[12,332].map(y=><g key={y}><path d={'M18 '+y+'h724'} stroke={t.line}/>
        {Array.from({length:49},(_,i)=><path key={i} d={'M'+(20+i*15)+' '+y+'v'+(i%4?5:13)} stroke={t.muted} strokeWidth="2"/>)}</g>)}
    </svg>
    {chars.map((v,i)=>{
      const last=i===chars.length-1,u=f-i*step;
      const pulse=.5+.5*Math.sin(f*.15);
      return <div key={i} style={{...at(63,380+(i-chars.length/2)*cell+5,cell-10),...mono,
        height:224,display:'grid',placeItems:'center',fontSize:Math.min(139,cell*.8),fontWeight:700,
        border:last?'3px dashed '+t.accent:'2px solid '+t.line,borderRadius:18,color:last?t.accent:t.ink,
        background:last?t.base+'dd':t.dark?'#151D27':'#FFFDF7',opacity:ease(u,0,8),
        transform:'translateY('+(1-enter(u,0,SPRING_HEAVY))*44+'px)'}}>
        {last?<span style={{opacity:.6+.4*pulse}}>{v==='_'?'?':v}</span>:u<18&&/\d/.test(v)?Math.floor(u/2+2)%10:v}
      </div>
    })}
  </div>
}
function Layers({text,restore}:{text:string;restore:boolean}){
  const {t,f,d}=useBeat(),cut=d*.24,back=d*.55;
  return <div style={{...at(173),height:400}}>
    <svg width="760" height="404">
      {Array.from({length:9},(_,i)=>{
        const ramp=restore?0:1-ease(f,cut+i*1.2,8);
        const x=114+i*66;
        return <g key={i} transform={'translate('+x+' '+(202+16*Math.sin(f*.032+i*.32))+') skewY(-17)'} opacity={ease(f,i*1.6,8)}>
          <rect x="-22" y="-139" width="50" height="278" rx="8" stroke={t.accent} strokeOpacity={.25+.55*ramp} fill={t.accent} fillOpacity={.04+ramp*.1}/>
          {Array.from({length:12},(_,j)=>{
            const k=Math.max(ramp,ease(f,(restore?0:back)+((i*17+j*5)%63)*d/155,6));
            return <circle key={j} cy={-115+j*21} cx={3} r={5+(k*1.8)} fill={k>.1?t.accent:t.muted} opacity={.2+.8*k}/>
          })}
        </g>
      })}
      <path d={'M14 201H746'} stroke={t.accent} strokeDasharray="3 10" strokeDashoffset={-f*2} strokeWidth="2"/>
      <circle cx={14+((f*7)%732)} cy={201} r="6" fill={t.ink}/>
    </svg>
    <div style={{...at(322),...arrive(f,10,18),...mono,fontSize:fit(text,52),fontWeight:800,textAlign:'center',textShadow:'0 2px 16px '+t.base}}>{text}</div>
  </div>
}
export function Signal({mode,readout,nodes}:NodeFlowProps){
  const {t,f,d}=useBeat();
  if(mode==='trace'&&/^[\d_? ]{3,8}$/.test(readout))return <Slots text={readout}/>;
  if(mode==='ablate'||mode==='restore')return <Layers text={readout} restore={mode==='restore'}/>;
  const focus=mode==='single',count=nodes.length;
  return <>
    <div style={{...at(132,focus?195:-10,focus?600:780),height:focus?437:392,
      transform:'scale('+(1+.04*ease(f,20,d*.6))+')'}}><NeuralField mode={mode} phase={count*14}/></div>
    <div style={{...at(focus?252:456,focus?4:0,focus?313:760),...arrive(f,Math.round(d*.36),26),...mono,
      fontSize:fit(readout,focus?133:89,focus?306:728),fontWeight:800,letterSpacing:-3,
      textAlign:focus?'left':'center',color:t.ink,textShadow:'0 3px 16px '+t.base+',0 0 36px '+t.base}}>{readout}</div>
  </>
}
