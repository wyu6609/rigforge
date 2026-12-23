import {test,expect} from '@playwright/test';
test('completion and noninteractive wiring appear only after settlement',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 const next=page.getByRole('button',{name:'Assemble next'}),status=page.getByRole('status'),overview=page.getByRole('region',{name:'Completed build overview'});
 await expect(overview).toHaveCount(0);
 for(let i=0;i<6;i++){await next.click();await expect(status).toHaveText('Ready');}
 await page.getByRole('checkbox',{name:'Reduced motion'}).uncheck();
 await next.click();await expect(overview).toHaveCount(0);
 await expect(status).toHaveText('Ready');await expect(overview).toBeVisible();
 await expect(overview).toContainText('Noninteractive schematic');await expect(overview).toContainText('No real POST');
 await expect(overview.getByRole('img')).toBeVisible();await expect(overview.getByRole('button')).toHaveCount(0);
 await page.screenshot({path:'test-results/completion-desktop.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'test-results/completion-mobile.png',fullPage:true});
 await page.getByRole('button',{name:'Disassemble'}).click();await expect(overview).toHaveCount(0);await expect(status).toHaveText('Ready');
 await next.click();await expect(overview).toBeVisible();await page.getByRole('button',{name:'Reset'}).click();await expect(overview).toHaveCount(0);await expect(status).toHaveText('Ready');
});
