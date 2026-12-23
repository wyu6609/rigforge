import * as THREE from "three";
import { catalog, mmToUnits, motherboardLayout } from "../../data/catalog";
type Box = (w:number,h:number,d:number,color:number)=>THREE.Mesh;
// Schematic DDR4 key offset, shared by the module and slot. Not a measured JEDEC drawing.
export const DIMM_KEY_MM = 7;
export const DIMM_SLOTS = [1,3] as const;
export const DIMM_LENGTH_MM = 133.35;
export function createMemory(box:Box) {
 const group=new THREE.Group();
 for(const i of DIMM_SLOTS){
 const [x,,z]=motherboardLayout.dimms[i];
 const module=new THREE.Group();module.name=i===1?"DIMM A2 module":"DIMM B2 module";
 module.position.set(mmToUnits(x),0,mmToUnits(z));group.add(module);
 const add=(name:string,w:number,h:number,d:number,x:number,y:number,z:number,c:number)=>{
 const m=box(mmToUnits(w),mmToUnits(h),mmToUnits(d),c);m.name=name;m.position.set(mmToUnits(x),mmToUnits(y),mmToUnits(z));module.add(m);
 };
 add("DIMM PCB",1.3,27,DIMM_LENGTH_MM,0,17.5,0,0x244438);
 // Split contact edge around the keyed gap.
 const left=-DIMM_LENGTH_MM/2,right=DIMM_LENGTH_MM/2,a=DIMM_KEY_MM-1.5,b=DIMM_KEY_MM+1.5;
 for(const [lo,hi] of [[left,a],[b,right]]){
 add("Keyed contact edge",1.3,4,hi-lo,0,2,(lo+hi)/2,0xb79b52);
 for(let z=lo+1;z<hi-1;z+=2.5)for(const x of [-.72,.72])add("Gold finger",.12,3,1.5,x,2,z,0xd9b66a);
 }
 for(const x of [-2.4,2.4]){
 add("Ripjaws heat spreader",3,32,130,x,22,0,0x20242a);
 for(let j=0;j<7;j++)add("Heat spreader ridge",3,4,12,x,39,-54+j*18,0x343a43);
 }
 }
 return group;
}
export function createSsd(box:Box,ownGeometry:(g:THREE.BufferGeometry)=>void){
 const group=new THREE.Group();
 const [w,,l]=catalog.find(p=>p.id==="ssd")!.dimensionsMm;
 const length=l!,width=w!;
 const add=(name:string,xSize:number,ySize:number,zSize:number,x:number,y:number,z:number,c:number)=>{
 const m=box(mmToUnits(xSize),mmToUnits(ySize),mmToUnits(zSize),c);m.name=name;m.position.set(mmToUnits(x),mmToUnits(y),mmToUnits(z));group.add(m);return m;
 };
 const pcb=add("SSD PCB",length,1,width,0,.5,0,0x173f32);
 const shape=new THREE.Shape();const x=mmToUnits(length/2),z=mmToUnits(width/2);
 shape.moveTo(-x,-z);shape.lineTo(x,-z);shape.lineTo(x,-.016);shape.absarc(x,0,.016,-Math.PI/2,-3*Math.PI/2,true);shape.lineTo(x,z);shape.lineTo(-x,z);shape.closePath();
 const g=new THREE.ExtrudeGeometry(shape,{depth:.01,bevelEnabled:false,curveSegments:16});g.rotateX(-Math.PI/2);g.translate(0,-.005,0);ownGeometry(g);pcb.geometry=g;
 for(let i=0;i<11;i++)if(i!==8)add("M-key contact",4,.12,1.1,-length/2+2,1,-9+i*1.8,0xd1af5d);
 for(const x of [-20,3,24])add("SSD package",15,1.38,17,x,1.69,0,0x20242a);
 add("SSD label",48,.05,18,5,2.405,0,0x333941);
 for(let i=0;i<5;i++)add("Label stripe",12,.03,.5,-9,2.45,-5+i*2,0xa5aab1);
 return group;
}
