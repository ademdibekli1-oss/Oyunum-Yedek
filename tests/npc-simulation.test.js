'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {simulate}=require('../js/npc-simulation.js');
const region={b:{hospital:2,school:3,power:2,port:1,library:1,airport:1}};
const city={education:70,employment:82,jobsCapacity:15000,housingRatio:0.9,health:75};

test('citizen groups add up to total population',()=>{
 const s=simulate(region,25000,10,city);
 assert.equal(s.children+s.students+s.labourForce+s.dependents,s.population);
 assert.ok(s.employed<=s.labourForce);assert.ok(s.unemployed>=0);
});
test('daily schedule always accounts for every citizen',()=>{
 for(let hour=0;hour<24;hour++){
  const s=simulate(region,12345,hour,city);
  assert.equal(Object.values(s.activity).reduce((a,b)=>a+b,0),s.population);
  assert.ok(s.activity.work<=s.population);
 }
});
test('building levels create bounded job sectors',()=>{
 const s=simulate(region,30000,9,city);
 assert.ok(s.jobs.healthcare>0);assert.ok(s.jobs.education>0);
 assert.ok(Object.values(s.jobs).every(v=>v>=0));
 assert.ok(Object.values(s.needs).every(v=>v>=0&&v<=100));
});
test('empty and invalid inputs are safe',()=>{
 const s=simulate({},0,99,null);
 assert.equal(s.population,0);assert.equal(s.hour,23);assert.equal(s.employed,0);
 assert.equal(Object.values(s.activity).reduce((a,b)=>a+b,0),0);
});
