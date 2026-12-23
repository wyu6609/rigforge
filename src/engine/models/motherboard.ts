import * as THREE from "three";
import { DIMM_KEY_MM } from "./memory";
import { mmToUnits, motherboardLayout } from "../../data/catalog";

// Layout estimates in board-local mm; not measured mounting coordinates.
export function createMotherboard(box: (w:number,h:number,d:number,color:number)=>THREE.Mesh, ownGeometry: (geometry: THREE.BufferGeometry)=>void) {
  const group = new THREE.Group();
  group.name = "ASUS TUF Z790 motherboard";
  const add = (name:string,w:number,h:number,d:number,x:number,y:number,z:number,color:number) => {
    const mesh = box(mmToUnits(w),mmToUnits(h),mmToUnits(d),color);
    mesh.name=name; mesh.position.set(mmToUnits(x),mmToUnits(y),mmToUnits(z)); group.add(mesh); return mesh;
  };
  const black=0x171a20, gray=0x41454c, metal=0xaeb4bd, gold=0xb19a58;
  const shape = new THREE.Shape();
  shape.moveTo(-1.22,-1.525); shape.lineTo(1.22,-1.525); shape.lineTo(1.22,1.525); shape.lineTo(-1.22,1.525); shape.closePath();
  for (const [x,,z] of motherboardLayout.holes) { const hole = new THREE.Path(); hole.absarc(mmToUnits(x), -mmToUnits(z), .016, 0, Math.PI*2, true); shape.holes.push(hole); }
  const pcb = add("PCB",244,1.6,305,0,-.8,0,0x20252a);
  const geometry = new THREE.ExtrudeGeometry(shape,{depth:.016,bevelEnabled:false,curveSegments:16});
  geometry.rotateX(-Math.PI/2); geometry.translate(0,-.008,0); ownGeometry(geometry); pcb.geometry=geometry;
  const [sx,,sz]=motherboardLayout.socket;
  add("LGA1700 retention frame",48,4,54,sx,2,sz,metal);
  add("Socket contact field",37.5,1,45,sx,4.5,sz,0x8e7848);
  for(let i=0;i<12;i++) for(let j=0;j<14;j++) add("Socket contact detail",.8,.3,.8,sx-15+i*2.7,5.2,sz-18+j*2.7,gold);
  for(const [i,[x,,z]] of motherboardLayout.dimms.entries()){
    // Open channel: contact edge enters between rails rather than intersecting a solid slot.
    const dimm=new THREE.Group();dimm.name="DIMM "+(i+1);dimm.position.set(mmToUnits(x),mmToUnits(4),mmToUnits(z));group.add(dimm);
    const rail=add("DIMM side rail",2.5,8,137,x-2.25,4,z,black);dimm.attach(rail);
    add("DIMM side rail",2.5,8,137,x+2.25,4,z,black);
    add("DIMM channel floor",2,1,128,x,.5,z,0x555b64);
    add("DIMM key",2,2,3,x,9,z+DIMM_KEY_MM,gray);
    for(const end of [-1,1]) add("DIMM latch",8,10,6,x,5,z+end*66,gray);
  }
  for(const [i,[x,,z]] of motherboardLayout.pcie.entries()){
    const length=i===0||i===2||i===4?89:25;
    const slot=new THREE.Group();slot.name="PCIe slot "+(i+1);slot.position.set(mmToUnits(x),mmToUnits(4.5),mmToUnits(z));group.add(slot);
    const rail=add("PCIe side rail",length,9,2.5,x,4.5,z-2.75,i===0?metal:black);slot.attach(rail);
    add("PCIe side rail",length,9,2.5,x,4.5,z+2.75,i===0?metal:black);
    add("PCIe channel floor",length-5,1,3,x,.5,z,black);
  }
  for(const [i,[x,,z]] of motherboardLayout.m2.entries()){
    add("M.2 connector "+(i+1),5,4,22,x-40,2,z,black);
    if(i!==0) add("M.2 heatsink "+(i+1),82,4,17,x+4,2,z,gray);
    add("M.2 retention detail",3,2,3,x+40,5,z,metal);
  }
  add("VRM heatsink top",104,20,28,-38,10,-135,gray);
  add("VRM heatsink side",25,23,95,-88,11.5,-78,gray);
  for(let i=0;i<12;i++) add("VRM fin",4,3,25,-85+i*8,21,-135,0x656970);
  add("Chipset heatsink",48,8,42,87,4,91,gray);
  for(let i=0;i<6;i++) add("Chipset fin",43,1,2,87,8.5,74+i*6,0x747982);
  add("Rear IO shield",30,30,120,-106,15,-85,gray);
  for(let i=0;i<6;i++) add("Rear IO port",2,12,13,-122,14,-135+i*19,metal);
  add("ATX 24 pin",10,12,52,112,6,-64,black);
  for(let i=0;i<12;i++) for(const x of [110,114]) add("ATX pin recess",2,1,2,x,12,-86+i*4,0x666a70);
  add("EPS power",20,10,10,-62,5,-145,black);
  add("EPS auxiliary",16,10,10,-42,5,-145,black);
  for(let i=0;i<4;i++)add("SATA port",10,7,12,116,3.5,35+i*15,black);
  for(const [x,z] of [[-15,-145],[8,-145],[105,-145],[-85,145],[-20,145],[80,145]])add("Fan or pump header",8,4,3,x,2,z,black);
  for(const [x,,z] of motherboardLayout.holes){
    const pad=add("Mounting ring",6,.4,6,x,.2,z,metal);
    const ring=new THREE.RingGeometry(.017,.03,24); ring.rotateX(-Math.PI/2); ownGeometry(ring); pad.geometry=ring;
  }
  for(let i=0;i<20;i++) add("PCB surface component",3,1.5,5,78+(i%3)*8,.75,-130+Math.floor(i/3)*9,0x55575b);
  return group;
}
