import {test,expect} from '@playwright/test';
test('startup, full assembly, reverse and repeat reset',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.goto('./');const next=page.getByRole('button',{name:'Assemble next'}),back=page.getByRole('button',{name:'Disassemble'}),reset=page.getByRole('button',{name:'Reset'}),status=page.getByRole('status'),progress=page.getByRole('progressbar');
 await expect(page.locator('.scene canvas')).toHaveCount(1);await expect(back).toBeDisabled();await expect(reset).toBeDisabled();
 for(let cycle=0;cycle<2;cycle++){
 for(let i=1;i<=7;i++){await next.click();await expect(status).toHaveText('Ready');await expect(progress).toHaveAttribute('value',String(i));}
 await expect(next).toBeDisabled();await expect(page.getByRole('region',{name:'Completed build overview'})).toBeVisible();
 if(cycle===0){await back.click();await expect(status).toHaveText('Ready');await expect(progress).toHaveAttribute('value','6');}
 await reset.click();await expect(status).toHaveText('Ready');await expect(progress).toHaveAttribute('value','0');await expect(back).toBeDisabled();await expect(page.getByRole('region',{name:'Completed build overview'})).toHaveCount(0);
 }
 expect(errors).toEqual([]);
});
test('WebGL unavailable fails safely',async({page})=>{
 await page.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type:string,...args:any[]){if(type.startsWith('webgl'))return null;return (original as any).call(this,type,...args);} as typeof original;});
 await page.goto('./');await expect(page.getByRole('alert')).toContainText('3D rendering unavailable');await expect(page.getByRole('status')).toHaveText('3D unavailable');
 for(const name of ['Assemble next','Disassemble','Reset','Focus current step'])await expect(page.getByRole('button',{name})).toBeDisabled();
 await expect(page.getByRole('progressbar')).toHaveAttribute('value','0');
});
