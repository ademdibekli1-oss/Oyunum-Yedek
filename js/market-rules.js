(function(root){
  'use strict';
  const finite=(v,d=0)=>Number.isFinite(Number(v))?Number(v):d;
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  function quoteBuy(o){
    const price=finite(o&&o.price,-1),quantity=finite(o&&o.quantity,-1),taxRate=clamp(finite(o&&o.taxRate),0,0.9);
    const balance=Math.max(0,finite(o&&o.balance)),capacity=Math.max(0,finite(o&&o.capacity)),stock=Math.max(0,finite(o&&o.stock));
    if(!(price>0)||!(quantity>0))return {ok:false,error:'Geçersiz alış miktarı veya fiyat.'};
    const available=Math.floor(Math.min(quantity,Math.max(0,capacity-stock))*100)/100;
    if(available<=0)return {ok:false,error:'Depo dolu.'};
    const cost=Math.ceil(price*1.1*available-1e-8),tax=Math.ceil(cost*taxRate-1e-8),total=cost+tax;
    if(balance<total)return {ok:false,error:'Yetersiz para. Depo’dan kaynak satarak para kazan.'};
    return {ok:true,quantity:available,cost,tax,total,unitPrice:price*1.1};
  }
  function quoteSell(o){
    const price=finite(o&&o.price,-1),requested=finite(o&&o.quantity,-1),stock=Math.max(0,finite(o&&o.stock)),taxRate=clamp(finite(o&&o.taxRate),0,0.9);
    if(!(price>0)||!(requested>0)||stock<=0)return {ok:false,error:'Satacak kaynak yok.'};
    const quantity=Math.min(requested,Math.floor(stock*100)/100);
    if(quantity<=0)return {ok:false,error:'Satacak kaynak yok.'};
    const gross=Math.floor(price*0.9*quantity),tax=Math.floor(gross*taxRate),net=gross-tax;
    return {ok:true,quantity,gross,tax,net,unitPrice:price*0.9};
  }
  function tradePrice(price,quantity,base,direction){
    const p=Math.max(0,finite(price)),q=Math.max(0,finite(quantity)),b=Math.max(0.01,finite(base,1));
    const pressure=q*0.0003/Math.max(1,b/100),next=direction==='buy'?p*(1+pressure):p*(1-pressure);
    return clamp(next,b*0.5,b*2.2);
  }
  function normalizePrice(price,base){const b=Math.max(0.01,finite(base,1));return clamp(finite(price,b),b*0.5,b*2.2);}
  const api=Object.freeze({quoteBuy,quoteSell,tradePrice,normalizePrice});
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root)root.BiladMarket=api;
})(typeof window!=='undefined'?window:globalThis);
