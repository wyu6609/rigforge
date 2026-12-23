import { useState, useEffect, useRef } from "react";
import { mountScene } from "./engine/scene";
import { steps, advance, retreat } from "./assembly/sequence.mjs";
import { hardware } from "./data/hardware";
export default function App() {
  const [count, setCount] = useState(0);
  const [sceneError, setSceneError] = useState<string | null>(null);
  const host = useRef<HTMLDivElement>(null);
  const target = useRef(0);
  useEffect(() => {
    target.current = count;
  }, [count]);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    try {
      return mountScene(el, () => target.current);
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
            disabled={count === steps.length}
            onClick={() => setCount(advance)}
          >
            Assemble next
          </button>
          <button disabled={!count} onClick={() => setCount(retreat)}>
            Disassemble
          </button>
          <button onClick={() => setCount(0)}>Reset</button>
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
