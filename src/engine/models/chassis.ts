import * as THREE from "three";
import {mmToUnits as u,motherboardLayout} from "../../data/catalog";
type Box=(w:number,h:number,d:number,c:number)=>THREE.Mesh;
export const BOARD_SEATED_Y=.22;
export const PSU_ANCHOR=[-.55,.15,2.15] as const;
function builder(box:Box,root:THREE.Group){
 return (name:string,w:number,h:number,d:number,x:number,y:number,z:number,c:number)=>{
 const m=box(u(w),u(h),u(d),c);m.name=name;m.position.set(u(x),u(y),u(z));root.add(m);return m;
 };
}
function fan(box:Box,own:(g:THREE.BufferGeometry)=>void,name:string){
 const root=new THREE.Group();root.name=name;const add=builder(box,root);
 const ring=new THREE.TorusGeometry(u(55),u(5),8,40);own(ring);const rim=box(.01,.01,.01,0x343a43);rim.geometry=ring;root.add(rim);
 const hub=new THREE.CylinderGeometry(u(15),u(15),u(12),24);hub.rotateX(Math.PI/2);own(hub);const m=box(.01,.01,.01,0x242830);m.geometry=hub;root.add(m);
 for(let i=0;i<7;i++){const a=i*2*Math.PI/7;const b=add("Fan blade",17,36,4,Math.sin(a)*33,Math.cos(a)*33,0,0x4c535d);b.rotation.z=-a+.4;}
 return root;
}
export function createChassis(box:Box,own:(g:THREE.BufferGeometry)=>void){
 const root=new THREE.Group();root.name="Generic ATX chassis";root.userData.variant="placeholder";
 const add=builder(box,root);const c=0x343b46;
 add("Motherboard tray",410,8,490,55,10,55,c);
 for(const [x,,z] of motherboardLayout.holes){
 const g=new THREE.CylinderGeometry(u(3),u(3),u(6.4),6);own(g);const m=box(.01,.01,.01,0xb69b58);m.geometry=g;m.name="Chassis standoff";m.position.set(u(x),u(17.2),u(z));root.add(m);
 }
 const frame=new THREE.Group();frame.name="Open chassis frame";root.add(frame);const rail=builder(box,frame);
 for(const x of [-150,260])for(const z of [-190,300])rail("Corner upright",8,205,8,x,116,z,c);
 for(const z of [-190,300])for(const y of [18,218])rail("Frame rail",418,8,8,55,y,z,c);
 for(const x of [-150,260])for(const y of [18,218])rail("Frame rail",8,8,490,x,y,55,c);
 for(let i=0;i<7;i++){rail("Expansion slot rail",3,8,17,-125,145, -2+i*20,0x737c87);}
 rail("Expansion bracket support",5,8,145,-125,151,58,0x737c87);
 rail("PSU bay floor",155,3,155,-55,13,215,0x555d69);
 for(const x of [-133,23])rail("PSU bay guide",4,18,155,x,23,215,c);
 for(const y of [23,143])rail("Front fan mounting rail",8,8,390,247,y,15,c);
 for(const [i,z] of [-115,15,145].entries()){
 const f=fan(box,own,"Front intake fan "+(i+1));f.position.set(u(247),u(83),u(z));f.rotation.y=Math.PI/2;f.userData.airflow=[-1,0,0];frame.add(f);
 }
 const rear=fan(box,own,"Rear exhaust fan");rear.position.set(u(-139),u(143),u(-112));rear.rotation.y=Math.PI/2;rear.userData.airflow=[-1,0,0];frame.add(rear);
 return {root,frame};
}
export function createPsu(box:Box,own:(g:THREE.BufferGeometry)=>void){
 const root=new THREE.Group();root.userData.variant="generic ATX PSU placeholder";const add=builder(box,root);
 add("PSU housing",150,86,140,0,43,0,0x252a32);
 const f=fan(box,own,"PSU fan");f.rotation.x=-Math.PI/2;f.position.y=u(87);root.add(f);
 add("AC inlet",3,23,30,-76,30,-35,0x10141a);add("Power switch",3,14,10,-76,30,-8,0x555d66);
 for(let i=0;i<5;i++)add("Modular connector",3,12,18,76,25+i%2*22,-48+i*23,0x11151a);
 return root;
}
