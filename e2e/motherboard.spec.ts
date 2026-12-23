import { test, expect } from '@playwright/test';
test('motherboard geometry and mounting anchors', async ({page}) => {
 await page.goto('/');
 const result = await page.evaluate(async () => {
   const path='/src/engine/models/motherboard.ts';
   const {createMotherboard}=await import(/* @vite-ignore */ path);
   const threePath='/node_modules/.vite/deps/three.js';
   const T=await import(/* @vite-ignore */ threePath);
   const board=createMotherboard((w:number,h:number,d:number,c:number)=>new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c})),()=>{});
   const pcb=board.getObjectByName('PCB'); pcb.geometry.computeBoundingBox();
   const b=pcb.geometry.boundingBox;
   return {width:b.max.x-b.min.x,depth:b.max.z-b.min.z,dimms:board.children.filter((x:any)=>/^DIMM [1-4]$/.test(x.name)).length,pcie:board.children.filter((x:any)=>/^PCIe slot/.test(x.name)).length,m2:board.children.filter((x:any)=>/^M.2 connector/.test(x.name)).length,holes:pcb.geometry.parameters.shapes.holes.length};
 });
 expect(result.width).toBeCloseTo(2.44); expect(result.depth).toBeCloseTo(3.05);
 expect(result.dimms).toBe(4); expect(result.pcie).toBe(5); expect(result.m2).toBe(4); expect(result.holes).toBe(9);
});
test('complete assembly and reverse with motherboard present',async({page})=>{
 await page.goto('/'); const next=page.getByRole('button',{name:'Assemble next'});
 for(let i=0;i<7;i++) await next.click();
 await expect(page.locator('progress')).toHaveAttribute('value','7');
 await page.getByRole('button',{name:'Disassemble'}).click();
 await expect(page.locator('progress')).toHaveAttribute('value','6');
 await page.getByRole('button',{name:'Reset'}).click();
 await expect(page.locator('progress')).toHaveAttribute('value','0');
 await page.locator('.scene canvas').screenshot({path:'test-results/motherboard-isometric.png'});
});

test('single motherboard carries installed components and reverses', async ({page})=>{
 await page.goto('/');
 const result=await page.evaluate(async()=>{
  const path='/src/engine/scene.ts'; const {mountScene}=await import(/* @vite-ignore */ path);
  const host=document.createElement('div');host.style.cssText='width:600px;height:600px';document.body.append(host);
  let count=4; let board:any; let instances=0;
  const dispose=mountScene(host,()=>count,(scene:any)=>{board=scene.getObjectByName('ASUS TUF Z790 motherboard');instances=scene.children.filter((x:any)=>x.userData.role==='motherboard').length;});
  const wait=()=>new Promise(r=>setTimeout(r,850));
  await wait(); const start=board.position.y; const cpu=board.getObjectByName('assembly-part-0'); const parent=cpu.parent===board;
  count=5;await wait();const installed=board.position.y;count=4;await wait();const reversed=board.position.y;
  dispose();host.remove();return {start,installed,reversed,parent,instances};
 });
 expect(result.instances).toBe(1);expect(result.parent).toBe(true);expect(result.installed).toBeLessThan(result.start-.2);expect(result.reversed).toBeGreaterThan(result.installed+.2);
});

test('capture motherboard reference views', async ({page})=>{
 await page.goto('/');
 await page.evaluate(async()=>{
 const path='/src/engine/scene.ts';const {mountScene}=await import(/* @vite-ignore */ path);
 const host=document.createElement('div');host.id='reference-view';host.style.cssText='position:fixed;inset:0;background:#111827;z-index:999';document.body.append(host);
 mountScene(host,()=>0,(_scene:any,camera:any)=>{
 const mode=host.dataset.view;
 if(mode==='top') {camera.position.set(0,5,.001);camera.lookAt(0,.65,0);}
 if(mode==='close') {camera.position.set(1.6,2.5,1.9);camera.lookAt(0,.65,-.5);}
 });
 });
 const host=page.locator('#reference-view');
 for(const view of ['top','close']) {await host.evaluate((el,v)=>el.dataset.view=v,view);await page.waitForTimeout(400);await host.screenshot({path:'test-results/motherboard-'+view+'.png'});}
});
