'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {metrics,economy}=require('../js/city-sim.js');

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

test('city economy links population, infrastructure, tax and state stock',()=>{
  const region={idx:{h:5,e:6,d:6},dev:3,b:{house:2,power:1,port:1}};
  const supplied=economy(region,20000,{grain:10,goods:5},{taxRate:.15});
  const shortage=economy(region,20000,{grain:0,goods:0},{taxRate:.15});
  assert.ok(supplied.taxRevenue>0);
  assert.ok(supplied.infrastructure>0);
  assert.ok(supplied.happiness>shortage.happiness);
  assert.ok(supplied.netRevenue<supplied.taxRevenue);
});

test('production workforce scales with population and built production facilities',()=>{
  const low=metrics({idx:{d:4},b:{farm:2,mine:1}},100);
  const high=metrics({idx:{d:4},b:{farm:2,mine:1}},10000);
  assert.ok(low.workforceCoverage<high.workforceCoverage);
  assert.equal(high.productionWorkers,135);
  assert.equal(high.laborSupply,4200);
});
test('production facility maintenance is accounted for by production shifts, not generic city upkeep',()=>{
  const plain=economy({idx:{d:5},b:{}},10000,{grain:10,goods:10},{taxRate:.15});
  const farm=economy({idx:{d:5},b:{farm:3}},10000,{grain:10,goods:10},{taxRate:.15});
  assert.equal(plain.publicCost,farm.publicCost);
});

test('city report connects housing, employment and infrastructure into a status',()=>{
  const developed={idx:{h:8,e:8,d:8},dev:7,b:{hospital:2,school:2,house:3,power:2,port:1,farm:2,factory:1}};
  const m=metrics(developed,18000);
  assert.ok(m.housingCapacity>18000);
  assert.ok(m.infrastructure>0);
  assert.ok(m.serviceCoverage>0);
  assert.equal(m.productionWorkers,170);
  assert.ok(m.estimatedEmployed<=m.laborSupply);
  assert.ok(m.unemploymentRate>=0&&m.unemploymentRate<=100);
  assert.equal(m.cityStatus,'Gelişen şehir');
});
test('overcrowded city reports housing pressure and constrained growth',()=>{
  const m=metrics({idx:{h:1,e:1,d:0},dev:0,b:{}},50000);
  assert.equal(m.cityStatus,'Konut yetersiz');
  assert.ok(m.housingPressure>100);
  assert.ok(m.dailyGrowthPotential<0);
});
test('city economy exposes labor stress without changing tax arithmetic',()=>{
  const region={idx:{h:5,e:6,d:6},dev:2,b:{farm:1,factory:5}};
  const m=metrics(region,1000);
  const eco=economy(region,1000,{grain:1,goods:1},{taxRate:.15});
  assert.equal(eco.unemployed,m.unemployed);
  assert.equal(eco.unemploymentRate,m.unemploymentRate);
  assert.ok(eco.taxRevenue>=0);
});

test('city zoning classifies existing buildings without new save fields',()=>{
 const m=metrics({idx:{d:5},dev:3,b:{house:2,farm:1,factory:2,port:1,hospital:1,school:1,base:1}},12000);
 assert.equal(m.zones.residential.buildings,2);
 assert.equal(m.zones.industrial.buildings,3);
 assert.equal(m.zones.commercial.buildings,1);
 assert.equal(m.zones.public.buildings,2);
 assert.equal(m.zones.security.buildings,1);
 assert.equal(m.zones.residential.capacity,m.housingCapacity);
 assert.equal(m.zones.industrial.workers,m.productionWorkers);
 assert.equal(Object.values(m.zones).reduce((sum,z)=>sum+z.share,0),100);
});
test('empty city zoning stays safe and has no artificial buildings',()=>{
 const m=metrics({},0);
 for(const zone of Object.values(m.zones)) assert.equal(zone.buildings,0);
 assert.equal(m.zones.commercial.access,0);
 assert.equal(m.zones.security.readiness,0);
});

test('commercial and industrial districts improve tax base in bounded steps',()=>{
 const plain=economy({idx:{d:5},dev:3,b:{}},20000,{grain:20,goods:10},{taxRate:.15});
 const developed=economy({idx:{d:5},dev:3,b:{port:2,airport:1,farm:2,factory:2,power:2}},20000,{grain:20,goods:10},{taxRate:.15});
 assert.ok(developed.taxRevenue>plain.taxRevenue);
 assert.ok(developed.tradeBonus>0);
 assert.ok(developed.industrialEfficiency>1);
 assert.ok(developed.industrialEfficiency<=1.2);
});
test('public services improve satisfaction with a bounded effect',()=>{
 const base=economy({idx:{h:5,e:5,d:5},dev:2,b:{}},15000,{grain:20,goods:10},{taxRate:.15});
 const serviced=economy({idx:{h:5,e:5,d:5},dev:2,b:{hospital:3,school:3,library:2,power:2}},15000,{grain:20,goods:10},{taxRate:.15});
 assert.ok(serviced.happiness>=base.happiness);
 assert.ok(serviced.serviceBonus<=3);
});
