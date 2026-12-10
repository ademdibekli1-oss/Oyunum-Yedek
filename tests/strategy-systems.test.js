const test=require('node:test');const assert=require('node:assert/strict');const S=require('../js/strategy-systems');
test('production consumes inputs and creates outputs atomically',()=>{const r=S.runProduction({type:'workshop',hours:8,level:1,stock:{iron:10,coal:10}});assert.equal(r.ok,true);assert.equal(r.stock.iron,9);assert.equal(r.stock.tools,1.4);});
test('production rejects missing inputs without mutating stock',()=>{const stock={iron:0,coal:0};const r=S.runProduction({type:'workshop',hours:8,stock});assert.equal(r.ok,false);assert.deepEqual(stock,{iron:0,coal:0});});
test('policy budgets and taxes remain bounded',()=>{const r=S.calculatePolicy({taxRate:2,population:10000,taxableIncome:100000,healthBudget:100});assert.equal(r.taxRate,.6);assert.ok(r.approval>=0&&r.approval<=100);});
test('research checks prerequisites and points',()=>{const tree={basic:{cost:10},advanced:{cost:20,requires:['basic']}};assert.equal(S.researchStatus({id:'advanced',tree,nodes:{},points:100}).ok,false);assert.equal(S.researchStatus({id:'advanced',tree,nodes:{basic:{done:true}},points:30}).remaining,10);});
test('diplomacy changes relations within bounds',()=>{const r=S.resolveDiplomacy({relation:95,trust:80,action:'alliance'});assert.equal(r.relation,100);assert.equal(r.canAlliance,true);});
test('logistics detects supply shortage',()=>{const r=S.calculateLogistics({distance:500,troops:10000,supply:10});assert.equal(r.canMarch,false);assert.ok(r.attrition>0);});

test('facility levels scale output and input consumption',()=>{const one=S.runProduction({type:'farm',hours:8,level:1,stock:{}});const three=S.runProduction({type:'farm',hours:8,level:3,stock:{}});assert.equal(one.outputs.grain,4);assert.equal(three.outputs.grain,12);});
test('industrial production consumes scaled inputs at higher facility levels',()=>{const r=S.runProduction({type:'workshop',hours:8,level:2,stock:{iron:10,coal:10}});assert.equal(r.ok,true);assert.equal(r.stock.iron,8);assert.equal(r.stock.coal,9);assert.equal(r.stock.tools,2.8);});
test('built city facilities run automatically after each eight game hours',()=>{
 const region={id:7,n:'Ova',state:'A',b:{farm:2,mine:1}};
 const r=S.advanceFacilities({regions:[region],stock:{},clock:{},treasury:1000,elapsedHours:8});
 assert.equal(r.stock.grain,8);assert.equal(r.stock.iron,1.5);assert.equal(r.stock.coal,1.2);
 assert.equal(r.treasury,952);assert.equal(r.events.length,2);
});
test('automatic production preserves progress and stock when inputs or budget are missing',()=>{
 const region={id:2,n:'Sanayi',state:'A',b:{workshop:1}};
 const r=S.advanceFacilities({regions:[region],stock:{iron:0,coal:0},clock:{},treasury:1000,elapsedHours:8});
 assert.equal(r.stock.tools,undefined);assert.equal(r.clock['2:workshop'],8);assert.equal(r.treasury,1000);
 assert.equal(r.blocked.length,1);
});
test('automatic production carries partial shifts forward',()=>{
 const region={id:1,n:'Tarla',state:'A',b:{farm:1}};
 const a=S.advanceFacilities({regions:[region],stock:{},clock:{},treasury:100,elapsedHours:4});
 const b=S.advanceFacilities({regions:[region],stock:a.stock,clock:a.clock,treasury:a.treasury,elapsedHours:4});
 assert.equal(a.stock.grain,undefined);assert.equal(b.stock.grain,4);assert.equal(b.clock['1:farm'],0);
});


test('production output and upkeep scale down when a city lacks workers',()=>{
 const full=S.runProduction({type:'farm',hours:8,level:2,stock:{},workforceFactor:1});
 const half=S.runProduction({type:'farm',hours:8,level:2,stock:{},workforceFactor:.5});
 assert.equal(full.outputs.grain,8);
 assert.equal(half.outputs.grain,4);
 assert.equal(half.upkeep,12);
 assert.equal(half.workers,40);
});
test('automatic city production scales with available workers',()=>{
 const region={id:4,n:'Küçük Şehir',state:'A',b:{farm:2},workforceFactor:.5};
 const r=S.advanceFacilities({regions:[region],stock:{},clock:{},treasury:1000,elapsedHours:8});
 assert.equal(r.stock.grain,4);assert.equal(r.treasury,988);
});

test('automatic city production respects each city workforce coverage',()=>{
 const region={id:9,n:'Küçük Ova',state:'A',b:{farm:2},workforceFactor:.25};
 const r=S.advanceFacilities({regions:[region],stock:{},clock:{},treasury:1000,elapsedHours:8});
 assert.equal(r.stock.grain,2);
 assert.equal(r.treasury,994);
 assert.equal(r.events[0].upkeep,6);
});

test('zero workforce blocks production without charging the treasury',()=>{
 const region={id:10,n:'Boş Şehir',state:'A',b:{farm:1},workforceFactor:0};
 const r=S.advanceFacilities({regions:[region],stock:{},clock:{},treasury:500,elapsedHours:8});
 assert.equal(r.events.length,0);
 assert.equal(r.treasury,500);
 assert.equal(r.blocked.length,1);
});

test('intercity trade transfers available stock with distance loss and logistics cost',()=>{
 const r=S.calculateIntercityTrade({distance:1000,quantity:100,stock:150,unitPrice:20,capacity:500,treasury:10000});
 assert.equal(r.ok,true);assert.equal(r.quantity,100);assert.equal(r.loss,5);assert.equal(r.delivered,95);
 assert.ok(r.transportCost>0);assert.equal(r.capacity,500);
});
test('intercity trade rejects insufficient stock, capacity and treasury',()=>{
 assert.equal(S.calculateIntercityTrade({distance:100,quantity:20,stock:10,unitPrice:5,capacity:50,treasury:1000}).ok,false);
 assert.equal(S.calculateIntercityTrade({distance:100,quantity:60,stock:100,unitPrice:5,capacity:50,treasury:1000}).ok,false);
 assert.equal(S.calculateIntercityTrade({distance:1000,quantity:100,stock:100,unitPrice:100,capacity:200,treasury:1}).ok,false);
});
test('logistics research reduces transport cost without removing distance loss',()=>{
 const base=S.calculateIntercityTrade({distance:1000,quantity:100,stock:100,unitPrice:10,capacity:200,treasury:10000});
 const improved=S.calculateIntercityTrade({distance:1000,quantity:100,stock:100,unitPrice:10,capacity:200,treasury:10000,logisticsBonus:.2});
 assert.ok(improved.transportCost<base.transportCost);assert.equal(improved.loss,base.loss);
});
