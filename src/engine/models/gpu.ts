import * as THREE from "three";
import { mmToUnits as u } from "../../data/catalog";
type Box=(w:number,h:number,d:number,c:number)=>THREE.Mesh;
// Generic triple-fan placeholder, not an identified retail SKU.
// Origin: center of primary PCIe slot, at its top.
export const GPU_PLACEHOLDER = {length:300,height:125,thickness:55,edgeLength:82,bracketX:-87} as const;
export function createGpu(box:Box,ownGeometry:(g:THREE.BufferGeometry)=>void){
 const root=new THREE.Group();root.userData.variant="unverified generic RTX 5080 placeholder";
 const add=(name:string,w:number,h:number,d:number,x:number,y:number,z:number,c:number,parent:THREE.Group=root)=>{
 const m=box(u(w),u(h),u(d),c);m.name=name;m.position.set(u(x),u(y),u(z));parent.add(m);return m;
 };
 const {length,height,thickness,edgeLength,bracketX}=GPU_PLACEHOLDER;
 const center=bracketX+length/2;
 add("GPU PCB",length-5,height-8,2,center,64,0,0x263b32);
 add("Backplate",length,height-5,3,center,65,-3,0x343942);
 add("Heatsink core",length-12,height-15,35,center,65,20,0x9299a1);
 for(let i=0;i<44;i++)add("Heatsink fin",1,100,38,bracketX+8+i*6.5,65,21,0xb5bac0);
 for(const y of [10,120])add("Shroud rail",length,10,thickness-5,center,y,25,0x242831);
 for(const x of [bracketX+5,bracketX+length-5])add("Shroud end",10,100,50,x,65,25,0x242831);
 for(let i=0;i<3;i++){
 const fan=new THREE.Group();fan.name="GPU fan "+(i+1);fan.position.set(u(bracketX+50+i*100),u(65),u(47));root.add(fan);
 const ring=new THREE.TorusGeometry(u(43),u(3),8,48);ownGeometry(ring);const rim=box(.01,.01,.01,0x252a31);rim.geometry=ring;fan.add(rim);
 const hub=new THREE.CylinderGeometry(u(13),u(13),u(5),24);hub.rotateX(Math.PI/2);ownGeometry(hub);const h=box(.01,.01,.01,0x444a52);h.geometry=hub;fan.add(h);
 for(let j=0;j<9;j++){const a=j*Math.PI*2/9;const b=add("Fan blade",13,29,3,Math.sin(a)*27,Math.cos(a)*27,0,0x30353e,fan);b.rotation.z=-a+.3;}
 }
 // Split edge connector and key gap, aligned to slot channel.
 for(const [lo,hi] of [[-edgeLength/2,-26],[-23,edgeLength/2]])add("PCIe edge contacts",hi-lo,5,1.6,(lo+hi)/2,-2.5,0,0xc6a45d);
 add("Rear IO bracket",2,120,55,bracketX,60,23,0xaab1ba);
 add("Bracket mounting tab",15,2,55,bracketX-7,121,23,0xaab1ba);
 for(let i=0;i<4;i++){add("Display output",3,9,13,bracketX-1,18+i*18,5,0x20242b);}
 add("16-pin power socket",22,10,10,center+35,125,12,0x16191f);
 for(let i=0;i<6;i++)for(const z of [10,14])add("Power contact recess",2,1,2,center+26+i*3,130,z,0x777d85);
 return root;
}
