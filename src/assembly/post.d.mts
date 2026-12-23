import type {evaluateCompatibility} from './compatibility.mjs';
export const cables:string[];
export function diagnose(connections:Record<string,string>, compatibility:ReturnType<typeof evaluateCompatibility>):{status:'fail'|'unknown'|'pass';faults:{id:string;message:string}[]};
