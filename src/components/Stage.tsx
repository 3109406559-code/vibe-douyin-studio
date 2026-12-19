import React,{useLayoutEffect,useRef,useState} from 'react';
import {AbsoluteFill,cancelRender,continueRender,delayRender,staticFile,useCurrentFrame} from 'remotion';
import {ZONES} from '../design-system/themes';
import {ease,shake} from '../design-system/physics';
import {useTheme} from './context';
import type {Beat} from '../schema';
type Content={children:React.ReactNode};

export function FontGate({children}:Content){
  const [handle]=useState(()=>delayRender('Load local Lab typefaces'));
  const [ready,setReady]=useState(false);
  useLayoutEffect(()=>{
    let active=true;
    Promise.all(['300 42px LabSans','500 42px LabSans','900 42px LabSans','700 42px LabSerif','600 42px LabMono']
      .map(async spec=>{if(!(await document.fonts.load(spec)).length)throw Error('Missing font '+spec)}))
      .then(()=>{if(active)setReady(true)}).catch(cancelRender);
    return ()=>{active=false};
  },[]);
  useLayoutEffect(()=>{if(ready)continueRender(handle)},[ready,handle]);
  return <><style>{[['LabSans','NotoSansSC','100 900'],['LabSerif','NotoSerifSC','200 900'],['LabMono','JetBrainsMono','100 800']]
    .map(([name,file,w])=>'@font-face{font-family:'+name+';src:url("'+staticFile('fonts/'+file+'.ttf')+'") format("truetype");font-weight:'+w+';font-display:block}').join('')+
    '*{box-sizing:border-box;font-synthesis:none} svg{display:block}'}</style>{ready?children:null}</>
}
export const SafeZoneWrapper=({children,debug=false}:Content&{debug?:boolean})=><AbsoluteFill>
  <div data-zone="stage" style={{position:'absolute',left:64,top:240,width:856,height:1080,overflow:'hidden'}}>{children}</div>
  {debug&&<svg width="1080" height="1920" style={{position:'absolute',inset:0,zIndex:200,pointerEvents:'none'}}>
    {[...ZONES.bans,ZONES.stage,ZONES.caption].map(([x,y,w,h],i)=><rect key={i} x={x} y={y} width={w} height={h} fill={i<3?'#FF212122':'none'} stroke="#ff3737" strokeWidth={3}/>)}
  </svg>}
</AbsoluteFill>;

export function CameraRig({children,pushIn=1.035,panTo=[0,0],impactShake=-100}:Content&NonNullable<Beat['camera']>){
  const f=useCurrentFrame(), k=f<=90?ease(f,0,90):.86+.14*Math.cos((f-90)/42);
  const x=panTo[0]*k+Math.sin(f/38)*3+shake(f,impactShake);
  const y=panTo[1]*k+Math.sin(f/31)*2.5+shake(f,impactShake)*.45;
  return <AbsoluteFill style={{transform:'translate('+x+'px,'+y+'px) scale('+(1+(pushIn-1)*k)+')'}}>{children}</AbsoluteFill>
}
export function DepthLayer({children,retireAt,duration=12}:Content&{retireAt:number;duration?:number}){
  const p=ease(useCurrentFrame(),retireAt,duration);
  return <AbsoluteFill style={{opacity:1-.78*p,transform:'scale('+(1-.08*p)+')',filter:p?'blur('+4*p+'px)':'none'}}>{children}</AbsoluteFill>
}

// Inspect actual text after fonts and camera transforms, before CSS clipping.
// Four edges are tested against the same physical coordinates as the debug overlay.
export function FrameAudit(){
  const f=useCurrentFrame(), ref=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const root=ref.current!.parentElement!, base=root.getBoundingClientRect(), zoom=base.width/1080;
    let count=0;
    const errors:string[]=[];
    for(const zone of root.querySelectorAll<HTMLElement>('[data-zone]')){
      const id=zone.dataset.zone as 'stage'|'caption';
      const [x,y,w,h]=ZONES[id];
      const walker=document.createTreeWalker(zone,NodeFilter.SHOW_TEXT);
      while(walker.nextNode()){
        const n=walker.currentNode;
        if(!n.textContent?.trim()||n.parentElement?.closest('style, [data-decoration]'))continue;
        const range=new Range();range.selectNodeContents(n);
        for(const rect of range.getClientRects()){
          if(!rect.width||!rect.height)continue;
          count++;
          const box=[rect.left-base.left,rect.top-base.top,rect.right-base.left,rect.bottom-base.top].map(v=>Math.round(v/zoom));
          if(box[0]<x-1||box[1]<y-1||box[2]>x+w+1||box[3]>y+h+1)
            errors.push(id+' '+n.textContent.slice(0,35)+' '+box.join(','));
        }
      }
      for(const el of zone.querySelectorAll<HTMLElement>('[data-fit]'))
        if(el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2)
          errors.push('box '+el.textContent?.slice(0,30));
    }
    console.log('LAB_QA '+JSON.stringify({f,count,errors}));
  },[f]);
  return <div ref={ref}/>;
}
export function Background(){
  const t=useTheme(),f=useCurrentFrame();
  const [tile]=useState(()=>{
    if(typeof document==='undefined')return '';
    const c=document.createElement('canvas'); c.width=c.height=200;
    const ctx=c.getContext('2d')!,pixels=ctx.createImageData(200,200);
    let seed=78902;
    for(let i=0;i<pixels.data.length;i+=4){
      seed=seed*16807%2147483647;
      const color=seed%256;
      pixels.data.set([color,color,color,255],i);
    }
    ctx.putImageData(pixels,0,0);return c.toDataURL();
  });
  const grid=t.dark?'#d9f1ff0a':'#45321e0a';
  const pos=t.dark?f*.16:0;
  return <AbsoluteFill style={{background:t.dark?'radial-gradient(ellipse at 45% 41%,#12202866,transparent 57%),radial-gradient(ellipse,#0B0D11 35%,#06070a)':t.base}}>
    <AbsoluteFill style={{backgroundImage:'linear-gradient('+grid+' 1px,transparent 1px),linear-gradient(90deg,'+grid+' 1px,transparent 1px)',backgroundSize:'72px 72px',backgroundPosition:pos+'px '+pos*.52+'px'}}/>
    <AbsoluteFill style={{backgroundImage:'url('+tile+')',backgroundPosition:'0 0',opacity:t.dark?.02:.051,mixBlendMode:t.dark?'normal':'multiply'}}/>
    <svg width={1080} height={1920} style={{position:'absolute'}} opacity={t.dark?.24:.28}>
      {[64,920,1016].map(x=>[122,203,1490,1610,1790].map(y=><path key={x+'-'+y} d={'M'+(x-8)+' '+y+'h16m-8 -8v16'} stroke={t.muted} strokeWidth="2"/>))}
      {!t.dark&&<path d="M36 0V1920 M43 0V1920" stroke={t.accent} strokeWidth="1.6"/>}
      {Array.from({length:66},(_,i)=><path key={i} d={'M1008 '+(210+22*i)+'h'+(i%5?8:22)} stroke={t.muted} strokeWidth={1.5}/>)}
    </svg>
  </AbsoluteFill>
}
