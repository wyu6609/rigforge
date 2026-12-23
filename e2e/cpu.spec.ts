import {test,expect} from '@playwright/test';
test('CPU geometry, keyed marker and reversible pose',async({page})=>{
 await page.goto('/');
 const r=await page.evaluate(async()=>{
 const path='/src/engine/models/cpu.ts';const {createCpu,cpuPose}=await import(/* @vite-ignore */ path);
 const three='/node_modules/.vite/deps/three.js';const T=await import(/* @vite-ignore */ three);
 const cpu=createCpu((w:number,h:number,d:number,c:number)=>new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c})),()=>{});
 const g=cpu.getObjectByName('CPU substrate').geometry;g.computeBoundingBox();
 const b=g.boundingBox;const marker=cpu.getObjectByName('Orientation marker');
 return {w:b.max.x-b.min.x,d:b.max.z-b.min.z,marker:[marker.position.x,marker.position.z],start:cpuPose(0),open:cpuPose(.4),seated:cpuPose(.7),end:cpuPose(1)};
 });
 expect(r.w).toBeCloseTo(.375);expect(r.d).toBeCloseTo(.45);expect(r.marker[0]).toBeLessThan(0);expect(r.marker[1]).toBeLessThan(0);
 expect(r.open.bracket).toBeLessThan(-1);expect(r.seated.height).toBeCloseTo(r.end.height);expect(r.end.bracket).toBeCloseTo(0);expect(r.end.lever).toBeCloseTo(0);
});
test('CPU assembly reset and shared motherboard anchor',async({page})=>{
 await page.goto('/');
 const r=await page.evaluate(async()=>{
 const path='/src/engine/scene.ts';const {mountScene}=await import(/* @vite-ignore */ path);
 const host=document.createElement('div');host.style.cssText='position:fixed;inset:0;z-index:999';document.body.append(host);
 let count=0,board:any,cpu:any,ret:any;
 const dispose=mountScene(host,()=>count,(scene:any,camera:any)=>{board=scene.getObjectByName('ASUS TUF Z790 motherboard');cpu=board.getObjectByName('assembly-part-0');ret=board.getObjectByName('CPU retention mechanism');camera.position.set(1.6,2.5,1.9);camera.lookAt(-.35,.65,-.82);});
 const wait=(ms:number)=>new Promise(r=>setTimeout(r,ms));
 await wait(100);count=1;await wait(250);count=0;await wait(1500);const reset=cpu.position.y;
 count=1;await wait(1600);const seated=cpu.position.y;count=5;await wait(900);
 const result={reset,seated,parent:cpu.parent===board,aligned:cpu.position.x===ret.position.x&&cpu.position.z===ret.position.z,instances:board.children.filter((x:any)=>x.name==='assembly-part-0').length};
 dispose();host.remove();return result;
 });
 expect(r.reset).toBeGreaterThan(.6);expect(r.seated).toBeLessThan(.1);expect(r.parent).toBe(true);expect(r.aligned).toBe(true);expect(r.instances).toBe(1);
});

test('capture CPU mechanical poses',async({page})=>{
 await page.setViewportSize({width:640,height:480});
 await page.route('**/cpu-capture.html',r=>r.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));
 await page.goto('/cpu-capture.html');
 await page.evaluate(async()=>{
 const path='/src/engine/scene.ts';const {mountScene}=await import(/* @vite-ignore */ path);
 const model='/src/engine/models/cpu.ts';const {cpuPose}=await import(/* @vite-ignore */ model);
 const host=document.createElement('div');host.id='cpu-reference';host.style.cssText='position:fixed;inset:0;z-index:999';document.body.append(host);
 const dispose=mountScene(host,()=>0,(scene:any,camera:any)=>{
 const board=scene.getObjectByName('ASUS TUF Z790 motherboard');const cpu=board.getObjectByName('assembly-part-0');const ret=board.getObjectByName('CPU retention mechanism');
 const p=cpuPose(Number(host.dataset.progress==="empty"?0:host.dataset.progress||0));cpu.position.y=p.height;cpu.visible=host.dataset.progress!=='empty';ret.getObjectByName('retention bracket').rotation.x=p.bracket;ret.getObjectByName('retention lever').rotation.x=p.lever;
 camera.position.set(.9,1.8,.8);camera.lookAt(-.35,.75,-.82);host.dataset.rendered=host.dataset.progress||'';
 });
 window.addEventListener('pagehide',dispose,{once:true});
 });
 const host=page.locator('#cpu-reference');
 for(const [name,p] of [['empty','empty'],['released','.15'],['open','.35'],['aligned','.4'],['seated','.65'],['closed','.85'],['locked','1']]){
 await host.evaluate((el,v)=>el.dataset.progress=v,p);await expect(host).toHaveAttribute('data-rendered',p);await host.screenshot({path:'test-results/cpu-'+name+'.png'});
 }
});
