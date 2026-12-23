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
test('all reachable phases and counts preserve invariants',()=>{
 const queue=[initialAssembly],seen=new Set();
 while(queue.length){
  const s=queue.shift(),key=s.count+':'+s.phase;
  if(seen.has(key))continue;seen.add(key);
  for(const e of [{type:'next'},{type:'back'},{type:'reset'},{type:'settled',revision:s.revision},{type:'settled',revision:s.revision-1}]){
   const n=transition(s,e);
   assert.ok(Number.isInteger(n.count)&&n.count>=0&&n.count<=7);
   assert.ok(n.revision>=s.revision);
   if(e.type==='settled'&&e.revision!==s.revision)assert.equal(n,s);
   if(s.phase!=='idle'&&['next','back'].includes(e.type))assert.equal(n,s);
   if(e.type==='reset')assert.equal(n.count,0);
   queue.push(n);
  }
 }
 assert.equal(seen.size,23);
});
test('duplicate settlement is idempotent and cannot unlock later transition',()=>{
 const a=send(initialAssembly,'next'),b=settle(a),c=send(b,'next');
 assert.equal(settle(b),b);
 assert.equal(transition(c,{type:'settled',revision:a.revision}),c);
 assert.equal(settle(c).phase,'idle');
});
