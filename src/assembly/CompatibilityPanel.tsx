import type {Dispatch,SetStateAction} from 'react';
import {referenceBuild,evaluateCompatibility,type Build} from './compatibility.mjs';
export function Compatibility({b,set}:{b:Build;set:Dispatch<SetStateAction<Build>>}){

 const result=evaluateCompatibility(b);
 const update=<K extends keyof Build>(key:K,value:Build[K])=>set(prev=>({...prev,[key]:value}));
 return <section className="compatibility" aria-label="Hardware compatibility">
 <h2>Hardware compatibility</h2>
 <p>Reference build checks and hypothetical specifications. Changes here do not change the 3D models or assembly sequence.</p>
 <div className="compat-fields">
 <label>CPU socket<select value={b.cpuSocket} onChange={e=>update('cpuSocket',e.target.value)}><option>LGA1700</option><option>AM5</option><option>LGA1851</option></select></label>
 <label>Memory generation<select value={b.memory} onChange={e=>update('memory',e.target.value)}><option>DDR4</option><option>DDR5</option></select></label>
 {([['modules','DIMM count'],['caseCoolerLimit','Case cooler limit (mm)'],['gpuLength','GPU length (mm)'],['caseGpuLimit','Case GPU limit (mm)'],['psuWatts','PSU capacity (W)']] as const).map(([key,label])=><label key={key}>{label}<input type="number" min="1" value={b[key]??''} placeholder="Unknown" onChange={e=>{const n=e.target.valueAsNumber;if(key==='modules')update(key,Number.isFinite(n)?n:0);else update(key,Number.isFinite(n)?n:null);}}/></label>)}
 <label>GPU power connection<select value={b.gpuPowerAvailable===null?'unknown':String(b.gpuPowerAvailable)} onChange={e=>update('gpuPowerAvailable',e.target.value==='unknown'?null:e.target.value==='true')}><option value="unknown">Unknown</option><option value="true">Available</option><option value="false">Unavailable</option></select></label>
 </div>
 <p aria-live="polite"><strong>{result.status==='fail'?'Compatibility conflict':result.status==='unknown'?'Compatibility incomplete':'All listed checks passed'}</strong></p>
 <ul>{result.results.map(r=><li key={r.id}><strong>{r.status==='pass'?'Pass':r.status==='fail'?'Conflict':'Unknown'}:</strong> {r.message}</li>)}</ul>
 <p>Reference board: LGA1700, DDR4, four slots. Cooler estimate: 168 mm + 12 mm fan raise. RTX 5080 reference PSU recommendation: 850 W. Actual GPU, PSU and case specifications are unknown. Passing checks do not certify physical fit, BIOS support, memory speed, cable ratings or electrical safety.</p>
 <button onClick={()=>set({...referenceBuild})}>Restore reference inputs</button>
 </section>;
}
