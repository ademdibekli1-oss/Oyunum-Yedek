const test=require('node:test');const assert=require('node:assert/strict');const M=require('../js/city-market-rules');
test('city market consumes only available stock and reports shortages',()=>{const r=M.settle({population:10000,stock:{grain:.2,goods:.03}});assert.equal(r.grainNeed,.5);assert.equal(r.grainUsed,.2);assert.equal(r.grainShortage,.3);assert.equal(r.stock.grain,0);assert.ok(r.coverage<1);});
test('fully supplied city receives stable coverage and a small satisfaction gain',()=>{const r=M.settle({population:10000,stock:{grain:5,goods:5},previous:{happiness:60}});assert.equal(r.coverage,1);assert.equal(r.happiness,61);assert.equal(r.stock.grain,4.5);assert.equal(r.stock.goods,4.85);});
test('prices rise with shortages but remain bounded',()=>{const r=M.settle({population:100000,stock:{grain:0,goods:0},previous:{grainPrice:2.45,goodsPrice:2.45}});assert.ok(r.grainPrice<=2.5&&r.goodsPrice<=2.5);assert.ok(r.grainPrice>2.45);});
test('empty city has no consumption and no division errors',()=>{const r=M.settle({population:0,stock:{grain:0,goods:0}});assert.equal(r.coverage,1);assert.equal(r.grainUsed,0);assert.equal(r.goodsUsed,0);});

test('balanced supply keeps price indexes at equilibrium',()=>{const r=M.settle({population:10000,stock:{grain:5,goods:5},previous:{grainPrice:1,goodsPrice:1}});assert.equal(r.grainPrice,1);assert.equal(r.goodsPrice,1);});
