import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cables,diagnose} from './post.mjs';
import {evaluateCompatibility,referenceBuild} from './compatibility.mjs';
const connected=Object.fromEntries(cables.map(c=>[c,c]));
const valid={...referenceBuild,caseCoolerLimit:190,gpuLength:300,caseGpuLimit:330,psuWatts:850,gpuPowerAvailable:true};
test('deterministic connector faults and recovery',()=>{const c=evaluateCompatibility(valid);assert.equal(diagnose({},c).faults.length,5);assert.equal(diagnose({...connected,EPS:'GPU'},c).status,'fail');assert.equal(diagnose(connected,c).status,'pass');});
test('compatibility conflicts and unknowns propagate',()=>{assert.equal(diagnose(connected,evaluateCompatibility(referenceBuild)).status,'unknown');assert.equal(diagnose(connected,evaluateCompatibility({...valid,cpuSocket:'AM5'})).status,'fail');});
