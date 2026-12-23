import * as THREE from "three";
type Box = (w:number,h:number,d:number,color:number)=>THREE.Mesh;
export function createCpu(box:Box) {
 const cpu=new THREE.Group();cpu.name="assembly-part-0";
 const add=(name:string,w:number,h:number,d:number,x:number,y:number,z:number,c:number)=>{
 const m=box(w,h,d,c);m.name=name;m.position.set(x,y,z);cpu.add(m);return m;
 };
 add("CPU substrate",.375,.012,.45,0,0,0,0x315f42);
 add("Integrated heat spreader",.33,.025,.40,0,.018,0,0xbfc5cb);
 add("Orientation marker",.035,.002,.035,-.16,.007,-.20,0xe2bd60);
 for(let x=0;x<8;x++)for(let z=0;z<10;z++)add("Contact pad detail",.022,.002,.022,-.14+x*.04,-.007,-.18+z*.04,0xc8a65a);
 return cpu;
}
export function createRetention(box:Box) {
 const root=new THREE.Group();root.name="CPU retention mechanism";
 const bracket=new THREE.Group();bracket.name="retention bracket";bracket.position.set(0,.045,-.27);root.add(bracket);
 const add=(parent:THREE.Group,w:number,h:number,d:number,x:number,y:number,z:number,c:number)=>{const m=box(w,h,d,c);m.position.set(x,y,z);parent.add(m);};
 for(const x of [-.22,.22])add(bracket,.045,.025,.54,x,0,.27,0xbac0c8);
 for(const z of [.02,.52])add(bracket,.44,.025,.04,0,0,z,0xbac0c8);
 const lever=new THREE.Group();lever.name="retention lever";lever.position.set(.26,.04,-.27);root.add(lever);
 add(lever,.022,.022,.56,0,0,.28,0xd2d5d9);add(lever,.08,.022,.022,-.03,0,.56,0xd2d5d9);
 add(root,.04,.04,.06,.26,.025,.27,0x747980);
 return {root,bracket,lever};
}
export function cpuPose(progress:number) {
 const p=Math.max(0,Math.min(1,progress));
 const ramp=(a:number,b:number)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
 return {lever:-1.3*(ramp(0,.15)-ramp(.85,1)),bracket:-1.45*(ramp(.15,.35)-ramp(.65,.85)),height:.65*(1-ramp(.35,.65))+.065};
}
