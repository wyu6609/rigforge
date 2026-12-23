import * as THREE from "three";
import { mmToUnits as u } from "../../data/catalog";
type Box=(w:number,h:number,d:number,c:number)=>THREE.Mesh;
// Local origin is CPU heat spreader; airflow is toward rear I/O (-X).
export const COOLER_CONTACT_Y=.0955;
export const FRONT_FAN_RAISE_MM=12;
export function createCooler(box:Box,ownGeometry:(g:THREE.BufferGeometry)=>void){
 const root=new THREE.Group();root.name="Noctua NH-D15 G2";
 const metal=0xb6bcc4,copper=0xaab0b8,brown=0x79503d,beige=0xc4a57c;
 const add=(name:string,w:number,h:number,d:number,x:number,y:number,z:number,c:number,parent:THREE.Group=root)=>{
 const m=box(u(w),u(h),u(d),c);m.name=name;m.position.set(u(x),u(y),u(z));parent.add(m);return m;
 };
 add("Cold plate",40,4,45,0,2,0,metal);
 add("Mounting bridge",70,5,13,0,6,0,metal);
 for(const x of [-32,32])add("Spring screw",7,10,7,x,10,0,0x777d85);
 for(const x of [-42,20]){
 for(let i=0;i<45;i++){
 const y=39+i*2.8;add("Cooling fin",44,.65,y<64?116:150,x,y,0,metal);
 }
 add("Tower cap",44,1,150,x,163,0,0x9299a1);
 }
 for(let i=0;i<8;i++){
 const z=-49+i*14;
 const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(u(-42),u(154),u(z)),new THREE.Vector3(u(-42),u(24),u(z)),new THREE.Vector3(u(-15),u(6),u(z*.35)),new THREE.Vector3(u(15),u(6),u(z*.35)),new THREE.Vector3(u(20),u(24),u(z)),new THREE.Vector3(u(20),u(154),u(z))]);
 const g=new THREE.TubeGeometry(curve,32,u(2.8),8,false);ownGeometry(g);const m=box(.01,.01,.01,copper);m.geometry=g;m.name="Heatpipe";root.add(m);
 }
 for(const [name,x,raise] of [["Center fan",-10,0],["Front fan",61,FRONT_FAN_RAISE_MM]] as const){
 const fan=new THREE.Group();fan.name=name;fan.position.set(u(x),u(98+raise),0);fan.userData.airflow=[-1,0,0];root.add(fan);
 const ring=new THREE.TorusGeometry(u(65),u(5),8,48);ring.rotateY(Math.PI/2);ownGeometry(ring);const frame=box(.01,.01,.01,beige);frame.geometry=ring;fan.add(frame);
 for(const y of [-1,1])for(const z of [-1,1]){
 const arm=add("Fan frame corner",25,30,10,0,y*55,z*55,beige,fan);arm.rotation.x=-y*z*Math.PI/4;
 }
 const hub=new THREE.CylinderGeometry(u(20),u(20),u(18),32);hub.rotateZ(Math.PI/2);ownGeometry(hub);const h=box(.01,.01,.01,brown);h.geometry=hub;fan.add(h);
 for(let i=0;i<9;i++){const a=i*Math.PI*2/9;const blade=add("Fan blade",5,43,15,0,Math.cos(a)*40,Math.sin(a)*40,brown,fan);blade.rotation.x=a+.35;}
 }
 return root;
}
