import {test,expect} from '@playwright/test';
test('transition lock rejects rapid input, reset interrupts, reverse unlocks',async({page})=>{
 await page.goto('/');
 const next=page.getByRole('button',{name:'Assemble next'}),back=page.getByRole('button',{name:'Disassemble'}),reset=page.getByRole('button',{name:'Reset'}),progress=page.locator('progress');
 await next.evaluate((el:HTMLButtonElement)=>{for(let i=0;i<10;i++)el.click();});
 await expect(progress).toHaveAttribute('value','1');await expect(next).toBeDisabled();await expect(back).toBeDisabled();
 await reset.click();await expect(progress).toHaveAttribute('value','0');await expect(next).toBeEnabled();await expect(back).toBeDisabled();
 await next.click();await expect(next).toBeEnabled();await back.click();await expect(progress).toHaveAttribute('value','0');await expect(next).toBeEnabled();
 await expect(page.getByRole('status')).toHaveText('Ready');
});
