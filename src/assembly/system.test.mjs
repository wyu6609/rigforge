import {test} from 'node:test';
import assert from 'node:assert/strict';
import {defaultBios,updateBootOrder,installStages,nextInstallStage,resetInstall,estimateThermals} from './system.mjs';
test('BIOS boot priority moves selected device to first without duplicates',()=>{assert.deepEqual(updateBootOrder(defaultBios.bootOrder,'SSD'),['SSD','Virtual installer']);});
test('installation stages advance deterministically and stop at completion',()=>{let n=-1;for(let i=0;i<installStages.length+2;i++)n=nextInstallStage(n);assert.equal(n,installStages.length-1);assert.equal(resetInstall(),-1);});
test('thermal estimates are deterministic, bounded and respond to cooling and fan',()=>{const a=estimateThermals({cpuLoad:100,gpuLoad:100,fan:0,ambient:22});const b=estimateThermals({cpuLoad:100,gpuLoad:100,fan:100,ambient:22,cooling:'enhanced'});assert.ok(a.cpu>=22&&a.cpu<130&&a.gpu<130);assert.ok(b.cpu<a.cpu&&b.gpu<a.gpu);assert.equal(estimateThermals({cpuLoad:1000}).cpu,estimateThermals({cpuLoad:100}).cpu);});
test('thermal model handles missing and invalid values safely',()=>{const t=estimateThermals({cpuLoad:NaN,gpuLoad:Infinity,ambient:NaN});assert.ok(Number.isFinite(t.cpu)&&Number.isFinite(t.gpu));assert.equal(t.label,'Simulated estimate only');});
