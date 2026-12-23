import {test,expect} from '@playwright/test';
test('chassis paths align before descent and retain exact anchors',async({page})=>{
 await page.goto('/');
 const result=await page.evaluate(async()=>{
 const path='/src/engine/installation.ts';const {boardPose,psuPose,gpuPose}=await import(/* @vite-ignore */ path);
 return {start:[boardPose(0),psuPose(0),gpuPose(0)],aligned:[psuPose(.25),gpuPose(.25)],end:[boardPose(1),psuPose(1),gpuPose(1)]};
 });
 expect(result.start[0].y).toBeCloseTo(.43);
 expect(result.aligned[0]).toEqual({x:0,y:4.75,z:0});
 expect(result.aligned[1]).toEqual({x:0,y:4.9,z:0});
 for(const p of result.end)expect(p).toEqual({x:0,y:0,z:0});
});
test('capture sequential chassis installation',async({page})=>{
 await page.setViewportSize({width:800,height:600});
 await page.goto('/');
 const next=page.getByRole('button',{name:'Assemble next'}),status=page.getByRole('status');
 for(let i=0;i<4;i++){await next.click();await expect(status).toHaveText('Ready');}
 for(const name of ['board','psu','gpu']){
 await next.click();await expect(status).toHaveText('Ready');
 await page.locator('.scene canvas').screenshot({path:'test-results/chassis-path-'+name+'.png'});
 }
});
test('reverse chassis installation with normal motion',async({page})=>{
 await page.setViewportSize({width:800,height:600});
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 const next=page.getByRole('button',{name:'Assemble next'}),back=page.getByRole('button',{name:'Disassemble'}),status=page.getByRole('status');
 for(let i=0;i<7;i++){await next.click();await expect(status).toHaveText('Ready');}
 await page.getByRole('checkbox',{name:'Reduced motion'}).uncheck();
 for(let i=6;i>=4;i--){await back.click();await expect(status).toHaveText('Ready');await expect(page.locator('progress')).toHaveAttribute('value',String(i));}
});
test('sample actual chassis approach and mounting clearance',async({page})=>{
 await page.setViewportSize({width:800,height:600});
 await page.route('**/chassis-motion.html',r=>r.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));
 await page.goto('/chassis-motion.html');
 await page.evaluate(async()=>{
 const path='/src/engine/scene.ts';const {mountScene}=await import(/* @vite-ignore */ path);
 const host=document.createElement('div');host.id='motion';host.style.cssText='position:fixed;inset:0';document.body.append(host);
 const dispose=mountScene(host,()=>Number(host.dataset.count||4),(scene:any,camera:any)=>{
 const board=scene.getObjectByName('ASUS TUF Z790 motherboard'),psu=scene.getObjectByName('assembly-part-5'),gpu=board.getObjectByName('assembly-part-6');
 const samples=JSON.parse(host.dataset.samples||'[]');
 const count=Number(host.dataset.count||4);
 const m=count===5?board:count===6?psu:gpu;
 if(count>=5&&samples.length<300){samples.push([m.position.x,m.position.y,m.position.z]);host.dataset.samples=JSON.stringify(samples);}
 host.dataset.pose=JSON.stringify({board:board.position.y,psu:psu.position.y,gpu:gpu.position.y,attached:[0,1,2,3,6].every(i=>board.getObjectByName('assembly-part-'+i).parent===board)});
 camera.position.set(5,5.8,7.5);camera.lookAt(.4,.8,.5);
 });
 window.addEventListener('pagehide',dispose,{once:true});
 });
 const host=page.locator('#motion');const read=async()=>JSON.parse((await host.getAttribute('data-pose'))!);
 for(const [count,key,end] of [[5,'board',.22],[6,'psu',.15],[7,'gpu',.09]] as const){
 await host.evaluate((el,v)=>{el.dataset.samples='[]';el.dataset.count=String(v)},count);
 await expect.poll(async()=> (await read())[key]).toBeCloseTo(end,3);
 const samples=JSON.parse((await host.getAttribute('data-samples'))!);
 expect(samples.length).toBeGreaterThan(1);expect(samples.every((p:number[])=>p[1]>=end-.00001)).toBe(true);
 expect((await read()).attached).toBe(true);
 await host.screenshot({path:'test-results/chassis-motion-'+key+'.png'});
 }
});
