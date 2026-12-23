import {test,expect} from '@playwright/test';
test('desktop keyboard navigation and camera orbit',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.setViewportSize({width:1280,height:800});await page.goto('/');
 const view=page.getByRole('region',{name:'Interactive 3D assembly view'});
 await expect(view).toBeVisible();await page.keyboard.press('Tab');await expect(view).toBeFocused();
 const before=await view.screenshot();await page.keyboard.press('ArrowRight');await page.waitForTimeout(150);expect((await view.screenshot()).equals(before)).toBe(false);
 await page.keyboard.press('Tab');await expect(page.getByRole('checkbox',{name:'Auto focus'})).toBeFocused();
 await page.keyboard.press('Tab');await expect(page.getByRole('checkbox',{name:'Reduced motion'})).toBeFocused();
 await page.keyboard.press('Tab');await expect(page.getByRole('button',{name:'Focus current step'})).toBeFocused();
 await page.keyboard.press('Tab');await expect(page.getByRole('button',{name:'Assemble next'})).toBeFocused();await page.keyboard.press('Enter');
 await expect(page.getByRole('progressbar',{name:'Assembly progress'})).toHaveAttribute('value','1');
 await expect(page.getByRole('status')).toHaveText('Ready');
 await expect(page.locator('[aria-current="step"]')).toHaveText('RAM');
 await page.screenshot({path:'test-results/accessibility-desktop.png',fullPage:true});
});
test('390px touch layout, targets and reduced motion',async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 try{
 const page=await context.newPage();await page.goto('/');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 const next=page.getByRole('button',{name:'Assemble next'});expect((await next.boundingBox())!.height).toBeGreaterThanOrEqual(44);
 await expect(page.getByRole('checkbox',{name:'Reduced motion'})).toBeChecked();
 await next.tap();await expect(page.getByRole('status')).toHaveText('Ready');await expect(page.locator('progress')).toHaveAttribute('value','1');
 await page.getByRole('button',{name:'Reset'}).tap();await expect(page.locator('progress')).toHaveAttribute('value','0');
 await page.screenshot({path:'test-results/accessibility-mobile.png',fullPage:true});
 }finally{await context.close();}
});
