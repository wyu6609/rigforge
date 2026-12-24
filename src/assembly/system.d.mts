export const installStages:string[];
export const defaultBios:Readonly<{bootOrder:string[];secureBoot:boolean;detected:boolean}>;
export function updateBootOrder(order:string[],device:string):string[];
export function nextInstallStage(stage:number):number;
export function resetInstall():number;
export function estimateThermals(input?:{cpuLoad?:number;gpuLoad?:number;fan?:number;ambient?:number;cooling?:string}):{cpu:number;gpu:number;cpuStatus:string;gpuStatus:string;label:string};
