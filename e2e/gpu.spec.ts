import {test,expect} from '@playwright/test';
test('generic GPU aligns to primary PCIe slot and reverses',async({page})=>{
 await page.setViewportSize({width:800,height:600});
 await page.route('**/gpu-check.html',r=>r.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));
 await page.goto('/gpu-check.html');
 await page.evaluate(async()=>{
 const path='/src/engine/scene.ts';const {mountScene}=await import(/* @vite-ignore */ path);
 const host=document.createElement('div');host.id='gpu-check';host.style.cssText='position:fixed;inset:0';document.body.append(host);
 const dispose=mountScene(host,()=>Number(host.dataset.count||0),(scene:any,camera:any)=>{
 const board=scene.getObjectByName('ASUS TUF Z790 motherboard'),gpu=board.getObjectByName('assembly-part-6'),slot=board.getObjectByName('PCIe slot 1');
 const bracket=gpu.getObjectByName('Rear IO bracket'),edges=gpu.children.filter((m:any)=>m.name==='PCIe edge contacts');
 host.dataset.result=JSON.stringify({y:gpu.position.y,x:gpu.position.x,z:gpu.position.z,slotX:slot.position.x,slotZ:slot.position.z,attached:gpu.parent===board,variant:gpu.userData.variant,fans:gpu.children.filter((m:any)=>m.name.startsWith('GPU fan')).length,bracket:bracket.position.x,edges:edges.length});
 camera.position.set(3.8,3.5,5);camera.lookAt(.1,.9,0);
 });
 window.addEventListener('pagehide',dispose,{once:true});
 });
 const host=page.locator('#gpu-check');const read=async()=>JSON.parse((await host.getAttribute('data-result'))!);
 await host.evaluate(el=>el.dataset.count='7');await expect.poll(async()=> (await read()).y).toBeLessThan(.1);
 const r=await read();expect(r.x).toBeCloseTo(r.slotX);expect(r.z).toBeCloseTo(r.slotZ);expect(r.attached).toBe(true);expect(r.variant).toContain('placeholder');expect(r.fans).toBe(3);expect(r.bracket).toBeCloseTo(-.87);expect(r.edges).toBe(2);
 await host.screenshot({path:'test-results/gpu-installed.png'});
 await host.evaluate(el=>el.dataset.count='6');await expect.poll(async()=> (await read()).y).toBeGreaterThan(3);
});
