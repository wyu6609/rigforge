import {test,expect} from '@playwright/test';
test('chassis standoffs, expansion slots, fans and PSU bay',async({page})=>{
 await page.setViewportSize({width:800,height:600});
 await page.route('**/chassis-check.html',r=>r.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));
 await page.goto('/chassis-check.html');
 await page.evaluate(async()=>{
 const path='/src/engine/scene.ts';const {mountScene}=await import(/* @vite-ignore */ path);
 const host=document.createElement('div');host.id='chassis-check';host.style.cssText='position:fixed;inset:0';document.body.append(host);
 const dispose=mountScene(host,()=>Number(host.dataset.count||0),(scene:any,camera:any)=>{
 const board=scene.getObjectByName('ASUS TUF Z790 motherboard'),chassis=scene.getObjectByName('Generic ATX chassis'),frame=chassis.getObjectByName('Open chassis frame'),psu=scene.getObjectByName('assembly-part-5');
 const standoffs=chassis.children.filter((m:any)=>m.name==='Chassis standoff'),holes=board.children.filter((m:any)=>m.name==='Mounting ring');
 host.dataset.result=JSON.stringify({boardY:board.position.y,psuY:psu.position.y,psuX:psu.position.x,psuZ:psu.position.z,standoffs:standoffs.length,aligned:holes.every((h:any)=>standoffs.some((m:any)=>Math.abs(m.position.x-h.position.x)<.001&&Math.abs(m.position.z-h.position.z)<.001)),slots:frame.children.filter((m:any)=>m.name==='Expansion slot rail').length,fans:frame.children.filter((m:any)=>m.isGroup&&m.name.includes('fan')).length,visible:frame.visible});
 camera.position.set(5,5.8,7.5);camera.lookAt(.4,.8,.5);
 });
 window.addEventListener('pagehide',dispose,{once:true});
 });
 const host=page.locator('#chassis-check');const read=async()=>JSON.parse((await host.getAttribute('data-result'))!);
 await host.evaluate(el=>el.dataset.count='7');await expect.poll(async()=> (await read()).psuY).toBeLessThan(.16);
 const r=await read();expect(r.boardY).toBeCloseTo(.22);expect(r.psuX).toBeCloseTo(-.55);expect(r.psuZ).toBeCloseTo(2.15);expect(r.standoffs).toBe(9);expect(r.aligned).toBe(true);expect(r.slots).toBe(7);expect(r.fans).toBe(4);expect(r.visible).toBe(true);
 await host.screenshot({path:'test-results/chassis-installed.png'});
 await host.evaluate(el=>el.dataset.count='0');await expect.poll(async()=> (await read()).boardY).toBeGreaterThan(.6);expect((await read()).visible).toBe(false);
});
