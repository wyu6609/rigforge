import {test,expect} from '@playwright/test';
test('open slot channels clear modeled contact edges',async({page})=>{
 await page.goto('/');
 const r=await page.evaluate(async()=>{
 const path='/src/engine/models/motherboard.ts',mem='/src/engine/models/memory.ts',gpu='/src/engine/models/gpu.ts',three='/node_modules/.vite/deps/three.js';
 const T=await import(/* @vite-ignore */ three),{createMotherboard}=await import(/* @vite-ignore */ path),{createMemory}=await import(/* @vite-ignore */ mem),{createGpu}=await import(/* @vite-ignore */ gpu);
 const box=(w:number,h:number,d:number,c:number)=>new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}));
 const b=createMotherboard(box,()=>{}),m=createMemory(box),g=createGpu(box,()=>{});
 m.position.y=.075;g.position.set(-.35,.09,-.02);b.add(m,g);b.updateMatrixWorld(true);
 const rails:any[]=[],contacts:any[]=[];b.traverse((o:any)=>{if(o.name==='DIMM side rail'||o.name==='PCIe side rail')rails.push(o);if(o.name==='Keyed contact edge'||o.name==='PCIe edge contacts')contacts.push(o)});
 const overlap=(a:any,b:any)=>{const x=new T.Box3().setFromObject(a),y=new T.Box3().setFromObject(b);return Math.min(x.max.x,y.max.x)-Math.max(x.min.x,y.min.x)>.00001&&Math.min(x.max.y,y.max.y)-Math.max(x.min.y,y.min.y)>.00001&&Math.min(x.max.z,y.max.z)-Math.max(x.min.z,y.min.z)>.00001;};
 return {rails:rails.length,contacts:contacts.length,collisions:contacts.flatMap(c=>rails.filter(r=>overlap(c,r)).map(r=>r.name)),sata:b.children.filter((o:any)=>o.name==='SATA port').length};
 });
 expect(r.rails).toBe(18);expect(r.contacts).toBe(6);expect(r.collisions).toEqual([]);expect(r.sata).toBe(4);
});
