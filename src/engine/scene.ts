import {focusPose} from "./focus";
import {INSTALL_DURATION,memoryPose,ssdPose,coolerPose,CHASSIS_INSTALL_DURATION,boardPose,psuPose,gpuPose} from "./installation";
import {createChassis,createPsu,BOARD_SEATED_Y,PSU_ANCHOR} from "./models/chassis";
import { createGpu } from "./models/gpu";
import { createCooler, COOLER_CONTACT_Y } from "./models/cooler";
import { createMemory, createSsd } from "./models/memory";
import { motherboardLayout, vectorToUnits, mmToUnits } from "../data/catalog";
import { createCpu, createRetention, cpuPose } from "./models/cpu";
import { createMotherboard } from "./models/motherboard";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function mountScene(
  el: HTMLDivElement,
  getTarget: () => number,
  inspect?: (scene: THREE.Scene, camera: THREE.PerspectiveCamera) => void,
  onSettled?: (count:number)=>void,
  getCameraOptions?:()=>{step:number;enabled:boolean;reduced:boolean;revision:number},
): () => void {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#111827");
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(4.8, 5.4, 7.0);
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
    renderer.domElement.tabIndex=0;
    renderer.domElement.setAttribute("role","region");
    renderer.domElement.setAttribute("aria-label","Interactive 3D assembly view");
    renderer.domElement.setAttribute("aria-describedby","camera-help");
    const keyboardOrbit=(event:KeyboardEvent)=>{
      if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","=","-"].includes(event.key))return;
      event.preventDefault();following=false;
      const offset=camera.position.clone().sub(controls.target);
      const spherical=new THREE.Spherical().setFromVector3(offset);
      if(event.key==="ArrowLeft")spherical.theta-=.15;
      if(event.key==="ArrowRight")spherical.theta+=.15;
      if(event.key==="ArrowUp")spherical.phi-=.15;
      if(event.key==="ArrowDown")spherical.phi+=.15;
      if(event.key==="+"||event.key==="=")spherical.radius*=.85;
      if(event.key==="-")spherical.radius*=1.18;
      spherical.radius=THREE.MathUtils.clamp(spherical.radius,.5,40);
      spherical.makeSafe();camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(spherical));
      controls.update();
    };
    renderer.domElement.addEventListener("keydown",keyboardOrbit);
    cleanup.push(()=>renderer.domElement.removeEventListener("keydown",keyboardOrbit));
    let lastFocus="",lastRevision=-1,following=false;
    const stopFocus=()=>{following=false;};
    controls.addEventListener("start",stopFocus);
    cleanup.push(()=>controls.removeEventListener("start",stopFocus));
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
    const chassis=createChassis(box,g=>geo.push(g));
    scene.add(chassis.root);
    const board = createMotherboard(box, g => geo.push(g));
    board.position.y = 0.65;
    board.userData.role = "motherboard";
    scene.add(board);
    const retention=createRetention(box); retention.root.position.set(...vectorToUnits(motherboardLayout.socket)); board.add(retention.root);
    let cpuProgress=0;
    const progress=[0,0,0,0,0,0,0];
    let previousFrameTime=performance.now();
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
      [-.35, .10, -.82],
      [0, .075, 0],
      [mmToUnits(motherboardLayout.m2[0][0]), .04, mmToUnits(motherboardLayout.m2[0][2])],
      [mmToUnits(motherboardLayout.socket[0]), COOLER_CONTACT_Y, mmToUnits(motherboardLayout.socket[2])],
      [0, 0.2, 0],
      [...PSU_ANCHOR],
      [mmToUnits(motherboardLayout.pcie[0][0]), .09, mmToUnits(motherboardLayout.pcie[0][2])],
    ];
    const parts = dims.map((d, i) => {
      const m = i === 4 ? board : i === 0 ? createCpu(box,g=>geo.push(g)) : i===1 ? createMemory(box) : i===2 ? createSsd(box,g=>geo.push(g)) : i===3 ? createCooler(box,g=>geo.push(g)) : i===6 ? createGpu(box,g=>geo.push(g)) : i===5 ? createPsu(box,g=>geo.push(g)) : box(
        d[0],
        d[1],
        d[2],
        [0xcbd5e1, 0x64748b, 0x475569, 0xb6bec8, 0x244c40, 0x1f2937, 0x334155][
          i
        ],
      );
      if (i === 4) return m;
      m.position.set(
        positions[i][0],
        positions[i][1] + 4 + i * 0.15,
        positions[i][2],
      );
      if(i<4||i===6) board.add(m); else scene.add(m);
      m.name = "assembly-part-"+i;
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
      const now=performance.now();
      const options=getCameraOptions?.();
      const elapsed=options?.reduced?10000:Math.max(0,now-previousFrameTime);
      previousFrameTime=now;
      const target=getTarget();
      let settled=true;
      const advancePose=(i:number,duration:number)=>{
        const goal=i<target?1:0;
        progress[i]+=Math.sign(goal-progress[i])*Math.min(Math.abs(goal-progress[i]),elapsed/duration);
        if(progress[i]!==goal)settled=false;
        return progress[i];
      };
      parts.forEach((m, i) => {
        if (i === 4) {
          const q=advancePose(i,CHASSIS_INSTALL_DURATION);
          const pose=boardPose(q);
          m.position.set(pose.x,BOARD_SEATED_Y+pose.y,pose.z);
          chassis.frame.visible=target>4;
          return;
        }
        if(i===0) {
          const goal=target>0?1:0;
          cpuProgress += Math.sign(goal-cpuProgress)*Math.min(Math.abs(goal-cpuProgress),elapsed/1100);
          if(cpuProgress!==goal)settled=false;
          const pose=cpuPose(cpuProgress);
          const [x,,z]=vectorToUnits(motherboardLayout.socket);
          m.position.set(x,pose.height,z);
          m.visible=true;
          retention.bracket.rotation.x=pose.bracket;
          retention.lever.rotation.x=pose.lever;
          return;
        }
        const p = positions[i];
        if(i>=1&&i<=3){
          const q=advancePose(i,INSTALL_DURATION);
          m.visible=i<=target||q>0;
          if(i===1){
            const pose=memoryPose(q);m.position.y=p[1]+pose.height;
            m.getObjectByName("DIMM A2 module")!.position.y=pose.a;
            m.getObjectByName("DIMM B2 module")!.position.y=pose.b;
          }else if(i===2){
            const pose=ssdPose(q);m.position.set(p[0]+pose.x,p[1]+pose.y,p[2]);m.rotation.z=pose.angle;
          }else{
            const pose=coolerPose(q);m.position.y=p[1]+pose.height;
            m.children.filter(c=>c.name==="Spring screw").forEach(c=>{c.position.y=.10+.04*(1-pose.screw);c.rotation.y=pose.screw*4*Math.PI;});
          }
          return;
        }
        const q=advancePose(i,CHASSIS_INSTALL_DURATION);
        const pose=i===5?psuPose(q):gpuPose(q);
        m.position.set(p[0]+pose.x,p[1]+pose.y,p[2]+pose.z);
        m.visible=i<=target||q>0;
      });
      if(options){
        const key=options.step+":"+options.enabled+":"+camera.aspect.toFixed(3);
        const requested=options.revision!==lastRevision;
        if((key!==lastFocus&&options.enabled)||requested)following=true;
        if(!options.enabled&&!requested&&key!==lastFocus)following=false;
        lastFocus=key;lastRevision=options.revision;
        if(following){
          const pose=focusPose(options.step,board.position.y,camera.aspect);
          const t=new THREE.Vector3(...pose.target),p=new THREE.Vector3(...pose.position);
          const blend=options.reduced?1:1-Math.exp(-elapsed/180);
          controls.target.lerp(t,blend);camera.position.lerp(p,blend);
          if(camera.position.distanceTo(p)<.005&&controls.target.distanceTo(t)<.005){camera.position.copy(p);controls.target.copy(t);following=false;}
        }
      }
      controls.update();
      inspect?.(scene, camera);
      renderer.render(scene, camera);
      if(settled)onSettled?.(target);
    };
    loop();
    return dispose;
  } catch (error) {
    dispose();
    throw error;
  }
}
