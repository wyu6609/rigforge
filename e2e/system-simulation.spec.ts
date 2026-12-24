import {test,expect} from '@playwright/test';
test('BIOS inventory, boot settings, Windows stages and thermal estimates',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 for(let i=0;i<7;i++){await page.getByRole('button',{name:'Assemble next'}).click();await expect(page.getByRole('status')).toHaveText('Ready');}
 const bios=page.getByRole('region',{name:'Mock BIOS'});
 await expect(bios).toContainText('Hardware inventory');await expect(bios).toContainText('LGA1700');
 await bios.getByLabel('Boot priority').selectOption('SSD');await expect(bios).toContainText('Boot order: SSD');
 await bios.getByRole('button',{name:'Restore BIOS defaults'}).click();await expect(bios).toContainText('Boot order: Virtual installer');
 const setup=page.getByRole('region',{name:'Simulated Windows setup'});
 for(let i=0;i<5;i++)await setup.getByRole('button',{name:/Boot virtual installer|Continue setup/}).click();
 await expect(setup).toContainText('Simulated desktop ready');
 await setup.getByRole('button',{name:'Restart setup'}).click();await expect(setup).toContainText('Ready to boot virtual installer');
 const thermal=page.getByRole('region',{name:'Thermal estimates'});
 await expect(thermal).toContainText('SIMULATED ESTIMATES');
 await thermal.getByLabel('CPU workload').fill('100');await thermal.getByLabel('Cooling profile').selectOption('enhanced');
 await thermal.getByRole('button',{name:'Record estimate'}).click();await expect(thermal).toContainText('Recent estimates: #1');
 await page.screenshot({path:'test-results/system-simulation-desktop.png',fullPage:true});
 await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 await page.screenshot({path:'test-results/system-simulation-mobile.png',fullPage:true});
});
