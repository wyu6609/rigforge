import * as THREE from "three";
import { catalog, mmToUnits } from "../../data/catalog";
type Box = (w:number,h:number,d:number,color:number)=>THREE.Mesh;
export function createCpu(box:Box, ownGeometry:(g:THREE.BufferGeometry)=>void) {
 const cpu=new THREE.Group();cpu.name="assembly-part-0";
 const add=(name:string,w:number,h:number,d:number,x:number,y:number,z:number,c:number)=>{
 const m=box(w,h,d,c);m.name=name;m.position.set(x,y,z);cpu.add(m);return m;
 };
 const dimensions=catalog.find(p=>p.id==="cpu")!.dimensionsMm;
 const w=mmToUnits(dimensions[0]!),d=mmToUnits(dimensions[2]!);
 const substrate=add("CPU substrate",w,.012,d,0,0,0,0x315f42);
 const shape=new THREE.Shape();
 const outline=[[-w/2,-d/2],[w/2,-d/2],[w/2,-.11],[w/2-.018,-.11],[w/2-.018,-.075],[w/2,-.075],[w/2,d/2],[-w/2,d/2],[-w/2,-.075],[-w/2+.018,-.075],[-w/2+.018,-.11],[-w/2,-.11]];
 outline.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
 const g=new THREE.ExtrudeGeometry(shape,{depth:.012,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,-.006,0);ownGeometry(g);substrate.geometry=g;
 add("Integrated heat spreader",.33,.025,.40,0,.018,0,0xbfc5cb);
 const marker=add("Orientation marker",.035,.002,.035,-.16,.007,-.20,0xe2bd60);
 const triangle=new THREE.BufferGeometry();triangle.setAttribute("position",new THREE.Float32BufferAttribute([-.016,0,-.016,-.016,0,.016,.016,0,-.016],3));triangle.computeVertexNormals();ownGeometry(triangle);marker.geometry=triangle;
 // Small engraved-style bars approximate package markings without texture allocation.
 const glyphs:Record<string,string[]>={"I":["111","010","010","010","111"],"7":["111","001","010","010","010"],"1":["010","110","010","010","111"],"3":["111","001","111","001","111"],"0":["111","101","101","101","111"],"K":["101","110","100","110","101"]};
 [..."I713700K"].forEach((ch,i)=>glyphs[ch].forEach((row,z)=>[...row].forEach((bit,x)=>{if(bit==="1")add("CPU marking",.005,.0005,.005,-.12+i*.031+x*.006,.031,-.025+z*.006,0x555b60);})));
 for(let x=0;x<8;x++)for(let z=0;z<10;z++)add("Contact pad detail",.022,.002,.022,-.14+x*.04,-.007,-.18+z*.04,0xc8a65a);
 return cpu;
}
export function createRetention(box:Box) {
 const root=new THREE.Group();root.name="CPU retention mechanism";
 const bracket=new THREE.Group();bracket.name="retention bracket";bracket.position.set(0,.105,-.27);root.add(bracket);
 const add=(parent:THREE.Group,w:number,h:number,d:number,x:number,y:number,z:number,c:number)=>{const m=box(w,h,d,c);m.position.set(x,y,z);parent.add(m);};
 for(const x of [-.22,.22])add(bracket,.045,.025,.54,x,0,.27,0xbac0c8);
 for(const z of [.02,.52])add(bracket,.44,.025,.04,0,0,z,0xbac0c8);
 const lever=new THREE.Group();lever.name="retention lever";lever.position.set(.26,.04,-.27);root.add(lever);
 add(lever,.022,.022,.56,0,0,.28,0xd2d5d9);add(lever,.08,.022,.022,-.03,0,.56,0xd2d5d9);
 add(root,.04,.04,.06,.26,.025,.27,0x747980);
 add(root,.08,.04,.04,-.18,.04,-.27,0x777d84);
 add(root,.08,.04,.04,.18,.04,-.27,0x777d84);
 add(root,.018,.025,.035,-.18,.025,-.20,0xe2bd60);
 for(const x of [-.18,.18]) add(root,.012,.018,.025,x,.064,-.0925,0x353940);
 return {root,bracket,lever};
}
export function cpuPose(progress:number) {
 const p=Math.max(0,Math.min(1,progress));
 const ramp=(a:number,b:number)=>Math.max(0,Math.min(1,(p-a)/(b-a)));
 return {lever:-1.3*(ramp(0,.15)-ramp(.85,1)),bracket:-1.75*(ramp(.15,.35)-ramp(.65,.85)),height:.65*(1-ramp(.35,.65))+.065};
}
