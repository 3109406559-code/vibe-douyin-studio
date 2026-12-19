import React from 'react';
import {at,fit,mono,Note,panel,Title,useBeat} from '../components/context';
import {Signal} from '../components/Signals';
import {arrive,ease,enter} from '../design-system/physics';
import type {Props} from '../schema';
import {nodeAt} from './events';
export type NodeFlowProps=Props<'NodeFlow'>;
export function NodeFlow(props:NodeFlowProps){
  const {title,nodes,note}=props;
  const {f,t,d}=useBeat(),n=nodes.length,cell=760/n;
  const start=(i:number)=>nodeAt(i,n,d);
  const pos=nodes.reduce((a,_,i)=>i?a+ease(f,start(i),14):a,0);
  const active=Math.round(pos), shift=((n-1)/2-pos)*6;

  return <><Title>{title}</Title>
    <div style={{...at(0),height:600,transform:'translateX('+shift+'px)'}}><Signal {...props}/></div>
    <div style={{...at(612),height:149,...panel(t.dark)}}>
      <svg width="760" height="75" style={{position:'absolute',top:2}}>
        {nodes.slice(1).map((_,i)=>{
          const x=(i+.5)*cell;
          return <g key={i}>
            <path d={'M'+x+' 50h'+cell} stroke={t.line} strokeWidth="3"/>
            <path d={'M'+x+' 50h'+cell} stroke={t.accent} strokeWidth="4" opacity={ease(f,start(i),9)} strokeDasharray={'27 '+(cell-27)}
              strokeDashoffset={-(f-start(i))*5} style={{filter:'drop-shadow(0 0 5px '+t.accent+')'}}/>
          </g>})}
        {nodes.map((_,i)=><g key={i} transform={'translate('+((i+.5)*cell)+' 50) scale('+enter(f,start(i))+')'}>
          <circle r={active===i?20:13} fill={t.panel} stroke={t.accent} strokeWidth={2}/>
          <circle r={active===i?11:6} fill={t.accent}/>
        </g>)}
      </svg>
      {nodes.map((name,i)=><div key={i} style={{...at(83,i*cell,cell),...arrive(f,start(i),12),textAlign:'center',
        fontSize:fit(name,32,cell-10),fontWeight:active===i?800:550,color:active===i?t.ink:t.muted}}>{name}</div>)}
    </div>
    <Note delay={Math.floor(d*.46)}>{note}</Note>
  </>
}
