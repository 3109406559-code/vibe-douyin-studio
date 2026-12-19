import React from 'react';
import {Composition,registerRoot} from 'remotion';
import {Film} from './Film';
import type {FilmProps} from './schema';
const preview:FilmProps={voice:'',frames:120,timing:{fps:30,beats:[0],chars:[],words:[],captions:[]},
  story:{theme:'linearDark',brand:'Anthropic',issue:'00',series:'前沿解读',source:'AI LAB',links:[],
  beats:[{type:'KineticHook',label:'预览',lead:'一个问题',keyword:'如何验证？',note:'AI Lab 前沿解读'}]}};
const Root=()=> <Composition id="Lab" component={Film} fps={30} width={1080} height={1920} durationInFrames={900} defaultProps={preview}
  calculateMetadata={({props})=>({durationInFrames:(props as FilmProps).frames})}/>;
registerRoot(Root);
