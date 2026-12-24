export const installStages=['Language and region','Virtual drive selection','Install simulation','Initial setup','Complete'];
export const defaultBios=Object.freeze({bootOrder:['Virtual installer','SSD'],secureBoot:true,detected:true});
export function updateBootOrder(order,device){return [device,...order.filter(x=>x!==device)];}
export function nextInstallStage(stage){return Math.min(installStages.length-1,Math.max(-1,stage)+1);}
export function resetInstall(){return -1;}
export function estimateThermals({cpuLoad=0,gpuLoad=0,fan=50,ambient=22,cooling='standard'}={}){
 const clamp=(v,min,max)=>Number.isFinite(v)?Math.min(max,Math.max(min,v)):min;
 const c=clamp(cpuLoad,0,100)/100,g=clamp(gpuLoad,0,100)/100,f=clamp(fan,0,100)/100,a=clamp(ambient,10,40);
 const factor=cooling==='enhanced'?0.78:1;
 const cpu=Math.round(a+(18+62*c)*factor*(1-.38*f));
 const gpu=Math.round(a+(14+68*g)*(1-.34*f));
 const status=t=>t>=90?'High estimate':t>=80?'Elevated estimate':'Within simulated range';
 return {cpu,gpu,cpuStatus:status(cpu),gpuStatus:status(gpu),label:'Simulated estimate only'};
}
