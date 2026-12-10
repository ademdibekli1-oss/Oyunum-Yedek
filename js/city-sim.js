(function(root){
  'use strict';
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const level=(r,key)=>Math.max(0,Number(r&&r.b&&r.b[key])||0);
  function metrics(region,population){
    const r=region||{},idx=r.idx||{},dev=clamp(Number(r.dev)||0,0,10),pop=Math.max(0,Number(population)||0);
    const health=clamp(Math.round((Number(idx.h)||0)*10+level(r,'hospital')*12),0,100);
    const education=clamp(Math.round((Number(idx.e)||0)*10+level(r,'school')*12),0,100);
    const housingCapacity=Math.max(1000,Math.round(4500+(Number(idx.d)||0)*1800+dev*3500+level(r,'house')*6000));
    const housingRatio=pop/housingCapacity;
    const housingUsed=pop;
    const housingLabel=housingRatio>1?'Konut açığı':housingRatio>.85?'Kapasite doluluğu yüksek':'Konut kapasitesi yeterli';
    const jobsCapacity=Math.min(pop,Math.max(0,Math.round(pop*(.2+clamp(Number(idx.e)||0,0,10)*.012+dev*.008)+level(r,'house')*220)));
    const employment=clamp(Math.round(48+education*.24+dev*1.2-(housingRatio>1?8:0)),0,100);
    const economy=clamp(Math.round(25+(Number(idx.d)||0)*6+dev*3+level(r,'power')*5+level(r,'port')*3),0,100);
    const happiness=clamp(Math.round(35+health*.2+education*.13+Math.max(-12,Math.min(8,(1-housingRatio)*12))+dev*.8),0,100);
    const facilityJobs={farm:40,sawmill:28,mine:55,workshop:65,factory:90};
    const productionWorkers=Object.entries(facilityJobs).reduce((sum,[key,workers])=>sum+workers*level(r,key),0);
    const laborSupply=Math.round(pop*.42);
    const workforceCoverage=productionWorkers?clamp(laborSupply/productionWorkers,0,1):1;
    return {population:pop,housingCapacity,housingUsed,housingRatio,housingLabel,health,education,jobsCapacity,employment,economy,happiness,laborSupply,productionWorkers,workforceCoverage};
  }
  function economy(region,population,stock,policy){
    const r=region||{},s=stock||{},p=policy||{},m=metrics(r,population);
    const taxRate=clamp(Number(p.taxRate===undefined?.15:p.taxRate)||0,0,.6);
    const buildings=r.b||{};
    const buildingLevels=Object.values(buildings).reduce((a,v)=>a+Math.max(0,Number(v)||0),0);
    const infrastructure=clamp((Number(r.idx&&r.idx.d)||0)*.035+(Number(r.dev)||0)*.025+(Number(buildings.power)||0)*.035+(Number(buildings.port)||0)*.025,0,.55);
    const researchBonus=clamp(Number(p.industryBonus)||0,0,.3);
    const grainNeed=Math.round(m.population/10000*.5*100)/100;
    const goodsNeed=Math.round(m.population/10000*.15*100)/100;
    const grainRatio=grainNeed?clamp((Number(s.grain)||0)/grainNeed,0,1):1;
    const goodsRatio=goodsNeed?clamp((Number(s.goods)||0)/goodsNeed,0,1):1;
    const supply=grainRatio*.7+goodsRatio*.3;
    const incomeBase=m.population*(.12+m.economy*.003)*(1+infrastructure+researchBonus);
    const taxRevenue=Math.round(incomeBase*taxRate*(.55+m.employment*.0045)*100)/100;
    const productionKeys=['farm','sawmill','mine','workshop','factory'];
    const nonProductionLevels=Object.entries(buildings).reduce((sum,[key,value])=>sum+(productionKeys.includes(key)?0:Math.max(0,Number(value)||0)),0);
    const publicCost=Math.round((m.population*.012+nonProductionLevels*18)*100)/100;
    const netRevenue=Math.round((taxRevenue-publicCost)*100)/100;
    const happiness=clamp(Math.round(m.happiness+(supply-.75)*12),0,100);
    return {population:m.population,taxRate,infrastructure:Math.round(infrastructure*1000)/10,grainNeed,goodsNeed,grainRatio,goodsRatio,supply:Math.round(supply*1000)/10,taxRevenue,publicCost,netRevenue,happiness,employment:m.employment,economy:m.economy,laborSupply:m.laborSupply,productionWorkers:m.productionWorkers,workforceCoverage:m.workforceCoverage};
  }
  const api=Object.freeze({metrics,economy});
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  if(root) root.BiladCitySim=api;
})(typeof window!=='undefined'?window:globalThis);
