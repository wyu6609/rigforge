import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function mountScene(
  el: HTMLDivElement,
  getTarget: () => number,
): () => void {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#111827");
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(7, 6, 9);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const cleanup: Array<() => void> = [];
  let disposed = false;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    for (const release of cleanup.reverse()) {
      try {
        release();
      } catch (error) {
        console.error("Scene cleanup failed", error);
      }
    }
  };
  cleanup.push(() => renderer.dispose());
  cleanup.push(() => renderer.domElement.remove());
  try {
    el.appendChild(renderer.domElement);
    const controls = new OrbitControls(camera, renderer.domElement);
    cleanup.push(() => controls.dispose());
    controls.enableDamping = true;
    scene.add(new THREE.HemisphereLight(0xffffff, 0x475569, 2));
    const light = new THREE.DirectionalLight(0xffffff, 3);
    light.position.set(4, 8, 5);
    scene.add(light);
    const geo: THREE.BufferGeometry[] = [];
    const mats: THREE.Material[] = [];
    cleanup.push(() => {
      geo.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    });
    function box(w: number, h: number, d: number, color: number) {
      const g = new THREE.BoxGeometry(w, h, d);
      const m = new THREE.MeshStandardMaterial({ color });
      geo.push(g);
      mats.push(m);
      return new THREE.Mesh(g, m);
    }
    const base = box(4, 0.15, 3, 0x374151);
    scene.add(base);
    const board = box(3, 0.12, 2.4, 0x244c40);
    board.position.y = 0.22;
    scene.add(board);
    const dims = [
      [0.55, 0.1, 0.55],
      [0.12, 0.5, 1.1],
      [0.22, 0.06, 0.8],
      [0.9, 0.9, 0.9],
      [3, 0.12, 2.4],
      [0.8, 0.6, 0.9],
      [1.8, 0.5, 0.35],
    ];
    const positions = [
      [0, 0.34, 0],
      [0.85, 0.53, 0],
      [-0.7, 0.34, 0.6],
      [0, 0.85, 0],
      [0, 0.2, 0],
      [-1.5, 0.5, -1],
      [0, 0.65, 1],
    ];
    const parts = dims.map((d, i) => {
      const m = box(
        d[0],
        d[1],
        d[2],
        [0xcbd5e1, 0x64748b, 0x475569, 0xb6bec8, 0x244c40, 0x1f2937, 0x334155][
          i
        ],
      );
      m.position.set(
        positions[i][0],
        positions[i][1] + 4 + i * 0.15,
        positions[i][2],
      );
      scene.add(m);
      return m;
    });
    const resize = () => {
      const width = Math.max(1, el.clientWidth),
        height = Math.max(1, el.clientHeight);
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    cleanup.push(() => ro.disconnect());
    ro.observe(el);
    resize();
    let frame = 0;
    cleanup.push(() => cancelAnimationFrame(frame));
    const loop = () => {
      if (disposed) return;
      frame = requestAnimationFrame(loop);
      parts.forEach((m, i) => {
        const p = positions[i];
        m.position.y +=
          (p[1] + (i < getTarget() ? 0 : 4 + i * 0.15) - m.position.y) * 0.075;
        m.visible =
          i < getTarget() || i === getTarget() || m.position.y < p[1] + 3.9;
      });
      controls.update();
      renderer.render(scene, camera);
    };
    loop();
    return dispose;
  } catch (error) {
    dispose();
    throw error;
  }
}
