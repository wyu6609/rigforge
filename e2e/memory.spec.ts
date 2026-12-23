import {test,expect} from '@playwright/test';
test('RAM pair and SSD align to board and reverse',async({page})=>{
 await page.setViewportSize({width:800,height:600});
 await page.route('**/memory-check.html',r=>r.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));
 await page.goto('/memory-check.html');
 await page.evaluate(async()=>{
 const path='/src/engine/scene.ts';const {mountScene}=await import(/* @vite-ignore */ path);
 const host=document.createElement('div');host.id='memory-check';host.style.cssText='position:fixed;inset:0';document.body.append(host);
 const dispose=mountScene(host,()=>Number(host.dataset.count||0),(scene:any,camera:any)=>{
 const board=scene.getObjectByName('ASUS TUF Z790 motherboard'),ram=board.getObjectByName('assembly-part-1'),ssd=board.getObjectByName('assembly-part-2');
 const a=ram.getObjectByName('DIMM A2 module'),b=ram.getObjectByName('DIMM B2 module');
 const pcb=ssd.getObjectByName('SSD PCB');pcb.geometry.computeBoundingBox();const bounds=pcb.geometry.boundingBox;
 host.dataset.result=JSON.stringify({a:a.position.x,b:b.position.x,z:a.position.z,ramY:ram.position.y,ssdY:ssd.position.y,ssdX:ssd.position.x,ssdZ:ssd.position.z,length:bounds.max.x-bounds.min.x,width:bounds.max.z-bounds.min.z,modules:ram.children.length,attached:ram.parent===board&&ssd.parent===board});
 camera.position.set(1.7,2.8,2.4);camera.lookAt(0,.65,-.5);
 });
 window.addEventListener('pagehide',dispose,{once:true});
 });
 const host=page.locator('#memory-check');
 const read=async()=>JSON.parse((await host.getAttribute('data-result'))!);
 await host.evaluate(el=>el.dataset.count='3');
 await expect.poll(async()=> (await read()).ramY).toBeLessThan(.085);
 await expect.poll(async()=> (await read()).ssdY).toBeLessThan(.05);
 const r=await read();expect(r.a).toBeCloseTo(.4);expect(r.b).toBeCloseTo(.62);expect(r.z).toBeCloseTo(-.74);expect(r.ssdX).toBeCloseTo(-.12);expect(r.ssdZ).toBeCloseTo(-.22);expect(r.length).toBeCloseTo(.8015);expect(r.width).toBeCloseTo(.2215);expect(r.modules).toBe(2);expect(r.attached).toBe(true);
 await host.screenshot({path:'test-results/memory-installed.png'});
 await host.evaluate(el=>el.dataset.count='0');await expect.poll(async()=> (await read()).ramY).toBeGreaterThan(3);await expect.poll(async()=> (await read()).ssdY).toBeGreaterThan(3);
});
