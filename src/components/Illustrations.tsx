import React,{useLayoutEffect,useRef} from 'react';
import {ease,enter,SPRING_HEAVY} from '../design-system/physics';
import {useBeat} from './context';
import type {Props} from '../schema';

type Mode=Props<'NodeFlow'>['mode'];
// A rotating Fibonacci lattice. Each connection is projected from the same 3D coordinates as its endpoints.
export function NeuralField({mode,phase=0}:{mode:Mode;phase?:number}){
  const {f,t,d}=useBeat(),canvas=useRef<HTMLCanvasElement>(null);
  useLayoutEffect(()=>{
    const c=canvas.current!.getContext('2d')!;
    c.clearRect(0,0,820,500);
    const time=f+phase,spin=time*.009;
    const single=mode==='single',cloud=mode==='cloud',off=mode==='ablate';
    const count=cloud?380:230, p=ease(f,3,Math.min(d*.67,98)), turn=enter(f,0,SPRING_HEAVY);
    const points=Array.from({length:count},(_,i)=>{
      const y=1-(2*i+1)/count,h=Math.sqrt(1-y*y),angle=2.39996323*i+spin;
      const x=Math.cos(angle)*h, z=Math.sin(angle)*h;
      const tilt=.35+.28*Math.sin(time*.011), a=x*Math.cos(tilt)+y*Math.sin(tilt), b=y*Math.cos(tilt)-x*Math.sin(tilt);
      const k=1/(1-z*.235),r=(.83+.17*turn)*(1+.03*Math.sin(time*.054+i*.27));
      const bright=single?i===37:off?i%13===0||p<.3:mode==='restore'?i/count<p:cloud?Math.sin(i*148.5)>.85-p:Math.sin(i*5.8+time*.064)>.56;
      return {x:410+a*k*r*(cloud?330:275),y:247+b*k*r*189,z,bright};
    });
    c.lineWidth=1.25;
    for(let i=0;i<count;i++){
      const a=points[i];
      for(const gap of [13,21,34]){
        const b=points[i+gap]; if(!b||Math.abs(a.z-b.z)>.42) continue;
        const pulse=(1+Math.sin(i*1.5+time*.065))*.5;
        c.strokeStyle=a.bright&&b.bright?t.accent:t.muted;
        c.globalAlpha=(.12+.13*a.z)*(.65+pulse)*(single?.6:1);
        c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke();
      }
    }
    function dot(x:number,y:number,r:number,active:boolean,z:number){
      c.globalAlpha=active?.94:.24+.16*z;
      if(active){
        const glow=c.createRadialGradient(x,y,0,x,y,r*5);
        glow.addColorStop(0,t.accent+'91');glow.addColorStop(1,t.accent+'00');c.fillStyle=glow;
        c.fillRect(x-r*5,y-r*5,r*10,r*10);
      }
      c.fillStyle=active?t.accent:t.muted;
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
    }
    points.forEach((a,i)=>{
      const r=(a.bright?4.1:2.75)+a.z*1.32+Math.sin(i+time*.06)*.55;
      dot(a.x,a.y,single&&a.bright?12:r,a.bright,a.z);
    });
    if(single){
      const a=points[37];
      c.strokeStyle=t.accent;c.lineWidth=2;
      for(const radius of [26,42,62]){
        c.globalAlpha=.65*(1-radius/80);c.beginPath();c.arc(a.x,a.y,radius+6*Math.cos(time*.09),0,Math.PI*2);c.stroke();
      }
      c.globalAlpha=.7;c.beginPath();c.moveTo(a.x+22,a.y);c.lineTo(a.x+102,a.y);c.lineTo(a.x+140,a.y+38);c.stroke();
    }
    c.globalAlpha=1;
  },[f,t,d,mode,phase]);
  return <canvas width={820} height={500} ref={canvas} style={{width:'100%',height:'100%',display:'block'}}/>
}

// Inked stack of spec sheets and registration marks. The sweep and tick are frame driven.
export function ProofStack({resolve}:{resolve:boolean}){
  const {f,t}=useBeat(),tick=ease(f,10,16);
  return <svg width="100%" height="100%" viewBox="0 0 760 402">
    <defs><pattern id="screenDots" width={9} height={9} patternUnits="userSpaceOnUse"><circle cx={3} cy={3} r={1.7} fill={t.ink}/></pattern></defs>
    <g transform={'translate(368 200) rotate('+(-9+Math.sin(f*.036)*3)+')'}>
      <ellipse rx="303" ry="124" fill="none" stroke={t.accent} strokeWidth="2.5" strokeDasharray="9 7" strokeDashoffset={-f*2} transform="rotate(-13)"/>
      <rect x="-148" y="-134" width="378" height="317" fill="url(#screenDots)" transform="rotate(10)"/>
      {[2,1,0].map(i=><g key={i} transform={'translate('+(i*25-35)+' '+(i*8+24*(1-enter(f,2*i)))+') rotate('+i*5+')'}>
        <path d="M-172 -161H113L180 -94V150H-172Z" fill={i===2?t.accent:'#FFFEF6'} stroke={t.ink} strokeWidth={4}/>
        <path d="M113 -161V-94H180" fill={t.marker} stroke={t.ink} strokeWidth={4}/>
      </g>)}
      <path d="M-161 -107H24M-161 -78H-25" stroke={t.ink} strokeWidth="10"/>
      {Array.from({length:6},(_,i)=><path key={i} d={'M-161 '+(-27+i*24)+'h'+[248,185,218,242,156,190][i]} stroke={t.ink} strokeWidth={i===2?8:5} opacity=".65"/>)}
      <path d="M-164 24L67 20" stroke={t.marker} strokeWidth={26} opacity=".8" pathLength={1} strokeDasharray={1} strokeDashoffset={1-ease(f,1,18)}/>
      <g transform={'translate(132 72) rotate(16) scale('+(1.27-.27*enter(f,8))+')'} opacity={tick}>
        <circle r="95" fill={t.accent} stroke={t.ink} strokeWidth="4"/>
        <circle r="81" stroke="#fff8" fill="none" strokeWidth="2" strokeDasharray="3 6"/>
        <path d={resolve?'M-43 1l29 32 59 -70':'M-33 -32L33 32M-33 32L33 -32'} stroke="#fffaf2" strokeWidth="19" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1-tick}/>
      </g>
    </g>
    <path d="M100 119l-37 -18m48 -8l-14 -44m503 268l39 15m-55 5l15 36" stroke={t.ink} strokeWidth="6" fill="none"/>
  </svg>
}
