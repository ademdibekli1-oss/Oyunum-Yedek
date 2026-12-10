(function(root){
  'use strict';
  const n=(v,d=0)=>Number.isFinite(Number(v))?Number(v):d;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const round=v=>Math.round(v*100)/100;
  function settle(input){
    const s=input||{},population=Math.max(0,n(s.population)),stock={...(s.stock||{})};
    const grainNeed=round(population/10000*.5),goodsNeed=round(population/10000*.15);
    const grainBefore=Math.max(0,n(stock.grain)),goodsBefore=Math.max(0,n(stock.goods));
    const grainUsed=round(Math.min(grainNeed,grainBefore)),goodsUsed=round(Math.min(goodsNeed,goodsBefore));
    const grainCoverage=grainNeed?clamp(grainUsed/grainNeed,0,1):1;
    const goodsCoverage=goodsNeed?clamp(goodsUsed/goodsNeed,0,1):1;
    const coverage=round(grainCoverage*.7+goodsCoverage*.3);
    const grainShortage=round(grainNeed-grainUsed),goodsShortage=round(goodsNeed-goodsUsed);
    stock.grain=round(Math.max(0,grainBefore-grainUsed));
    stock.goods=round(Math.max(0,goodsBefore-goodsUsed));
    const previous=s.previous||{};
    const grainPrice=round(clamp(n(previous.grainPrice,1)+(1-n(previous.grainPrice,1))*.08+(1-grainCoverage)*.18,.7,2.5));
    const goodsPrice=round(clamp(n(previous.goodsPrice,1)+(1-n(previous.goodsPrice,1))*.08+(1-goodsCoverage)*.15,.7,2.5));
    const satisfactionDelta=round((coverage-.85)*8);
    const happiness=clamp(Math.round(n(previous.happiness,60)+satisfactionDelta),0,100);
    return {stock,grainNeed,goodsNeed,grainUsed,goodsUsed,grainShortage,goodsShortage,grainCoverage:round(grainCoverage),goodsCoverage:round(goodsCoverage),coverage,grainPrice,goodsPrice,satisfactionDelta,happiness};
  }
  const api=Object.freeze({settle});
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root)root.BiladCityMarket=api;
})(typeof window!=='undefined'?window:globalThis);
