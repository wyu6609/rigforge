import { useState, useEffect, useRef } from "react";
import { mountScene } from "./engine/scene";
import { steps } from "./assembly/sequence.mjs";
import {initialAssembly, transition, type AssemblyEvent} from "./assembly/machine.mjs";
import { hardware } from "./data/hardware";
export default function App() {
  const [assembly, setAssembly] = useState(initialAssembly);
  const current = useRef(initialAssembly);
  const {count,phase}=assembly;
  const busy=phase!=="idle";
  const dispatch=(event:AssemblyEvent)=>{
    const next=transition(current.current,event);
    if(next!==current.current){current.current=next;setAssembly(next);}
  };
  const [sceneError, setSceneError] = useState<string | null>(null);
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    try {
      return mountScene(el, () => current.current.count, undefined, (count) => {
        if(current.current.count===count) dispatch({type:"settled",revision:current.current.revision});
      });
    } catch (error) {
      setSceneError(
        error instanceof Error ? error.message : "Unable to initialize WebGL",
      );
    }
  }, []);
  return (
    <main>
      <header>
        <h1>RigForge</h1>
        <p>PC assembly lab · schematic prototype</p>
      </header>
      <div className="layout">
        <div className="scene" ref={host}>
          {sceneError && (
            <p role="alert">3D rendering unavailable: {sceneError}</p>
          )}
        </div>
        <aside>
          <h2>{count === steps.length ? "Assembly complete" : steps[count]}</h2>
          <p>
            {count === steps.length
              ? "All prototype steps completed."
              : hardware[count]}
          </p>
          <progress max={steps.length} value={count} />
          <p>
            {count} / {steps.length} steps
          </p>
          <button
            disabled={busy || !!sceneError || count === steps.length}
            onClick={() => dispatch({type:"next"})}
          >
            Assemble next
          </button>
          <button disabled={busy || !!sceneError || !count} onClick={() => dispatch({type:"back"})}>
            Disassemble
          </button>
          <button disabled={!!sceneError || count===0} onClick={() => dispatch({type:"reset"})}>Reset</button>
          <p role="status" aria-live="polite">{busy ? phase==="resetting"?"Resetting…":phase==="installing"?"Installing…":"Removing…" : "Ready"}</p>
          <ol>
            {steps.map((s, i) => (
              <li key={s}>
                {i < count ? "✓ " : ""}
                {s}
              </li>
            ))}
          </ol>
          <small>Placeholder geometry; not an installation guide yet.</small>
        </aside>
      </div>
    </main>
  );
}
