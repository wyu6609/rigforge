import {Completion} from "./assembly/Completion";
import {guidance} from "./assembly/guidance";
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
  const active=phase==="installing"?count-1:count;
  const [autoFocus,setAutoFocus]=useState(true);
  const [reduced,setReduced]=useState(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const focusRequest=useRef(0);
  const cameraOptions=useRef({step:0,enabled:true,reduced,revision:0});
  cameraOptions.current={step:active,enabled:autoFocus,reduced,revision:focusRequest.current};
  useEffect(()=>{
    const media=window.matchMedia("(prefers-reduced-motion: reduce)");
    const change=()=>setReduced(media.matches);
    media.addEventListener("change",change);
    return ()=>media.removeEventListener("change",change);
  },[]);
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
      }, () => cameraOptions.current);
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
        <div className="viewport">
        <div className="scene" ref={host}>
          {sceneError && (
            <p role="alert">3D rendering unavailable: {sceneError}</p>
          )}
        </div>
        <p className="camera-help" id="camera-help">Drag or swipe to orbit; scroll or pinch to zoom. Keyboard: focus the 3D view, use arrow keys to orbit and + / - to zoom.</p>
        </div>
        <aside aria-label="Assembly controls">
          <h2>{active === steps.length ? "Assembly complete" : steps[active]}</h2>
          <p>
            {active === steps.length
              ? "All prototype steps completed."
              : hardware[active]}
          </p>
          <section aria-label="Step guidance">
            <p><strong>Purpose:</strong> {guidance[active].purpose}</p>
            <p>{phase==="removing"?"Reverse the installation path.":phase==="resetting"?"Returning components to their starting positions.":guidance[active].instruction}</p>
          </section>
          <label className="option"><input type="checkbox" checked={autoFocus} onChange={e=>setAutoFocus(e.target.checked)}/> Auto focus</label>
          <label className="option"><input type="checkbox" checked={reduced} onChange={e=>setReduced(e.target.checked)}/> Reduced motion</label>
          <button disabled={!!sceneError} onClick={()=>{focusRequest.current++;cameraOptions.current={...cameraOptions.current,revision:focusRequest.current};}}>Focus current step</button>
          <progress aria-label="Assembly progress" max={steps.length} value={count} />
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
          <p role="status" aria-live="polite">{sceneError ? "3D unavailable" : busy ? phase==="resetting"?"Resetting…":phase==="installing"?"Installing…":"Removing…" : "Ready"}</p>
          <ol>
            {steps.map((s, i) => (
              <li key={s} aria-current={i===active?"step":undefined}>
                {i < count ? <><span aria-hidden="true">✓ </span><span className="sr-only">Installed: </span></> : ""}
                {s}
              </li>
            ))}
          </ol>
          <small>Placeholder geometry; not an installation guide yet.</small>
        </aside>
        {!busy && count===steps.length && <Completion/>}
      </div>
    </main>
  );
}
