export type AssemblyState = {count:number;phase:'idle'|'installing'|'removing'|'resetting';revision:number};
export type AssemblyEvent = {type:'next'|'back'|'reset'}|{type:'settled';revision:number};
export const initialAssembly: Readonly<AssemblyState>;
export function transition(state:AssemblyState,event:AssemblyEvent):AssemblyState;
