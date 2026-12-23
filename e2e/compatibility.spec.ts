import {test,expect} from '@playwright/test';
test('compatibility feedback and independent assembly',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 const panel=page.getByRole('region',{name:'Hardware compatibility'});
 await expect(panel).toContainText('Compatibility incomplete');
 await panel.getByLabel('CPU socket').selectOption('AM5');await expect(panel).toContainText('Compatibility conflict');
 await panel.getByLabel('CPU socket').selectOption('LGA1700');
 await panel.getByLabel('Memory generation').selectOption('DDR5');await expect(panel).toContainText('Memory generation mismatch');
 await panel.getByLabel('Memory generation').selectOption('DDR4');
 for(const [name,value] of [['Case cooler limit (mm)','180'],['GPU length (mm)','300'],['Case GPU limit (mm)','300'],['PSU capacity (W)','850']])await panel.getByLabel(name,{exact:true}).fill(value);
 await panel.getByLabel('GPU power connection').selectOption('true');await expect(panel).toContainText('All listed checks passed');
 await panel.getByLabel('PSU capacity (W)').fill('750');await expect(panel).toContainText('Compatibility conflict');
 await page.screenshot({path:'test-results/compatibility.png',fullPage:true});
 await panel.getByRole('button',{name:'Restore reference inputs'}).click();await expect(panel).toContainText('Compatibility incomplete');
 await page.getByRole('button',{name:'Assemble next'}).click();await expect(page.locator('progress')).toHaveAttribute('value','1');
 await page.getByRole('checkbox',{name:'Manual placement'}).check();await expect(page.getByRole('button',{name:'Snap component'})).toBeVisible();
});
test('compatibility panel fits mobile viewport',async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/');
 const panel=page.getByRole('region',{name:'Hardware compatibility'});
 await panel.getByLabel('Case cooler limit (mm)').fill('170');await expect(panel).toContainText('Compatibility conflict');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 await panel.screenshot({path:'test-results/compatibility-mobile.png'});
});
