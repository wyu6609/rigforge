const connections=[
 ["24-pin ATX","Motherboard main power"],
 ["EPS CPU power","Motherboard CPU power"],
 ["GPU power","Graphics card power"],
 ["Fan headers","CPU and case fans"],
 ["Front-panel headers","Case controls and ports"],
] as const;
export function Completion(){
 return <section className="completion" aria-label="Completed build overview">
 <h3>Hardware assembly complete</h3>
 <p>All seven modeled components are installed. Use the interactive diagnostics below to simulate wiring and power-on.</p>
 <h3>Wiring overview</h3>
 <p><strong>Noninteractive schematic</strong> · Conceptual connections only.</p>
 <svg viewBox="0 0 260 180" role="img" aria-label="Conceptual wiring: PSU to motherboard and GPU; motherboard to fans and front panel">
 <g fill="none" strokeWidth="2"><path d="M65 30 H130 V65 M65 30 H220 V65" stroke="#fbbf24"/><path d="M130 105 V125 H65 V145 M130 125 H195 V145" stroke="#60a5fa"/></g>
 <g fill="#25354b" stroke="#64748b"><rect x="8" y="12" width="57" height="36" rx="5"/><rect x="80" y="65" width="100" height="40" rx="5"/><rect x="190" y="65" width="62" height="40" rx="5"/><rect x="8" y="145" width="114" height="30" rx="5"/><rect x="138" y="145" width="114" height="30" rx="5"/></g>
 <g fill="#e2e8f0" fontSize="11" textAnchor="middle"><text x="36" y="34">PSU</text><text x="130" y="89">Motherboard</text><text x="221" y="89">GPU</text><text x="65" y="164">Fans</text><text x="195" y="164">Front panel</text></g>
 </svg>
 <dl>{connections.map(([name,purpose])=><div key={name}><dt>{name}</dt><dd>{purpose}</dd></div>)}</dl>
 <small>M.2 storage and RAM connect directly to the board. Cable types, pinouts and routing depend on the actual hardware. No real POST or electrical validation is performed.</small>
 </section>;
}
