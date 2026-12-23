export const cables=['ATX','EPS','GPU','CPU fan','Front panel'];
export function diagnose(connections, compatibility){
 const faults=cables.filter(c=>connections[c]!==c).map(c=>({id:c,message:connections[c]?'Incorrect connection: '+c:'Missing connection: '+c}));
 for(const r of compatibility.results) if(r.status==='fail') faults.push({id:r.id,message:r.message});
 return {status:faults.length?'fail':compatibility.status==='unknown'?'unknown':'pass',faults};
}
