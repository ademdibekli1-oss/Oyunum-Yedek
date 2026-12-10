const test=require('node:test');const assert=require('node:assert/strict');const S=require('../js/strategy-systems');
test('production consumes inputs and creates outputs atomically',()=>{const r=S.runProduction({type:'workshop',hours:8,level:1,stock:{iron:10,coal:10}});assert.equal(r.ok,true);assert.equal(r.stock.iron,9);assert.equal(r.stock.tools,1.4);});
test('production rejects missing inputs without mutating stock',()=>{const stock={iron:0,coal:0};const r=S.runProduction({type:'workshop',hours:8,stock});assert.equal(r.ok,false);assert.deepEqual(stock,{iron:0,coal:0});});
test('policy budgets and taxes remain bounded',()=>{const r=S.calculatePolicy({taxRate:2,population:10000,taxableIncome:100000,healthBudget:100});assert.equal(r.taxRate,.6);assert.ok(r.approval>=0&&r.approval<=100);});
test('research checks prerequisites and points',()=>{const tree={basic:{cost:10},advanced:{cost:20,requires:['basic']}};assert.equal(S.researchStatus({id:'advanced',tree,nodes:{},points:100}).ok,false);assert.equal(S.researchStatus({id:'advanced',tree,nodes:{basic:{done:true}},points:30}).remaining,10);});
test('diplomacy changes relations within bounds',()=>{const r=S.resolveDiplomacy({relation:95,trust:80,action:'alliance'});assert.equal(r.relation,100);assert.equal(r.canAlliance,true);});
test('logistics detects supply shortage',()=>{const r=S.calculateLogistics({distance:500,troops:10000,supply:10});assert.equal(r.canMarch,false);assert.ok(r.attrition>0);});

test('facility levels scale output and input consumption',()=>{const one=S.runProduction({type:'farm',hours:8,level:1,stock:{}});const three=S.runProduction({type:'farm',hours:8,level:3,stock:{}});assert.equal(one.outputs.grain,4);assert.equal(three.outputs.grain,12);});
test('industrial production consumes scaled inputs at higher facility levels',()=>{const r=S.runProduction({type:'workshop',hours:8,level:2,stock:{iron:10,coal:10}});assert.equal(r.ok,true);assert.equal(r.stock.iron,8);assert.equal(r.stock.coal,9);assert.equal(r.stock.tools,2.8);});

test('production output and upkeep scale down when a city lacks workers',()=>{
 const full=S.runProduction({type:'farm',hours:8,level:2,stock:{},workforceFactor:1});
 const half=S.runProduction({type:'farm',hours:8,level:2,stock:{},workforceFactor:.5});
 assert.equal(full.outputs.grain,8);
 assert.equal(half.outputs.grain,4);
 assert.equal(half.upkeep,12);
 assert.equal(half.workers,40);
});
