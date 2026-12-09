(function(root){
  'use strict';
  const num=(v,d=0)=>Number.isFinite(Number(v))?Number(v):d;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function advance(o){
    const rate=Math.max(0,num(o&&o.rate)),hours=Math.max(0,num(o&&o.hours));
    const reserve=Math.max(0,num(o&&o.reserve)),drain=Math.max(0,num(o&&o.drain));
    const taxRate=clamp(num(o&&o.taxRate),0,0.9);
    const stock=Math.max(0,num(o&&o.stock)),capacity=Math.max(0,num(o&&o.capacity));
    const room=Math.max(0,capacity-stock);
    if(!rate||!hours||!reserve||!drain||!room)return {produced:0,stockAdded:0,tax:0,reserve,stock:Math.min(stock,capacity)};
    const grossByTime=rate*hours;
    const grossByReserve=reserve/drain;
    const grossByStorage=room/(1-taxRate);
    const produced=Math.min(grossByTime,grossByReserve,grossByStorage);
    const stockAdded=produced*(1-taxRate),tax=produced*taxRate;
    return {
      produced,stockAdded,tax,
      reserve:Math.max(0,reserve-produced*drain),
      stock:Math.min(capacity,stock+stockAdded)
    };
  }
  const api=Object.freeze({advance});
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root)root.BiladFactory=api;
})(typeof window!=='undefined'?window:globalThis);
