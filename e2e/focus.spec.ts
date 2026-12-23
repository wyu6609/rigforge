import {test,expect} from '@playwright/test';
test('step guidance and reduced motion follow assembly',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 await expect(page.getByRole('checkbox',{name:'Reduced motion'})).toBeChecked();
 await expect(page.getByRole('heading',{name:'CPU',exact:true})).toBeVisible();
 await expect(page.getByLabel('Step guidance')).toContainText('orientation marker');
 await page.getByRole('button',{name:'Assemble next'}).click();
 await expect(page.getByRole('status')).toHaveText('Ready');
 await expect(page.getByRole('heading',{name:'RAM',exact:true})).toBeVisible();
 await expect(page.getByLabel('Step guidance')).toContainText('A2 and B2');
 await page.getByRole('checkbox',{name:'Auto focus'}).uncheck();
 await page.getByRole('button',{name:'Focus current step'}).click();
 await page.screenshot({path:'test-results/focus-ram.png'});
 await page.getByRole('button',{name:'Reset'}).click();
 await expect(page.getByRole('heading',{name:'CPU',exact:true})).toBeVisible();
});
test('focus presets center hardware and widen on narrow viewport',async({page})=>{
 await page.goto('/');
 const result=await page.evaluate(async()=>{
 const path='/src/engine/focus.ts';const {focusPose}=await import(/* @vite-ignore */ path);
 return {cpu:focusPose(0,.65,1.5),ram:focusPose(1,.65,1.5),mobile:focusPose(0,.65,.6)};
 });
 expect(result.cpu.target[0]).toBeCloseTo(-.35);expect(result.ram.target[0]).toBeCloseTo(.51);
 expect(result.mobile.position[0]).toBeGreaterThan(result.cpu.position[0]);
});
