import {useState} from 'react';
import {cables,diagnose} from './post.mjs';
import {evaluateCompatibility,type Build} from './compatibility.mjs';
export function PostPanel({build}:{build:Build}){
 const [connections,set]=useState<Record<string,string>>({});
 const [run,setRun]=useState(false);
 const result=diagnose(connections,evaluateCompatibility(build));
 return <section aria-label="Simulated POST diagnostics">
 <h3>Interactive cable connections</h3><p>Select the matching destination for each cable. This is a conceptual simulation, not electrical or firmware validation.</p>
 <div className="compat-fields">{cables.map(c=><label key={c}>{c} cable<select aria-label={c+" cable"} value={connections[c]||''} onChange={e=>{set(p=>({...p,[c]:e.target.value}));setRun(false);}}><option value="">Disconnected</option>{cables.map(d=><option key={d} value={d}>{d} header</option>)}</select></label>)}</div>
 <button onClick={()=>setRun(true)}>Run simulated POST</button>
 <button onClick={()=>{set({});setRun(false);}}>Disconnect all cables</button>
 {run&&<div aria-live="polite"><strong>{result.status==='fail'?'Simulated POST failed':result.status==='unknown'?'Simulated POST inconclusive':'Simulated POST passed'}</strong><ul>{result.faults.map(f=><li key={f.id}>{f.message}</li>)}</ul>{result.status==='unknown'&&<p>Complete unknown hardware specifications in the compatibility panel.</p>}</div>}
 </section>;
}
