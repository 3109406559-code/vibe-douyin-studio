import React from 'react';
import {AbsoluteFill,Html5Audio,Sequence,staticFile,useCurrentFrame} from 'remotion';
import {Background,CameraRig,DepthLayer,FontGate,FrameAudit,SafeZoneWrapper} from './components/Stage';
import {Duration,fit,mono,ThemeContext,useTheme} from './components/context';
import {KineticSubtitle} from './components/KineticSubtitle';
import {Visual} from './archetypes';
import {crossing} from './archetypes/events';
import {ease} from './design-system/physics';
import {fonts,palette} from './design-system/themes';
import type {FilmProps,Beat} from './schema';

function BeatStage({beat,d,first}:{beat:Beat;d:number;first:boolean}){
  const t=useTheme(),f=useCurrentFrame(),p=first?1:ease(f,0,10);
  const shake=beat.type==='KineticHook'?7:beat.type==='MetricRace'?crossing(beat,d):undefined;
  return <Duration.Provider value={d}>
    <AbsoluteFill style={{opacity:p*(1-ease(f,d,9)),transform:'translateY('+(1-p)*25+'px)'}}>
      <DepthLayer retireAt={d-10} duration={10}>
        <CameraRig impactShake={shake===-1?undefined:shake} {...beat.camera}>
          <div style={{position:'absolute',left:48,top:97,width:760,height:866}}>
            <div style={{...mono,opacity:1-ease(f,d-11,7),fontSize:29,letterSpacing:2,display:'flex',alignItems:'center',gap:12,color:t.dark?t.accent:t.muted}}>
              <span style={{width:30,height:4,background:t.accent}}/>{beat.label}
            </div>
            <Visual {...beat}/>
          </div>
        </CameraRig>
      </DepthLayer>
    </AbsoluteFill>
  </Duration.Provider>
}
function Masthead({story,timing,frames}:FilmProps){
  const t=useTheme(),f=useCurrentFrame(),i=timing.beats.findLastIndex(b=>b<=f);
  const row:React.CSSProperties={display:'flex',position:'absolute',alignItems:'center',left:12,right:12,...mono};
  return <>
    <div style={{...row,top:9,gap:15,fontSize:33}}>
      <svg width="48" height="47" viewBox="0 0 48 47">
        {[0,1,2].map(j=><path key={j} d={'M'+(2+j*14)+' 40l12 -34'} stroke={j===2?t.accent:t.ink} strokeWidth={8}/>)}
      </svg>
      <span style={{fontWeight:800,letterSpacing:-1}}>AI LAB</span><span style={{fontSize:27,fontWeight:650}}>前沿解读</span>
      <div style={{marginLeft:'auto',fontSize:25,color:t.muted}}>{story.series}　{story.issue}</div>
    </div>
    <div style={{position:'absolute',left:12,right:12,top:76,height:2,background:t.line}}/>
    <div style={{position:'absolute',top:993,left:12,right:12,display:'flex',gap:9}}>{timing.beats.map((b,j)=>
      <div key={j} style={{height:5,flex:1,background:t.line}}><div style={{height:5,background:t.accent,
        width:Math.min(100,Math.max(0,(f-b)*100/((timing.beats[j+1]??frames)-b)))+'%'}}/></div>)}</div>
    <div style={{...row,top:1016,fontSize:fit(story.source,24,588),color:t.muted,justifyContent:'space-between'}}>
      <span>{story.source}</span><span style={{fontSize:26,color:t.ink}}>{String(i+1).padStart(2,'0')} / {String(story.beats.length).padStart(2,'0')}</span>
    </div>
  </>
}
export function Film(props:FilmProps){
  const {story,timing,frames,audit,debug,voice}=props;
  const t=palette(story.theme,story.brand);
  return <ThemeContext.Provider value={t}><FontGate>
    <AbsoluteFill style={{fontFamily:fonts.sans,background:t.base,color:t.ink}}>
      <Background/>
      <SafeZoneWrapper debug={debug}>
        {story.beats.map((b,i)=>{
          const from=timing.beats[i],d=(timing.beats[i+1]??frames)-from;
          return <Sequence key={i} from={from} durationInFrames={d+16} name={b.label}>
            <BeatStage beat={b} d={d} first={i===0}/>
          </Sequence>
        })}
        <Masthead {...props}/>
      </SafeZoneWrapper>
      <KineticSubtitle timing={timing}/>
      {audit&&<FrameAudit/>}
      {voice&&<Html5Audio src={staticFile(voice)}/>}
    </AbsoluteFill>
  </FontGate></ThemeContext.Provider>
}
