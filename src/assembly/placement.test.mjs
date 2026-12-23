import test from 'node:test';
import assert from 'node:assert/strict';
import {checkPlacement,initialPlacement} from './placement.mjs';
test('manual snap requires orientation and distance',()=>{
 assert.match(checkPlacement(initialPlacement),/orientation/);
 assert.match(checkPlacement({x:6,z:0,rotation:0}),/Outside/);
 assert.match(checkPlacement({x:4,z:4,rotation:0}),/Outside/);
 assert.match(checkPlacement({x:3,z:4,rotation:355}),/ready/);
 assert.match(checkPlacement({x:0,z:0,rotation:90}),/orientation/);
 assert.match(checkPlacement({x:0,z:0,rotation:360}),/ready/);
 assert.match(checkPlacement({x:NaN,z:0,rotation:0}),/Invalid/);
});
