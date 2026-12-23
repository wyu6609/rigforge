import test from 'node:test';
import assert from 'node:assert/strict';
import {referenceBuild as b,evaluateCompatibility as check} from './compatibility.mjs';
const full={...b,caseCoolerLimit:180,gpuLength:300,caseGpuLimit:300,psuWatts:850,gpuPowerAvailable:true};
test('unknown hardware is not certified compatible',()=>{const r=check(b);assert.equal(r.status,'unknown');assert.equal(r.results.filter(x=>x.status==='unknown').length,4);});
test('all explicit limits inclusive',()=>assert.equal(check(full).status,'pass'));
test('each mismatch independently fails',()=>{for(const [key,value,id] of [['cpuSocket','AM5','socket'],['memory','DDR5','memory'],['modules',5,'slots'],['caseCoolerLimit',179,'cooler'],['caseGpuLimit',299,'gpu'],['psuWatts',849,'power'],['gpuPowerAvailable',false,'connector']]){const r=check({...full,[key]:value});assert.equal(r.status,'fail');assert.equal(r.results.find(x=>x.id===id).status,'fail');}});
test('invalid or absent numeric specifications remain unknown',()=>{for(const v of [null,NaN,Infinity,0,-1])assert.equal(check({...full,psuWatts:v}).status,'unknown');});
