import {test,expect} from '@playwright/test';
test('POST faults, recovery, compatibility and reset on mobile',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.emulateMedia({reducedMotion:'reduce'}); await page.goto('/');
 for(let i=0;i<7;i++){await page.getByRole('button',{name:'Assemble next'}).click();await expect(page.getByRole('status')).toHaveText('Ready');}
 const panel=page.getByRole('region',{name:'Simulated POST diagnostics'});
 await panel.getByRole('button',{name:'Run simulated POST'}).click();
 await expect(panel).toContainText('Missing connection: ATX');
 await panel.getByLabel('ATX cable').selectOption('EPS');
 await panel.getByRole('button',{name:'Run simulated POST'}).click();
 await expect(panel).toContainText('Incorrect connection: ATX');
 for(const c of ['ATX','EPS','GPU','CPU fan','Front panel']) await panel.getByLabel(c+' cable',{exact:true}).selectOption(c);
 await panel.getByRole('button',{name:'Run simulated POST'}).click();
 await expect(panel).toContainText('Simulated POST inconclusive');
 await page.getByLabel('CPU socket').selectOption('AM5');
 await expect(panel).toContainText('Simulated POST failed');
 await page.getByLabel('CPU socket').selectOption('LGA1700');
 await page.getByLabel('Case cooler limit (mm)').fill('190');
 await page.getByLabel('GPU length (mm)').fill('300');
 await page.getByLabel('Case GPU limit (mm)').fill('330');
 await page.getByLabel('PSU capacity (W)').fill('850');
 await page.getByLabel('GPU power connection').selectOption('true');
 await expect(panel).toContainText('Simulated POST passed');
 await page.screenshot({path:'test-results/post-mobile.png',fullPage:true});
 await page.setViewportSize({width:1280,height:900});
 await page.screenshot({path:'test-results/post-desktop.png',fullPage:true});
 await page.getByRole('button',{name:'Reset',exact:true}).click();
 await expect(panel).toHaveCount(0);
});
