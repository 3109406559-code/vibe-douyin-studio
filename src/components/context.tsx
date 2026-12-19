import React,{createContext,useContext} from 'react';
import {useCurrentFrame} from 'remotion';
import {palette,fonts} from '../design-system/themes';
import {arrive,ease} from '../design-system/physics';
export const ThemeContext=createContext(palette('editorialPaper','Anthropic'));
export const useTheme=()=>useContext(ThemeContext);
export const Duration=createContext(120);
export const useBeat=()=>({t:useTheme(),f:useCurrentFrame(),d:useContext(Duration)});
export const mono={fontFamily:fonts.mono,fontVariantNumeric:'tabular-nums',fontWeight:600} as const;
export const at=(top:number,left=0,width=760):React.CSSProperties=>({position:'absolute',top,left,width});
export function fit(s:string,size:number,width=750){
  const units=Array.from(s).reduce((n,c)=>n+(/[\x00-\x7f]/.test(c)?.64:1),0);
  return Math.min(size,Math.floor(width/Math.max(1,units)));
}
export function Title({children}:{children:string}){
  const {t,f,d}=useBeat();
  return <div style={{...at(55),...arrive(f,0,22),opacity:ease(f,1,7)*(1-ease(f,d-10,7)),fontSize:fit(children,76),fontWeight:850,lineHeight:1.26,
    letterSpacing:-2,fontFamily:t.dark?fonts.sans:fonts.serif}}>{children}</div>
}
export function Note({children,top=805,delay=10}:{children:string;top?:number;delay?:number}){
  const {t,f}=useBeat();
  return <div style={{...at(top),...arrive(f,delay,20),fontSize:fit(children,38),fontWeight:600,
    lineHeight:1.35,color:t.dark?t.ink:t.muted,whiteSpace:'nowrap'}}>{children}</div>
}
export const panel=(dark:boolean):React.CSSProperties=>dark?{
  background:'linear-gradient(118deg,#19222ef2,#10141bdd) padding-box,linear-gradient(118deg,#ffffff59,#ffffff08 55%,#ffffff24) border-box',
  border:'1px solid transparent',borderRadius:22,backdropFilter:'blur(12px)',boxShadow:'0 20px 46px #0003'
}:{background:'#FFFDF6',border:'1px solid #24190724',boxShadow:'1px 3px 4px #19120b14, 4px 18px 30px #2919021a'};
