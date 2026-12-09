'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const economy=require('../js/economy-rules.js');

test('ekonomi turu vergi, ticaret ve giderleri tutarlı hesaplar',()=>{
 const r=economy.simulate({treasury:1000,population:1000,employed:600,averageWage:2,taxableIncome:5000,taxRate:.2,productionValue:900,consumptionValue:700,exportsValue:300,importsValue:100,administrationCost:100,militaryUpkeep:100,infrastructureUpkeep:50,subsidies:50,inflation:2});
 assert.equal(r.taxRevenue,1000);assert.equal(r.wageBill,1200);assert.equal(r.tradeBalance,200);assert.equal(r.income,1200);assert.equal(r.expenses,1500);assert.equal(r.net,-300);assert.equal(r.nextTreasury,700);assert.equal(r.unemployment,40);
});
test('nüfus sıfırken işsizlik bölme hatası üretmez',()=>{
 const r=economy.simulate({population:0,employed:10});assert.equal(r.unemployment,0);
});
test('negatif girdiler ve aşırı vergi oranı güvenli sınırlanır',()=>{
 const r=economy.simulate({treasury:-10,population:100,employed:200,taxableIncome:100,taxRate:2,administrationCost:-5});
 assert.equal(r.taxRevenue,75);assert.equal(r.wageBill,0);assert.equal(r.nextTreasury,75);
});
test('altyapı projesi bütçe ve seviye sınırını doğrular',()=>{
 assert.deepEqual(economy.quoteProject({cost:100,treasury:500,level:2,maxLevel:5}),{ok:true,cost:100,nextLevel:3,remaining:400});
 assert.equal(economy.quoteProject({cost:600,treasury:500,level:2,maxLevel:5}).ok,false);
 assert.equal(economy.quoteProject({cost:10,treasury:500,level:5,maxLevel:5}).ok,false);
});
