import {test,expect} from '@playwright/test';
test('component approach paths and final anchors',async({page})=>{
 await page.goto('/');
 const r=await page.evaluate(async()=>{
 const path='/src/engine/installation.ts';const {memoryPose,ssdPose,coolerPose}=await import(/* @vite-ignore */ path);
 const m=memoryPose(.75),s=ssdPose(.65),c=coolerPose(.82);
 return {m,s,c,end:[memoryPose(1),ssdPose(1),coolerPose(1)],start:[memoryPose(0),ssdPose(0),coolerPose(0)]};
 });
 expect(r.m.a).toBe(0);expect(r.m.b).toBeGreaterThan(0);
 expect(r.s.angle).toBeCloseTo(Math.PI/6);expect(r.s.y-.8015/2*Math.sin(r.s.angle)).toBeCloseTo(0);
 expect(r.c.height).toBe(0);expect(r.c.screw).toBe(0);
 expect(r.end[0]).toEqual({height:0,a:0,b:0});expect(r.end[1]).toEqual({angle:0,x:0,y:0});expect(r.end[2]).toEqual({height:0,screw:1});
 expect(r.start[0].height).toBeGreaterThan(3);expect(r.start[1].y).toBeGreaterThan(3);expect(r.start[2].height).toBeGreaterThan(3);
});
test('capture intermediate installation poses',async({page})=>{
 await page.setViewportSize({width:800,height:600});
 await page.route('**/install-check.html',r=>r.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));
 await page.goto('/install-check.html');
 await page.evaluate(async()=>{
 const path='/src/engine/scene.ts';const {mountScene}=await import(/* @vite-ignore */ path);
 const host=document.createElement('div');host.id='install-check';host.style.cssText='position:fixed;inset:0';document.body.append(host);
 const dispose=mountScene(host,()=>Number(host.dataset.count||0),(scene:any,camera:any)=>{
 const board=scene.getObjectByName('ASUS TUF Z790 motherboard'),ssd=board.getObjectByName('assembly-part-2'),ram=board.getObjectByName('assembly-part-1'),cooler=board.getObjectByName('assembly-part-3');
 host.dataset.pose=JSON.stringify({ssdAngle:ssd.rotation.z,ssdY:ssd.position.y,ramY:ram.position.y,a:ram.getObjectByName('DIMM A2 module').position.y,b:ram.getObjectByName('DIMM B2 module').position.y,coolerY:cooler.position.y});
 camera.position.set(2.8,3.6,3.7);camera.lookAt(-.3,1.2,-.6);
 });
 window.addEventListener('pagehide',dispose,{once:true});
 });
 const host=page.locator('#install-check');const read=async()=>JSON.parse((await host.getAttribute('data-pose'))!);
 await host.evaluate(el=>el.dataset.count='2');await expect.poll(async()=> (await read()).ramY).toBeCloseTo(.075);
 await host.screenshot({path:'test-results/install-ram.png'});
 await host.evaluate(el=>el.dataset.count='3');await expect.poll(async()=> (await read()).ssdY).toBeCloseTo(.04);
 await host.screenshot({path:'test-results/install-ssd.png'});
 await host.evaluate(el=>el.dataset.count='4');await expect.poll(async()=> (await read()).coolerY).toBeCloseTo(.0955);
 await host.screenshot({path:'test-results/install-cooler.png'});
 await host.evaluate(el=>el.dataset.count='2');await expect.poll(async()=> (await read()).ssdY).toBeGreaterThan(3);
 expect((await read()).ssdAngle).toBeCloseTo(Math.PI/6);
});
