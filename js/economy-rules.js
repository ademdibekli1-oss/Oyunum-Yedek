(function(root){
  'use strict';
  const n=(v,d=0)=>Number.isFinite(Number(v))?Number(v):d;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const round=v=>Math.round(v*100)/100;
  function simulate(input){
    const s=input||{}, treasury=Math.max(0,n(s.treasury)), population=Math.max(0,n(s.population));
    const employed=clamp(n(s.employed),0,population), averageWage=Math.max(0,n(s.averageWage));
    const taxableIncome=Math.max(0,n(s.taxableIncome)), taxRate=clamp(n(s.taxRate),0,.75);
    const productionValue=Math.max(0,n(s.productionValue)), consumptionValue=Math.max(0,n(s.consumptionValue));
    const exportsValue=Math.max(0,n(s.exportsValue)), importsValue=Math.max(0,n(s.importsValue));
    const administration=Math.max(0,n(s.administrationCost)), military=Math.max(0,n(s.militaryUpkeep));
    const infrastructure=Math.max(0,n(s.infrastructureUpkeep)), subsidies=Math.max(0,n(s.subsidies));
    const taxRevenue=round(taxableIncome*taxRate);
    const wageBill=round(employed*averageWage);
    const tradeBalance=round(exportsValue-importsValue);
    const productionSurplus=round(productionValue-consumptionValue);
    const income=round(taxRevenue+Math.max(0,tradeBalance));
    const expenses=round(wageBill+administration+military+infrastructure+subsidies);
    const net=round(income-expenses);
    const nextTreasury=round(treasury+net);
    const unemployment=population?round((population-employed)/population*100):0;
    const inflation=clamp(n(s.inflation)+Math.max(-1.5,Math.min(2,(importsValue-productionValue)/Math.max(100,productionValue+consumptionValue)*2)),0,100);
    return {taxRevenue,wageBill,tradeBalance,productionSurplus,income,expenses,net,nextTreasury,unemployment,inflation,
      deficit:net<0,bankrupt:nextTreasury<0,canAfford:(cost)=>treasury>=Math.max(0,n(cost))};
  }
  function quoteProject(input){
    const s=input||{},cost=Math.max(0,n(s.cost)),treasury=Math.max(0,n(s.treasury));
    const level=Math.max(0,Math.floor(n(s.level))),maxLevel=Math.max(1,Math.floor(n(s.maxLevel,10)));
    if(level>=maxLevel)return {ok:false,error:'Bu yapı en yüksek seviyede.'};
    if(treasury<cost)return {ok:false,error:'Yetersiz hazine.'};
    return {ok:true,cost,nextLevel:level+1,remaining:round(treasury-cost)};
  }
  const api=Object.freeze({simulate,quoteProject});
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root)root.BiladEconomy=api;
})(typeof window!=='undefined'?window:globalThis);
