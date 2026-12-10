(function(root){
  'use strict';
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const level=(r,key)=>Math.max(0,Number(r&&r.b&&r.b[key])||0);
  const safe=(v,d=0)=>Number.isFinite(Number(v))?Number(v):d;
  function metrics(region,population){
    const r=region||{},idx=r.idx||{},dev=clamp(safe(r.dev),0,10),pop=Math.max(0,safe(population));
    const health=clamp(Math.round(safe(idx.h)*10+level(r,'hospital')*12),0,100);
    const education=clamp(Math.round(safe(idx.e)*10+level(r,'school')*12),0,100);
    const housingCapacity=Math.max(1000,Math.round(4500+safe(idx.d)*1800+dev*3500+level(r,'house')*6000));
    const housingRatio=pop/housingCapacity;
    const housingUsed=pop;
    const housingLabel=housingRatio>1?'Konut açığı':housingRatio>.85?'Kapasite doluluğu yüksek':'Konut kapasitesi yeterli';
    const jobsCapacity=Math.min(pop,Math.max(0,Math.round(pop*(.2+clamp(safe(idx.e),0,10)*.012+dev*.008)+level(r,'house')*220)));
    const employment=clamp(Math.round(48+education*.24+dev*1.2-(housingRatio>1?8:0)),0,100);
    const economy=clamp(Math.round(25+safe(idx.d)*6+dev*3+level(r,'power')*5+level(r,'port')*3),0,100);
    const happiness=clamp(Math.round(35+health*.2+education*.13+Math.max(-12,Math.min(8,(1-housingRatio)*12))+dev*.8),0,100);
    const facilityJobs={farm:40,sawmill:28,mine:55,workshop:65,factory:90};
    const productionWorkers=Object.entries(facilityJobs).reduce((sum,[key,workers])=>sum+workers*level(r,key),0);
    const laborSupply=Math.round(pop*.42);
    const workforceCoverage=productionWorkers?clamp(laborSupply/productionWorkers,0,1):1;
    const estimatedEmployed=Math.min(laborSupply,jobsCapacity);
    const unemployed=Math.max(0,laborSupply-estimatedEmployed);
    const unemploymentRate=laborSupply?Math.round(unemployed/laborSupply*100):0;
    const infrastructure=clamp(Math.round(safe(idx.d)*6+dev*4+level(r,'power')*8+level(r,'port')*6),0,100);
    const utilityCoverage=level(r,'power')?clamp(55+level(r,'power')*12,0,100):35;
    const serviceCoverage=Math.round((health+education+utilityCoverage)/3);
    const housingPressure=clamp(Math.round(housingRatio*100),0,250);
    // Bölgeler mevcut bina kayıtlarından türetilir; kayıt şemasını değiştirmez.
    const zoneDefs={residential:['house'],industrial:['farm','sawmill','mine','workshop','factory','power'],commercial:['port','airport'],public:['hospital','school','library'],security:['base','missile','spaceport','academy']};
    const totalZoneLevels=Object.values(zoneDefs).reduce((sum,keys)=>sum+keys.reduce((n,key)=>n+level(r,key),0),0);
    const zones={};
    Object.entries(zoneDefs).forEach(([key,keys])=>{const buildings=keys.reduce((n,name)=>n+level(r,name),0);zones[key]={buildings,share:totalZoneLevels?Math.round(buildings/totalZoneLevels*100):0,coverage:clamp(Math.round(buildings*18),0,100)};});
    const populatedZones=Object.values(zones).filter(zone=>zone.buildings>0);
    if(populatedZones.length){const assigned=populatedZones.reduce((sum,zone)=>sum+zone.share,0);populatedZones[populatedZones.length-1].share+=100-assigned;}
    zones.residential.capacity=housingCapacity;
    zones.industrial.workers=productionWorkers;
    zones.commercial.access=clamp(Math.round(level(r,'port')*18+level(r,'airport')*22),0,100);
    zones.public.service=serviceCoverage;
    zones.security.readiness=clamp(Math.round(level(r,'base')*14+level(r,'missile')*18+level(r,'spaceport')*12+level(r,'academy')*10),0,100);
    const industrialLevels=['farm','sawmill','mine','workshop','factory'].reduce((sum,key)=>sum+level(r,key),0);
    const industrialEfficiency=clamp(1+infrastructure*.001+zones.commercial.access*.0005+Math.min(industrialLevels,10)*.005,1,1.2);
    const tradeBonus=clamp(zones.commercial.access*.001,0,.1);
    const serviceBonus=clamp(Math.max(0,serviceCoverage-55)*.06,0,3);
    zones.industrial.efficiency=industrialEfficiency;
    zones.commercial.taxBonus=tradeBonus;
    zones.public.happinessBonus=serviceBonus;
    const dailyGrowthPotential=clamp(Math.round((happiness-50)*.025+(100-housingPressure)*.008),-2,2);
    let cityStatus='Dengeli';
    if(housingRatio>1)cityStatus='Konut yetersiz';
    else if(unemploymentRate>25)cityStatus='İşsizlik baskısı';
    else if(serviceCoverage<35)cityStatus='Hizmet açığı';
    else if(happiness>=75&&infrastructure>=55)cityStatus='Gelişen şehir';
    return {population:pop,housingCapacity,housingUsed,housingRatio,housingLabel,housingPressure,health,education,jobsCapacity,employment,economy,happiness,laborSupply,productionWorkers,workforceCoverage,estimatedEmployed,unemployed,unemploymentRate,infrastructure,utilityCoverage,serviceCoverage,zones,industrialEfficiency,tradeBonus,serviceBonus,dailyGrowthPotential,cityStatus};
  }
  function economy(region,population,stock,policy){
    const r=region||{},s=stock||{},p=policy||{},m=metrics(r,population);
    const taxRate=clamp(safe(p.taxRate===undefined?.15:p.taxRate),0,.6);
    const buildings=r.b||{};
    const infrastructureFactor=clamp(safe(r.idx&&r.idx.d)*.035+safe(r.dev)*.025+safe(buildings.power)*.035+safe(buildings.port)*.025,0,.55);
    const researchBonus=clamp(safe(p.industryBonus),0,.3);
    const grainNeed=Math.round(m.population/10000*.5*100)/100;
    const goodsNeed=Math.round(m.population/10000*.15*100)/100;
    const grainRatio=grainNeed?clamp(safe(s.grain)/grainNeed,0,1):1;
    const goodsRatio=goodsNeed?clamp(safe(s.goods)/goodsNeed,0,1):1;
    const supply=grainRatio*.7+goodsRatio*.3;
    const incomeBase=m.population*(.12+m.economy*.003)*(1+infrastructureFactor+researchBonus+m.tradeBonus+(m.industrialEfficiency-1));
    const taxRevenue=Math.round(incomeBase*taxRate*(.55+m.employment*.0045)*100)/100;
    const productionKeys=['farm','sawmill','mine','workshop','factory'];
    const nonProductionLevels=Object.entries(buildings).reduce((sum,[key,value])=>sum+(productionKeys.includes(key)?0:Math.max(0,safe(value))),0);
    const publicCost=Math.round((m.population*.012+nonProductionLevels*18)*100)/100;
    const netRevenue=Math.round((taxRevenue-publicCost)*100)/100;
    const happiness=clamp(Math.round(m.happiness+m.serviceBonus+(supply-.75)*12),0,100);
    return {population:m.population,taxRate,infrastructure:Math.round(infrastructureFactor*1000)/10,grainNeed,goodsNeed,grainRatio,goodsRatio,supply:Math.round(supply*1000)/10,taxRevenue,publicCost,netRevenue,happiness,employment:m.employment,economy:m.economy,laborSupply:m.laborSupply,productionWorkers:m.productionWorkers,workforceCoverage:m.workforceCoverage,unemployed:m.unemployed,unemploymentRate:m.unemploymentRate,industrialEfficiency:m.industrialEfficiency,tradeBonus:m.tradeBonus,serviceBonus:m.serviceBonus};
  }
  const api=Object.freeze({metrics,economy});
  if(typeof module!=='undefined'&&module.exports) module.exports=api;
  if(root) root.BiladCitySim=api;
})(typeof window!=='undefined'?window:globalThis);
