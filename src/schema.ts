import {z} from 'zod';
const str=(n:number)=>z.string().trim().min(1).max(n).regex(/^[^\r\n]+$/);
const common={label:str(18),camera:z.object({pushIn:z.number().min(1).max(1.05).optional(),
  panTo:z.tuple([z.number().min(-12).max(12),z.number().min(-12).max(12)]).optional(),
  impactShake:z.number().int().min(0).optional()}).strict().optional()};
const title=str(14);
const hook=z.object({...common,type:z.literal('KineticHook'),lead:str(7),keyword:str(7),note:str(28)}).strict()
 .refine(b=>Array.from(b.lead+b.keyword).length<=12,'Hook exceeds 12 characters');
const clip=z.object({...common,type:z.literal('ClippingZoom'),source:str(38),headline:str(34),
  quote:str(145),mark:str(55),verdict:title}).strict().refine(b=>b.quote.includes(b.mark),'Missing marked excerpt');
const split=z.object({...common,type:z.literal('SplitVersus'),title,old:str(20),next:str(20),
  oldLabel:str(10),newLabel:str(10)}).strict();
const race=z.object({...common,type:z.literal('MetricRace'),title,unit:str(5),rows:z.array(z.object({name:str(10),
  value:z.number().int().min(0).max(99999)}).strict()).min(1).max(4),
  max:z.number().int().positive(),threshold:z.number().int().nonnegative(),note:str(30)}).strict()
  .refine(b=>b.threshold<=b.max && b.rows.every(r=>r.value<=b.max),'Scale out of range');
const flow=z.object({...common,type:z.literal('NodeFlow'),title,nodes:z.array(str(8)).min(3).max(5),
  mode:z.enum(['trace','ablate','restore','single','cloud']).default('trace'),readout:str(15),note:str(30)}).strict();
const code=z.object({...common,type:z.literal('CodeDiffSurgery'),title,file:str(26),
  lines:z.array(z.object({op:z.enum(['+','-',' ']),code:str(32)}).strict()).min(1).max(6),
  focus:z.number().int().nonnegative(),note:str(26)}).strict().refine(b=>b.focus<b.lines.length,'Invalid line index');
export const BeatSchema=z.discriminatedUnion('type',[hook,clip,split,race,flow,code]);
export const StorySchema=z.object({theme:z.enum(['editorialPaper','linearDark']),brand:z.enum(['Anthropic','OpenAI','DeepMind']),
  issue:str(12),series:str(12),source:str(38),links:z.array(z.url()).min(1),beats:z.array(BeatSchema).min(1).max(48)}).strict();
export type Story=z.infer<typeof StorySchema>;
export type Beat=Story['beats'][number];
export type Props<K extends Beat['type']>=Extract<Beat,{type:K}>;
export type Word={text:string;startMs:number;endMs:number;startFrame:number;endFrame:number};
export type Timing={fps:30;beats:number[];words:Word[];chars:(Word&{word:number;estimated:boolean})[];
  captions:{beat:number;start:number;count:number;suffix:string;startFrame:number;endFrame:number}[]};
export type FilmProps={story:Story;timing:Timing;frames:number;voice:string;debug?:boolean;audit?:boolean};
