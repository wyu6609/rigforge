import {test,expect} from '@playwright/test';
test('manual orientation and distance gate, seven snaps and guided mode',async({page})=>{
 // Seven steps with 42+ UI actions and software WebGL on shared CI runners.
 test.setTimeout(60000);
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 const mode=page.getByRole('checkbox',{name:'Manual placement'}),next=page.getByRole('button',{name:'Assemble next'}),snap=page.getByRole('button',{name:'Snap component'}),progress=page.locator('progress');
 await mode.check();await expect(next).toBeDisabled();await snap.click();await expect(progress).toHaveAttribute('value','0');
 const align=async()=>{
 for(let i=0;i<3;i++)await page.getByRole('button',{name:/Rotate 90/}).click();
 await expect(page.getByText(/Outside snap range/)).toBeVisible();
 for(const name of ['X offset','Z offset']){const slider=page.getByRole('slider',{name:new RegExp(name)});await slider.fill('0');}
 await expect(page.getByText('Aligned: ready to snap.')).toBeVisible();
 };
 for(let i=1;i<=7;i++){await align();if(i===1)await page.screenshot({path:'test-results/manual-aligned.png',fullPage:true});await snap.click();await expect(page.getByRole('status')).toHaveText('Ready');await expect(progress).toHaveAttribute('value',String(i));}
 await expect(page.getByRole('region',{name:'Completed build overview'})).toBeVisible();
 await page.getByRole('button',{name:'Reset'}).click();await expect(page.getByRole('status')).toHaveText('Ready');await mode.uncheck();await next.click();await expect(progress).toHaveAttribute('value','1');
});
test('drag updates manual offsets in the actual scene',async({page})=>{
 await page.setViewportSize({width:1000,height:700});
 await page.route('**/manual-check.html',r=>r.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));
 await page.goto('/manual-check.html');
 await page.evaluate(async()=>{
 const path='/src/engine/scene.ts',three='/node_modules/.vite/deps/three.js';
 const {mountScene}=await import(/* @vite-ignore */ path),T=await import(/* @vite-ignore */ three);
 const host=document.createElement('div');host.id='manual-check';host.style.cssText='position:fixed;inset:0';document.body.append(host);
 const placement={x:30,z:20,rotation:90};
 const dispose=mountScene(host,()=>0,(scene:any,camera:any)=>{
 const cpu=scene.getObjectByName('assembly-part-0');scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
 const p=cpu.getWorldPosition(new T.Vector3()).project(camera);host.dataset.point=JSON.stringify([(p.x+1)*host.clientWidth/2,(1-p.y)*host.clientHeight/2]);
 },undefined,()=>({step:0,enabled:true,reduced:true,revision:0}),()=>({enabled:true,placement}),(x:number,z:number)=>{placement.x=x;placement.z=z;host.dataset.drag=JSON.stringify([x,z]);});
 window.addEventListener('pagehide',dispose,{once:true});
 });
 const host=page.locator('#manual-check');await expect(host).toHaveAttribute('data-point',/\[/);await page.waitForTimeout(200);
 const [x,y]=JSON.parse((await host.getAttribute('data-point'))!);await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x+40,y+15,{steps:5});await page.mouse.up();
 await expect(host).toHaveAttribute('data-drag',/\[/);expect(JSON.parse((await host.getAttribute('data-drag'))!)).not.toEqual([30,20]);
});
test('mobile touch controls snap without horizontal overflow',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 try{
 const page=await context.newPage();await page.goto('/');
 await page.getByRole('checkbox',{name:'Manual placement'}).check();
 for(let i=0;i<3;i++)await page.getByRole('button',{name:/Rotate 90/}).tap();
 for(const name of ['X offset','Z offset'])await page.getByRole('slider',{name:new RegExp(name)}).fill('0');
 await page.getByRole('button',{name:'Snap component'}).tap();
 await expect(page.locator('progress')).toHaveAttribute('value','1');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 await page.screenshot({path:'test-results/manual-mobile.png',fullPage:true});
 }finally{await context.close();}
});
