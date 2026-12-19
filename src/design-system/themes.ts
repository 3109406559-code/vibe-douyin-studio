export const brands = {Anthropic:'#D97757',OpenAI:'#10A37F',DeepMind:'#2563EB'} as const;
export const themes = {
  editorialPaper: {base:'#F4F1EA',ink:'#141413',muted:'#57534E',marker:'#FDE047',accent:'#D97757',panel:'#FFFDF6',line:'#14141333',dark:false},
  linearDark: {base:'#0B0D11',ink:'#F8FAFC',muted:'#94A3B8',marker:'#65E2CB',accent:'#65E2CB',panel:'#161E28CC',line:'#DBEDFF2B',dark:true}
};
export const fonts={sans:'LabSans',serif:'LabSerif',mono:'LabMono, LabSans'};
export function palette(name:keyof typeof themes,brand:keyof typeof brands){
  const t=themes[name];
  return {...t,accent:t.dark?t.accent:brands[brand]};
}
export const ZONES = {stage:[64,240,856,1080],caption:[64,1340,856,100],
  bans:[[0,0,1080,220],[0,1480,1080,440],[920,780,160,770]]} as const;
