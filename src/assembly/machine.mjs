import {steps} from './sequence.mjs';

export const initialAssembly = Object.freeze({count:0, phase:'idle', revision:0});
export function transition(state,event){
  if(event.type==='settled'){
    return state.phase!=='idle' && event.revision===state.revision
      ? {...state,phase:'idle'} : state;
  }
  if(event.type==='reset'){
    if(state.count===0) return state;
    return {count:0,phase:'resetting',revision:state.revision+1};
  }
  if(state.phase!=='idle') return state;
  if(event.type==='next' && state.count<steps.length)
    return {count:state.count+1,phase:'installing',revision:state.revision+1};
  if(event.type==='back' && state.count>0)
    return {count:state.count-1,phase:'removing',revision:state.revision+1};
  return state;
}
