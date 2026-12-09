'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {metrics}=require('../js/city-sim.js');

test('returns bounded city indicators for a normal region',()=>{
  const m=metrics({idx:{h:5,e:6,d:6},dev:2,b:{hospital:1,school:1,house:1,power:1}},12000);
  for(const key of ['health','education','employment','economy','happiness']) assert.ok(m[key]>=0&&m[key]<=100);
  assert.ok(m.housingCapacity>0);
  assert.ok(m.jobsCapacity<=12000);
});
test('handles missing data without throwing',()=>{
  const m=metrics({},0);
  assert.equal(m.population,0);
  assert.equal(m.jobsCapacity,0);
  assert.ok(m.happiness>=0&&m.happiness<=100);
});
test('housing shortage is surfaced when population exceeds capacity',()=>{
  const m=metrics({idx:{d:0},dev:0,b:{}},50000);
  assert.equal(m.housingLabel,'Konut açığı');
});
