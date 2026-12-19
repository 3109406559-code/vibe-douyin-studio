import {spring} from 'remotion';
export const SPRING_SNAPPY=Object.freeze({mass:0.8,stiffness:210,damping:15});
export const SPRING_HEAVY=Object.freeze({mass:1.2,stiffness:110,damping:22});
export const SPRING_BOUNCY=Object.freeze({mass:0.6,stiffness:260,damping:12});
export const clamp=(v:number)=>Math.max(0,Math.min(1,v));
export const ease=(f:number,at=0,d=12)=>{const x=clamp((f-at)/d);return x*x*(3-2*x)};
export const enter=(f:number,at=0,config:Readonly<{mass:number;stiffness:number;damping:number}>=SPRING_SNAPPY)=>
  spring({fps:30,frame:Math.max(0,f-at),config});
export const arrive=(f:number,at=0,dy=40)=>({opacity:ease(f,at,7),transform:'translateY('+dy*(1-enter(f,at))+'px)'});
export const shake=(f:number,at:number)=> f<at?0:Math.sin((f-at)*2.3)*Math.exp(-(f-at)/3.6)*10;
