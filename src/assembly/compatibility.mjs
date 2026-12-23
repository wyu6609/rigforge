export const referenceBuild=Object.freeze({
 cpuSocket:'LGA1700',boardSocket:'LGA1700',memory:'DDR4',boardMemory:'DDR4',
 modules:2,slots:4,coolerHeight:180,caseCoolerLimit:null,gpuLength:null,caseGpuLimit:null,
 psuWatts:null,recommendedWatts:850,gpuPowerAvailable:null
});
export function evaluateCompatibility(b){
 const results=[];
 const add=(id,status,message)=>results.push({id,status,message});
 const match=(id,a,c,label)=>add(id,!a||!c?'unknown':a===c?'pass':'fail',!a||!c?label+' not specified.':a===c?label+' matches ('+a+').':label+' mismatch: '+a+' vs '+c+'.');
 const limit=(id,a,c,label)=>{const valid=v=>typeof v==='number'&&Number.isFinite(v)&&v>0;
 if(!valid(a)||!valid(c))add(id,'unknown',label+' cannot be verified without both specifications.');
 else add(id,a<=c?'pass':'fail',label+': '+a+' required, '+c+' available.');
 };
 match('socket',b.cpuSocket,b.boardSocket,'CPU socket');
 match('memory',b.memory,b.boardMemory,'Memory generation');
 limit('slots',Number.isInteger(b.modules)?b.modules:null,Number.isInteger(b.slots)?b.slots:null,'DIMM slots');
 limit('cooler',b.coolerHeight,b.caseCoolerLimit,'Cooler height (mm)');
 limit('gpu',b.gpuLength,b.caseGpuLimit,'GPU length (mm)');
 limit('power',b.recommendedWatts,b.psuWatts,'Recommended PSU capacity (W)');
 add('connector',b.gpuPowerAvailable===true?'pass':b.gpuPowerAvailable===false?'fail':'unknown',b.gpuPowerAvailable===true?'Required GPU power connection reported available.':b.gpuPowerAvailable===false?'Required GPU power connection unavailable.':'GPU power connector availability unknown.');
 return {status:results.some(r=>r.status==='fail')?'fail':results.some(r=>r.status==='unknown')?'unknown':'pass',results};
}
