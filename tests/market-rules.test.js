'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const market=require('../js/market-rules.js');

test('alış miktarı depo kapasitesini aşmaz ve toplam vergi dahil hesaplanır',()=>{
  const q=market.quoteBuy({price:100,quantity:20,taxRate:0.1,balance:5000,capacity:50,stock:35});
  assert.equal(q.ok,true);assert.equal(q.quantity,15);assert.equal(q.cost,1650);assert.equal(q.tax,165);assert.equal(q.total,1815);
});
test('alışta yetersiz bakiye ve dolu depo güvenli biçimde reddedilir',()=>{
  assert.equal(market.quoteBuy({price:100,quantity:2,taxRate:.1,balance:100,capacity:10,stock:0}).ok,false);
  assert.match(market.quoteBuy({price:100,quantity:2,balance:1000,capacity:10,stock:10}).error,/Depo dolu/);
});
test('satış stok miktarını aşmaz ve vergi sonrası net geliri verir',()=>{
  const q=market.quoteSell({price:200,quantity:10,stock:4.567,taxRate:.1});
  assert.equal(q.ok,true);assert.equal(q.quantity,4.56);assert.equal(q.gross,820);assert.equal(q.tax,82);assert.equal(q.net,738);
});
test('fiyat etkisi alışta artırır, satışta düşürür ve piyasa sınırlarında tutar',()=>{
  assert.ok(market.tradePrice(100,100,100,'buy')>100);
  assert.ok(market.tradePrice(100,100,100,'sell')<100);
  assert.ok(Math.abs(market.tradePrice(10000,1000000,100,'buy')-220)<1e-9);
  assert.equal(market.normalizePrice(1,100),50);
  assert.ok(Math.abs(market.normalizePrice(10000,100)-220)<1e-9);
});
test('bozuk ve negatif girdiler ekonomiyi değiştirmeden reddedilir',()=>{
  assert.equal(market.quoteBuy({price:0,quantity:5,balance:100,capacity:10,stock:0}).ok,false);
  assert.equal(market.quoteSell({price:10,quantity:-1,stock:5}).ok,false);
});
