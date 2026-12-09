'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {simulate}=require('../js/npc-simulation.js');

test('citizen groups add up to total population',()=>{
  const s=simulate({},25000,10,{education:70,employment:82});
  assert.equal(s.children+s.students+s.labourForce+s.dependents,s.population);
  assert.ok(s.employed<=s.labourForce);
  assert.ok(s.unemployed>=0);
});
test('daily schedule always accounts for every citizen',()=>{
  for(let hour=0;hour<24;hour++){
    const s=simulate({},12345,hour,{education:50,employment:65});
    assert.equal(Object.values(s.activity).reduce((a,b)=>a+b,0),s.population);
  }
});
test('empty and invalid inputs are safe',()=>{
  const s=simulate({},0,99,null);
  assert.equal(s.population,0);
  assert.equal(s.hour,23);
  assert.equal(s.employed,0);
});
