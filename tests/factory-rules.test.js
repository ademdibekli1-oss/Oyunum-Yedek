'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {advance}=require('../js/factory-rules.js');

test('dolu fabrika deposu rezerv tüketmez',()=>{
 const q=advance({rate:6,hours:1,reserve:100,drain:2,taxRate:.1,stock:60,capacity:60});
 assert.equal(q.produced,0);assert.equal(q.reserve,100);assert.equal(q.stock,60);assert.equal(q.tax,0);
});
test('üretim kapasiteye göre sınırlandırılır ve vergi ayrılır',()=>{
 const q=advance({rate:10,hours:1,reserve:100,drain:1,taxRate:.2,stock:7,capacity:10});
 assert.equal(q.produced,3.75);assert.equal(q.stockAdded,3);assert.equal(q.tax,.75);
 assert.equal(q.stock,10);assert.equal(q.reserve,96.25);
});
test('rezerv bittiğinde mevcut rezerv kadar üretir',()=>{
 const q=advance({rate:10,hours:2,reserve:5,drain:2,taxRate:.1,stock:0,capacity:100});
 assert.equal(q.produced,2.5);assert.equal(q.reserve,0);assert.equal(q.stockAdded,2.25);
});
test('sıfır vergi, sıfır süre ve bozuk girdiler güvenli',()=>{
 assert.equal(advance({rate:2,hours:1,reserve:10,drain:1,taxRate:0,stock:0,capacity:5}).stock,2);
 assert.equal(advance({rate:2,hours:0,reserve:10,drain:1,taxRate:0,stock:0,capacity:5}).produced,0);
 assert.equal(advance({rate:2,hours:1,reserve:10,drain:1,taxRate:0,stock:5,capacity:5}).reserve,10);
});
test('stok kapasitesi aşılmaz ve vergi oranı güvenli aralıkta tutulur',()=>{
 const q=advance({rate:100,hours:100,reserve:1000,drain:1,taxRate:5,stock:0,capacity:12});
 assert.ok(q.stock<=12);assert.ok(q.reserve>=0);assert.ok(q.tax>=0);
});
