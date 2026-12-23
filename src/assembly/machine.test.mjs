import test from 'node:test';
import assert from 'node:assert/strict';
import {initialAssembly,transition} from './machine.mjs';
const send=(s,type)=>transition(s,{type});
const settle=s=>transition(s,{type:'settled',revision:s.revision});
test('one transition per click and rapid input lock',()=>{
 const s=send(initialAssembly,'next');assert.equal(s.count,1);assert.equal(s.phase,'installing');
 assert.equal(send(s,'next'),s);assert.equal(send(s,'back'),s);
 assert.equal(send(settle(s),'next').count,2);
});
test('bounds and reverse',()=>{
 let s=initialAssembly;assert.equal(send(s,'back'),s);
 for(let i=0;i<7;i++)s=settle(send(s,'next'));
 assert.equal(s.count,7);assert.equal(send(s,'next'),s);
 for(let i=0;i<7;i++)s=settle(send(s,'back'));
 assert.equal(s.count,0);assert.equal(send(s,'back'),s);
});
test('reset interrupts transition and rejects stale completion',()=>{
 const s=send(initialAssembly,'next'),r=send(s,'reset');
 assert.equal(r.count,0);assert.equal(r.phase,'resetting');
 assert.equal(transition(r,{type:'settled',revision:s.revision}),r);
 assert.equal(send(r,'next'),r);assert.equal(send(r,'reset'),r);
 assert.equal(settle(r).phase,'idle');
});
