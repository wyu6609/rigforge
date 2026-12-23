export type Build={cpuSocket:string;boardSocket:string;memory:string;boardMemory:string;modules:number;slots:number;coolerHeight:number|null;caseCoolerLimit:number|null;gpuLength:number|null;caseGpuLimit:number|null;psuWatts:number|null;recommendedWatts:number;gpuPowerAvailable:boolean|null};
export type Status='pass'|'fail'|'unknown';
export const referenceBuild:Readonly<Build>;
export function evaluateCompatibility(b:Build):{status:Status;results:{id:string;status:Status;message:string}[]};
