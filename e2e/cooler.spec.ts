import {test,expect} from '@playwright/test';
test('cooler mounts on CPU, clears RAM and reverses',async({page})=>{
 await page.setViewportSize({width:800,height:600});
 await page.route('**/cooler-check.html',r=>r.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));
 await page.goto('/cooler-check.html');
 await page.evaluate(async()=>{
 const path='/src/engine/scene.ts';const {mountScene}=await import(/* @vite-ignore */ path);
 const three='/node_modules/.vite/deps/three.js';const T=await import(/* @vite-ignore */ three);
 const host=document.createElement('div');host.id='cooler-check';host.style.cssText='position:fixed;inset:0';document.body.append(host);
 const dispose=mountScene(host,()=>Number(host.dataset.count||0),(scene:any,camera:any)=>{
 const board=scene.getObjectByName('ASUS TUF Z790 motherboard'),cooler=board.getObjectByName('assembly-part-3'),ram=board.getObjectByName('assembly-part-1');
 const front=cooler.getObjectByName('Front fan'),center=cooler.getObjectByName('Center fan');
 const fanBounds=new T.Box3().setFromObject(front),ramBounds=new T.Box3().setFromObject(ram);
 host.dataset.result=JSON.stringify({y:cooler.position.y,x:cooler.position.x,z:cooler.position.z,attached:cooler.parent===board,ramY:ram.position.y,ramB:ram.getObjectByName("DIMM B2 module").position.y,clearance:fanBounds.min.y-ramBounds.max.y,airflow:front.userData.airflow,center:center.userData.airflow,pipes:cooler.children.filter((x:any)=>x.name==='Heatpipe').length});
 camera.position.set(2.8,3.6,3.7);camera.lookAt(-.3,1.2,-.6);
 });
 window.addEventListener('pagehide',dispose,{once:true});
 });
 const host=page.locator('#cooler-check');const read=async()=>JSON.parse((await host.getAttribute('data-result'))!);
 await host.evaluate(el=>el.dataset.count='3');
 await expect.poll(async()=> (await read()).ramY).toBeCloseTo(.075);
 await expect.poll(async()=> (await read()).ramB).toBe(0);
 await host.evaluate(el=>el.dataset.count='4');await expect.poll(async()=> (await read()).y).toBeLessThan(.105);
 const r=await read();expect(r.x).toBeCloseTo(-.35);expect(r.z).toBeCloseTo(-.82);expect(r.attached).toBe(true);expect(r.clearance).toBeGreaterThan(0);expect(r.airflow).toEqual([-1,0,0]);expect(r.center).toEqual(r.airflow);expect(r.pipes).toBe(8);
 await host.screenshot({path:'test-results/cooler-installed.png'});
 await host.evaluate(el=>el.dataset.count='3');await expect.poll(async()=> (await read()).y).toBeGreaterThan(3);
});
