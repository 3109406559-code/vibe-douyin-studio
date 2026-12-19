import React from 'react';
import type {Beat} from '../schema';
import {KineticHook} from './KineticHook';
import {ClippingZoom} from './ClippingZoom';
import {SplitVersus} from './SplitVersus';
import {NodeFlow} from './NodeFlow';
import {MetricRace} from './MetricRace';
import {CodeDiffSurgery} from './CodeDiffSurgery';
export function Visual(b:Beat){
  switch(b.type){
    case 'KineticHook':return <KineticHook {...b}/>;
    case 'ClippingZoom':return <ClippingZoom {...b}/>;
    case 'SplitVersus':return <SplitVersus {...b}/>;
    case 'NodeFlow':return <NodeFlow {...b}/>;
    case 'MetricRace':return <MetricRace {...b}/>;
    case 'CodeDiffSurgery':return <CodeDiffSurgery {...b}/>;
  }
}
